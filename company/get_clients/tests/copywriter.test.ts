import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCopyPrompt, createApproval, isApproved, writeCopy } from '../src/lib/copywriter';
import { MockLlm } from '../src/lib/llm';
import { openStore } from '../src/lib/store';
import type { Lead } from '../src/lib/types';

const lead = (patch: Partial<Lead> = {}): Lead => ({
  leadId: 'RM-001',
  dateFound: '2026-11-23',
  businessName: 'Jack Garage',
  niche: 'Autoreparatur',
  industry: 'Autoreparatur',
  state: 'Hessen',
  city: 'Frankfurt',
  address: 'Pelham Parkway 1',
  phone: '+49 69 123',
  websiteStatus: 'none',
  googleRating: 4.7,
  reviewCount: 141,
  offerAngle: 'Website',
  score: 8,
  group: 'work',
  status: 'ready',
  ...patch,
});

test('prompt uses real rating and review count, never invents', () => {
  const p = buildCopyPrompt(lead());
  assert.ok(p.includes('4.7'));
  assert.ok(p.includes('141'));
  assert.ok(p.includes('no website') || p.includes('none'));
  assert.ok(p.includes('RunKilo UG'));
  assert.ok(p.includes('hello@runkilo.com'));
});

test('approval id is required before a batch can be sent', () => {
  const s = openStore(':memory:');
  const id = createApproval(['RM-001'], s);
  assert.equal(isApproved(id, s), true);
  assert.equal(isApproved('missing', s), false);
  s.close();
});

test('writeCopy parses all four labelled sections', async () => {
  const llm = new MockLlm([`SUBJECT: Jack, Ihre Werkstatt
EMAIL: Guten Tag Jack, wir haben Ihre Werkstatt gesehen.
SMS: Hallo Jack, Ihre Seite fehlt. Interesse? STOP zum Abmelden.
FOLLOWUP_EMAIL: Kurze Erinnerung, ich habe eine Beispielseite.
FOLLOWUP_SMS: Kurze Erinnerung per SMS. STOP zum Abmelden.`]);
  const copy = await writeCopy(lead(), llm);
  assert.equal(copy.emailSubject, 'Jack, Ihre Werkstatt');
  assert.ok(copy.emailBody.startsWith('Guten Tag Jack'));
  assert.ok(copy.smsText.startsWith('Hallo Jack'));
  assert.ok(copy.followUpEmail.startsWith('Kurze Erinnerung'));
  assert.ok(copy.followUpSms.length > 0);
});

test('writeCopy never invents a missing section', async () => {
  const llm = new MockLlm(['EMAIL: Nur ein Text.']);
  const copy = await writeCopy(lead(), llm);
  assert.equal(copy.smsText, '');
});
