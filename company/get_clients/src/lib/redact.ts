import type { Lead } from './types';

const SAFE_FIELDS = [
  'leadId', 'dateFound', 'businessName', 'industry', 'city', 'stateRegion',
  'websiteStatus', 'googleRating', 'reviewCount', 'offerAngle', 'score', 'group',
  'status', 'callsBooked', 'demoBuilt',
] as const;

export function redactLead(lead: Lead): Lead {
  const safe: Record<string, unknown> = {};
  for (const field of SAFE_FIELDS) safe[field] = lead[field];
  safe.phone = '[redacted]';
  safe.email = '[redacted]';
  safe.ownerName = '[redacted]';
  safe.address = '[redacted]';
  return safe as unknown as Lead;
}

export function redactLeads(leads: Lead[]): Lead[] {
  return leads.map(redactLead);
}
