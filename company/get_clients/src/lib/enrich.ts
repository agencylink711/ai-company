import type { Lead } from './types';

export interface ValidationResult {
  ok: boolean;
  reasons: string[];
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContact(lead: Lead): ValidationResult {
  const reasons: string[] = [];
  if (!lead.email) reasons.push('missing email');
  else if (!EMAIL_RE.test(lead.email)) reasons.push('invalid email syntax');
  if (!lead.emailSourceUrl) reasons.push('missing source URL');
  if (!lead.phone) reasons.push('missing phone');
  if (!lead.address) reasons.push('missing address');
  if (lead.email && !lead.emailVerified) reasons.push('email not MX verified');
  return { ok: reasons.length === 0, reasons };
}

export async function validateContactAsync(
  lead: Lead,
  mxCheck: (domain: string) => Promise<boolean>,
): Promise<{ lead: Lead; result: ValidationResult }> {
  if (!lead.email || !EMAIL_RE.test(lead.email) || !lead.emailSourceUrl) {
    return { lead, result: validateContact(lead) };
  }
  const domain = lead.email.split('@')[1];
  const verified = await mxCheck(domain);
  const next = { ...lead, emailVerified: verified };
  return { lead: next, result: validateContact(next) };
}

const normalizePhone = (phone?: string): string => (phone ?? '').replace(/\D/g, '');
const identity = (lead: Lead): string =>
  normalizePhone(lead.phone) ||
  `${lead.businessName.trim().toLowerCase()}|${(lead.address ?? '').trim().toLowerCase()}`;

export function dedupeLeads(leads: Lead[]): { unique: Lead[]; duplicates: number } {
  const seen = new Set<string>();
  const unique: Lead[] = [];
  let duplicates = 0;
  for (const lead of leads) {
    const key = identity(lead);
    if (seen.has(key)) {
      duplicates += 1;
      continue;
    }
    seen.add(key);
    unique.push(lead);
  }
  return { unique, duplicates };
}
