import express from 'express';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { managerChat, runWorker } from '../src/lib/agents';
import { createApproval } from '../src/lib/copywriter';
import { FallbackEmailFinder, LocalEmailFinder } from '../src/lib/email-finder';
import type { EmailFinder } from '../src/lib/email-finder';
import { GeminiLlm, MockLlm } from '../src/lib/llm';
import { GmailMail } from '../src/lib/mail';
import { redactLeads } from '../src/lib/redact';
import { TregSourcing } from '../src/lib/sourcing';
import { openStore } from '../src/lib/store';
import type { WorkerDeps } from '../src/lib/agents';
import type { WorkerStatus } from '../src/lib/types';

const here = dirname(fileURLToPath(import.meta.url));
for (const file of [resolve(here, '../.env.local'), resolve(here, '../../../.env.local')]) {
  if (!existsSync(file)) continue;
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (match && !(match[1] in process.env)) process.env[match[1]] = match[2].replace(/^["']|["']$/g, '');
  }
}

const store = openStore(process.env.OUTREACH_DB ?? 'data/outreach.db');
const sourcing = new TregSourcing();
const emailFinder: EmailFinder = new FallbackEmailFinder(
  new LocalEmailFinder(),
  { findPublishedEmail: (url, domain, name) => sourcing.findEmailFromWebsite(url, domain) },
);
const deps: WorkerDeps = {
  sourcing,
  llm: process.env.GOOGLE_GENERATIVE_AI_API_KEY
    ? new GeminiLlm(process.env.GOOGLE_GENERATIVE_AI_API_KEY)
    : new MockLlm([]),
  emailFinder,
  mail: new GmailMail(
    process.env.GMAIL_ACCESS_TOKEN && process.env.GMAIL_ADDRESS
      ? { email: process.env.GMAIL_ADDRESS, accessToken: process.env.GMAIL_ACCESS_TOKEN }
      : undefined,
  ),
};

const app = express();
app.use(express.json());

app.get('/api/leads', (_req, res) => res.json(store.listLeads()));
app.get('/api/stats', (_req, res) => res.json(store.getStats()));
app.get('/api/events', (_req, res) => res.json(store.listEvents()));
app.get('/api/presentation', (_req, res) => res.json(redactLeads(store.listLeads())));
app.get('/api/workers', (_req, res) => {
  const names = ['scout', 'enricher', 'copywriter', 'outreach', 'setter', 'builder'] as const;
  const events = store.listEvents();
  const workers: WorkerStatus[] = names.map((name) => {
    const last = events.filter((e) => e.type === `worker:${name}`).at(-1);
    return {
      name,
      lastRun: last?.timestamp ?? null,
      lastResult: last?.message ?? 'never run',
      state: last ? 'idle' : 'idle',
    };
  });
  res.json(workers);
});

app.post('/api/chat', async (req, res) => {
  try {
    const message = String(req.body?.message ?? '');
    res.json(await managerChat(message, store, deps));
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : String(error) });
  }
});

app.post('/api/scout', async (req, res) => {
  try {
    res.json(await runWorker('scout', store, deps, req.body ?? {}));
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : String(error) });
  }
});

const CONFIG_KEYS = new Set(['legal:footerComplete', 'legal:address', 'legal:phone', 'legal:impressum', 'rampWeek']);
app.post('/api/config', (req, res) => {
  const key = String(req.body?.key ?? '');
  if (!CONFIG_KEYS.has(key)) return res.status(400).json({ error: 'unknown config key' });
  store.setConfig(key, String(req.body?.value ?? ''));
  res.json({ key, value: store.getConfig(key) });
});

app.post('/api/approve', (req, res) => {
  const ids = Array.isArray(req.body?.leadIds) ? req.body.leadIds.map(String) : [];
  const id = createApproval(ids, store);
  store.setConfig('lastApproval', id);
  res.json({ approvalId: id, leadIds: ids });
});

app.post('/api/copy', async (_req, res) => {
  try {
    res.json(await runWorker('copywriter', store, deps));
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : String(error) });
  }
});

app.post('/api/send', async (req, res) => {
  try {
    res.json(await runWorker('outreach', store, deps, { approvalId: req.body?.approvalId }));
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : String(error) });
  }
});

const port = Number(process.env.PORT ?? 8787);
app.listen(port, '127.0.0.1', () => console.log(`RunKilo Outreach API on http://127.0.0.1:${port} (local only)`));
