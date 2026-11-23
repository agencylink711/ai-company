import test from 'node:test';
import assert from 'node:assert/strict';
import { dedupeLeads, validateContact, validateContactAsync } from '../src/lib/enrich';
import type { Lead } from '../src/lib/types';

const lead = (patch: Partial<Lead> = {}): Lead => ({
  leadId: 'x',
  dateFound: '2026-11-23',
  businessName: 'X',
  niche: 'Dachdecker',
  industry: 'Dachdecker',
  state: 'Hessen',
  city: 'Frankfurt',
  address: 'Mainstrasse 1, Frankfurt',
  websiteStatus: 'none',
  offerAngle: 'Website',
  score: 8,
  group: 'work',
  status: 'new',
  ...patch,
});

test('rejects email without source URL', () => {
  const r = validateContact(lead({ email: 'a@b.de', emailSourceUrl: '' }));
  assert.equal(r.ok, false);
  assert.ok(r.reasons.includes('missing source URL'));
});

test('accepts published email with source URL, verified flag and phone', () => {
  const r = validateContact(lead({ email: 'a@b.de', emailSourceUrl: 'https://maps.google.com/x', phone: '+49 69 123', emailVerified: true }));
  assert.equal(r.ok, true);
});

test('MX check sets verified flag', async () => {
  const checked: string[] = [];
  const r = await validateContactAsync(
    lead({ email: 'a@b.de', emailSourceUrl: 'https://maps.google.com/x', phone: '+49 69 123' }),
    async (domain) => { checked.push(domain); return true; },
  );
  assert.deepEqual(checked, ['b.de']);
  assert.equal(r.lead.emailVerified, true);
  assert.equal(r.result.ok, true);
});

test('dedupes by phone and by name+address', () => {
  const rows = [
    lead({ leadId: '1', phone: '069123' }),
    lead({ leadId: '2', phone: '069123' }),
    lead({ leadId: '3', businessName: 'X', address: 'A' }),
    lead({ leadId: '4', businessName: 'X', address: 'A' }),
  ];
  const out = dedupeLeads(rows);
  assert.equal(out.duplicates, 2);
  assert.deepEqual(out.unique.map((l) => l.leadId), ['1', '3']);
});
