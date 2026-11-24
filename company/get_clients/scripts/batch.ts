import { WINTER_BRANCHES } from '../src/lib/branches';
import { FallbackEmailFinder, LocalEmailFinder } from '../src/lib/email-finder';
import { dedupeLeads } from '../src/lib/enrich';
import { rescoreLead } from '../src/lib/scoring';
import { TregSourcing, normalizePlace } from '../src/lib/sourcing';
import { openStore } from '../src/lib/store';
import type { Lead } from '../src/lib/types';

const PER_BRANCH = Number(process.argv.find((a) => a.startsWith('--per='))?.split('=')[1] ?? 10);
const store = openStore('data/outreach.db');
const sourcing = new TregSourcing();
const emailFinder = new FallbackEmailFinder(
  new LocalEmailFinder(),
  { findPublishedEmail: (url, domain) => sourcing.findEmailFromWebsite(url, domain) },
);

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface Summary {
  branch: string;
  found: number;
  stored: number;
  withSite: number;
  withEmail: number;
  verified: number;
  work: number;
  avgRating: number;
  avgReviews: number;
}

const summaries: Summary[] = [];

for (const branch of WINTER_BRANCHES) {
  const q = { category: branch.label, city: 'Frankfurt', radiusKm: 50 };
  let raw: Awaited<ReturnType<TregSourcing['searchPlaces']>> = [];
  try {
    raw = (await sourcing.searchPlaces({ ...q, category: branch.query })).slice(0, PER_BRANCH);
  } catch (error) {
    console.error(`${branch.key}: sourcing failed — ${error instanceof Error ? error.message : String(error)}`);
    continue;
  }

  const normalized = raw.map((place, i) => {
    const lead = normalizePlace(place, q, i);
    return {
      ...lead,
      leadId: lead.leadId.startsWith('RM-') ? `${branch.key}-${i + 1}` : lead.leadId,
      niche: branch.label,
      industry: branch.label,
      tags: [lead.tags, `branch:${branch.key}`, `winter:${branch.urgency}`].filter(Boolean).join(','),
      status: 'new',
    } as Lead;
  });
  const { unique, duplicates } = dedupeLeads(normalized);
  const fresh: Lead[] = [];
  for (const lead of unique) {
    if (store.getLead(lead.leadId)) continue;
    fresh.push(lead);
  }

  for (const lead of fresh) {
    if (lead.websiteUrl) {
      try {
        const domain = new URL(lead.websiteUrl).hostname.replace(/^www\./, '');
        const hit = await emailFinder.findPublishedEmail(lead.websiteUrl, domain, lead.businessName);
        if (hit) {
          lead.email = hit.email;
          lead.emailVerified = hit.verified;
          lead.emailSourceUrl = lead.websiteUrl;
        }
      } catch { /* invalid website URL — skip email */ }
    }
    const scored = rescoreLead({
      ...lead,
      status: lead.email && lead.emailVerified ? 'validated' : 'incomplete',
    });
    Object.assign(lead, scored);
    await sleep(120);
  }

  store.upsertLeads(fresh);
  store.appendEvent({
    type: 'batch',
    message: `${branch.label}: ${fresh.length} new, ${duplicates} duplicates, ${fresh.filter((l) => l.emailVerified).length} verified emails`,
  });

  const branchLeads = store.listLeads().filter(
    (l) => l.niche === branch.label || (l.tags ?? '').includes(`branch:${branch.key}`),
  );
  for (const lead of branchLeads) {
    const next = rescoreLead(lead);
    if (next.score !== lead.score || next.group !== lead.group) {
      store.updateLead(lead.leadId, { score: next.score, group: next.group });
    }
  }
  const all = branchLeads.length ? branchLeads : unique;
  summaries.push({
    branch: branch.label,
    found: raw.length,
    stored: fresh.length,
    withSite: all.filter((l) => l.websiteUrl).length,
    withEmail: all.filter((l) => l.email).length,
    verified: all.filter((l) => l.emailVerified).length,
    work: all.filter((l) => l.group === 'work').length,
    avgRating: Math.round((all.reduce((s, l) => s + (l.googleRating ?? 0), 0) / Math.max(1, all.length)) * 10) / 10,
    avgReviews: Math.round(all.reduce((s, l) => s + (l.reviewCount ?? 0), 0) / Math.max(1, all.length)),
  });
  console.log(`${branch.label}: ${summaries.at(-1)!.verified}/${PER_BRANCH} verified, ${summaries.at(-1)!.work} top prospects`);
}

console.table(summaries);
store.close();
