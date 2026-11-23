import { dedupeLeads, validateContact } from '../src/lib/enrich';
import { MockSourcing, TregSourcing, normalizePlace } from '../src/lib/sourcing';
import type { SearchParams, SourcingProvider } from '../src/lib/sourcing';
import { openStore } from '../src/lib/store';
import type { Lead } from '../src/lib/types';

function arg(name: string, fallback: string): string {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] ?? fallback : fallback;
}

const q: SearchParams = {
  category: arg('category', 'Dachdecker'),
  city: arg('city', 'Frankfurt'),
  radiusKm: Number(arg('radius', '50')),
};
const limit = Number(arg('limit', '25'));
const useMock = process.argv.includes('--mock');
const enrich = process.argv.includes('--enrich');

const provider: SourcingProvider = useMock
  ? new MockSourcing([
      { name: 'Beispiel Dachbau', address: 'Mainstrasse 1, Frankfurt', phone: '+49 69 123456', email: 'info@beispiel.de', website: 'https://beispiel.de', review_count: 141, rating: 4.7 },
      { name: 'Muster Heizung', address: 'Rheinstrasse 2, Offenbach', phone: '+49 69 654321', review_count: 42, rating: 4.4 },
    ])
  : new TregSourcing();

async function main() {
  const store = openStore('data/outreach.db');
  const raw = (await provider.searchPlaces(q)).slice(0, limit);
  const normalized = raw.map((place, i) => normalizePlace(place, q, i));
  const { unique, duplicates } = dedupeLeads(normalized);

  const ready: Lead[] = [];
  for (const lead of unique) {
    if (!lead.email && enrich && lead.websiteUrl) {
      const domain = new URL(lead.websiteUrl).hostname.replace(/^www\./, '');
      const hit =
        (await provider.findEmailFromWebsite(lead.websiteUrl, domain)) ??
        (await provider.findEmail(domain, lead.businessName));
      if (hit) {
        lead.email = hit.email;
        lead.emailVerified = hit.verified;
        lead.emailSourceUrl = lead.websiteUrl;
      }
    }
    if (lead.email && !lead.emailVerified) lead.emailVerified = await provider.verifyEmail(lead.email);
    const check = validateContact(lead);
    lead.status = check.ok ? 'validated' : 'incomplete';
    lead.reason = check.ok ? lead.reason : `missing: ${check.reasons.join(', ')}`;
    ready.push(lead);
  }

  const result = store.upsertLeads(ready);
  store.appendEvent({ type: 'scout', message: `${q.category} in ${q.city}: ${result.inserted} new, ${result.updated} updated, ${duplicates} duplicates` });
  console.log(`category=${q.category} city=${q.city} radius=${q.radiusKm}km`);
  console.log(`found=${raw.length} unique=${unique.length} duplicates=${duplicates} inserted=${result.inserted} updated=${result.updated}`);
  console.table(ready.map((l) => ({ id: l.leadId, name: l.businessName, city: l.city, score: l.score, group: l.group, email: l.email ?? 'none', status: l.status })));
  store.close();
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
