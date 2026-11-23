import test from 'node:test';
import assert from 'node:assert/strict';
import { redactLead, redactLeads } from '../src/lib/redact';
import { buildDemoSite } from '../src/lib/demoSite';
import type { Lead } from '../src/lib/types';

const lead = (patch: Partial<Lead> = {}): Lead => ({
  leadId: '1',
  dateFound: '2026-11-23',
  businessName: 'Jack Garage',
  niche: 'Autoreparatur',
  industry: 'Autoreparatur',
  state: 'Hessen',
  city: 'Frankfurt',
  address: 'Pelham Parkway 1',
  phone: '+49 69 123',
  email: 'jack@example.de',
  ownerName: 'Jack',
  websiteStatus: 'none',
  offerAngle: 'Website',
  score: 8,
  group: 'work',
  status: 'ready',
  googleRating: 4.7,
  reviewCount: 141,
  ...patch,
});

test('presentation view hides contact PII but keeps business signals', () => {
  const r = redactLead(lead());
  assert.equal(r.phone, '[redacted]');
  assert.equal(r.email, '[redacted]');
  assert.equal(r.ownerName, '[redacted]');
  assert.equal(r.address, '[redacted]');
  assert.equal(r.businessName, 'Jack Garage');
  assert.equal(r.googleRating, 4.7);
  assert.equal(r.score, 8);
});

test('redactLeads redacts every row', () => {
  const rows = redactLeads([lead(), lead({ leadId: '2' })]);
  assert.ok(rows.every((r) => r.email === '[redacted]'));
});

test('demo site is a clearly labelled sample with only safe fields', () => {
  const html = buildDemoSite(lead());
  assert.ok(html.includes('SAMPLE'));
  assert.ok(html.includes('Jack Garage'));
  assert.ok(!html.includes('jack@example.de'));
  assert.ok(!html.includes('+49 69 123'));
});
