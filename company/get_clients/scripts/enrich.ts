import { runWorker } from '../src/lib/agents';
import { MockLlm } from '../src/lib/llm';
import { FallbackEmailFinder, LocalEmailFinder } from '../src/lib/email-finder';
import { GmailMail } from '../src/lib/mail';
import { TregSourcing } from '../src/lib/sourcing';
import { openStore } from '../src/lib/store';

const store = openStore('data/outreach.db');
const sourcing = new TregSourcing();
const result = await runWorker('enricher', store, {
  sourcing,
  emailFinder: new FallbackEmailFinder(
    new LocalEmailFinder(),
    { findPublishedEmail: (url, domain) => sourcing.findEmailFromWebsite(url, domain) },
  ),
  llm: new MockLlm([]),
  mail: new GmailMail(),
});
console.log(result.message);
console.table(
  store.listLeads().map((l) => ({
    leadId: String(l.leadId).slice(0, 18),
    business: l.businessName.slice(0, 32),
    email: l.email ?? 'missing',
    verified: l.emailVerified ? 'yes' : 'no',
    status: l.status,
  })),
);
store.close();
