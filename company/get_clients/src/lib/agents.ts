import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { writeCopy } from './copywriter';
import { buildDemoSite } from './demoSite';
import { dedupeLeads, validateContact } from './enrich';
import type { EmailFinder } from './email-finder';
import type { LlmProvider } from './llm';
import type { MailProvider } from './mail';
import { buildSendPlan, captureReplies, rampState } from './outreach';
import { rescoreLead } from './scoring';
import { normalizePlace } from './sourcing';
import type { SourcingProvider, SearchParams } from './sourcing';
import type { Store, WorkerName } from './types';

export interface WorkerDeps {
  sourcing: SourcingProvider;
  llm: LlmProvider;
  mail: MailProvider;
  emailFinder?: EmailFinder;
}

export interface WorkerParams extends Partial<SearchParams> {
  approvalId?: string;
}

export interface WorkerResult {
  worker: WorkerName;
  count: number;
  message: string;
}

export async function runWorker(
  worker: WorkerName,
  store: Store,
  deps: WorkerDeps,
  params: WorkerParams = {},
): Promise<WorkerResult> {
  let count = 0;
  let message = '';

  if (worker === 'scout') {
    const q: SearchParams = {
      category: params.category ?? 'Dachdecker',
      city: params.city ?? 'Frankfurt',
      radiusKm: params.radiusKm ?? 50,
    };
    const raw = await deps.sourcing.searchPlaces(q);
    const normalized = raw.map((place, i) => normalizePlace(place, q, i));
    for (const lead of normalized) {
      if (lead.email) lead.emailVerified = await deps.sourcing.verifyEmail(lead.email);
      const check = validateContact(lead);
      lead.status = check.ok ? 'validated' : 'incomplete';
      lead.reason = check.ok ? lead.reason : `missing: ${check.reasons.join(', ')}`;
    }
    const { unique, duplicates } = dedupeLeads(normalized);
    const saved = store.upsertLeads(unique);
    count = saved.inserted + saved.updated;
    message = `${q.category} in ${q.city}: ${count} leads, ${duplicates} duplicates`;
  } else if (worker === 'enricher') {
    for (const lead of store.listLeads()) {
      if (lead.status === 'validated' || lead.status === 'copy-ready' || lead.status === 'sent') continue;
      try {
        if (!lead.email && lead.websiteUrl) {
          const domain = new URL(lead.websiteUrl).hostname.replace(/^www\./, '');
          const hit = deps.emailFinder
            ? await deps.emailFinder.findPublishedEmail(lead.websiteUrl, domain, lead.businessName)
            : (await deps.sourcing.findEmailFromWebsite(lead.websiteUrl, domain)) ??
              (await deps.sourcing.findEmail(domain, lead.businessName));
          if (hit) {
            lead.email = hit.email;
            lead.emailVerified = hit.verified;
            lead.emailSourceUrl = lead.websiteUrl;
          }
        }
        if (lead.email) lead.emailVerified = await deps.sourcing.verifyEmail(lead.email);
        const check = validateContact(lead);
        if (!check.ok) continue;
        const rescored = rescoreLead({ ...lead, status: 'validated' });
        store.updateLead(lead.leadId, { email: lead.email, emailVerified: lead.emailVerified, emailSourceUrl: lead.emailSourceUrl, status: 'validated', score: rescored.score, group: rescored.group });
        count += 1;
      } catch { /* invalid website URL — skip this lead */ }
    }
    message = `${count} emails found from own domains`;
  } else if (worker === 'copywriter') {
    for (const lead of store.listLeads({ status: 'validated' })) {
      if (lead.emailBody) continue;
      const copy = await writeCopy(lead, deps.llm);
      store.updateLead(lead.leadId, { ...copy, status: 'copy-ready' });
      count += 1;
    }
    message = `${count} custom email batches written`;
  } else if (worker === 'outreach') {
    const approvalId = params.approvalId ?? store.getConfig('lastApproval');
    const state = await rampState(store, deps.mail);
    const plan = buildSendPlan(store.listLeads(), approvalId ?? '', store, state);
    if (plan.length === 0 && store.getConfig('legal:footerComplete') !== 'true') {
      return { worker, count: 0, message: 'Legal footer incomplete — add RunKilo UG address, phone and Impressum before sending' };
    }
    for (const lead of plan) {
      await deps.mail.send(lead.email!, lead.emailSubject || `${lead.businessName} — Beispielseite`, lead.emailBody!.trim());
      store.updateLead(lead.leadId, { status: 'sent' });
      store.appendEvent({ type: 'email:sent', message: `Sent to ${lead.businessName}`, leadId: lead.leadId });
      count += 1;
    }
    message = count ? `${count} emails sent` : 'No approved batch — nothing sent';
  } else if (worker === 'setter') {
    await captureReplies(deps.mail, store);
    count = store.listEvents().filter((e) => e.type === 'reply').length;
    message = `${count} replies captured`;
  } else {
    for (const lead of store.listLeads()) {
      if (lead.demoBuilt || !(lead.status === 'positive-reply' || lead.callsBooked)) continue;
      const html = buildDemoSite(lead);
      const safeId = lead.leadId.replace(/[^a-zA-Z0-9_-]/g, '_');
      const path = `data/demos/${safeId}.html`;
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, html);
      store.updateLead(lead.leadId, { demoBuilt: true });
      count += 1;
    }
    message = `${count} demo sites built`;
  }

  store.appendEvent({ type: `worker:${worker}`, message });
  return { worker, count, message };
}

export async function managerChat(
  text: string,
  store: Store,
  deps: WorkerDeps,
): Promise<{ reply: string; actions: WorkerName[] }> {
  const lower = text.toLowerCase();
  if (/(find|scout|suche|such)/.test(lower)) {
    const category = text.match(/(?:find|suche|such)\s+([\wäöüß-]+)/i)?.[1] ?? 'Dachdecker';
    const city = text.match(/\bin\s+([\wäöüß-]+)/i)?.[1] ?? 'Frankfurt';
    const result = await runWorker('scout', store, deps, { category, city, radiusKm: 50 });
    return { reply: `${result.count} leads found in ${city}. Nothing has been sent.`, actions: ['scout'] };
  }
  if (/(enrich|anreichern|published email|find emails)/.test(lower)) {
    const result = await runWorker('enricher', store, deps);
    return { reply: result.message, actions: ['enricher'] };
  }
  if (/(copy|text|message|nachricht)/.test(lower)) {
    const result = await runWorker('copywriter', store, deps);
    return { reply: result.message, actions: ['copywriter'] };
  }
  if (/(reply|replies|antwort|inbox)/.test(lower)) {
    const result = await runWorker('setter', store, deps);
    return { reply: result.message, actions: ['setter'] };
  }
  if (/(status|report|bericht)/.test(lower)) {
    const stats = store.getStats();
    return {
      reply: `${stats.leadsFound} leads, ${stats.verifiedEmails} verified emails, ${stats.emailsSent} sent, ${stats.callsBooked} calls booked.`,
      actions: [],
    };
  }
  if (/(^|\s)(send|senden|versand)(\s|$)/.test(lower)) {
    const result = await runWorker('outreach', store, deps);
    return { reply: result.message, actions: ['outreach'] };
  }
  if (/(demo|site|website|seite)/.test(lower)) {
    const result = await runWorker('builder', store, deps);
    return { reply: result.message, actions: ['builder'] };
  }
  const stats = store.getStats();
  return { reply: `Command center: ${stats.leadsFound} leads, ${stats.emailsSent} emails sent. Say "find roofers in Frankfurt" to scout.`, actions: [] };
}

export type { WorkerName } from './types';
