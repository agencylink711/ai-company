import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSendPlan, canStepUp, captureReplies, dailyCap, logBooking } from '../src/lib/outreach';
import { MockMail } from '../src/lib/mail';
import { createApproval } from '../src/lib/copywriter';
import { openStore } from '../src/lib/store';
import type { Lead, RampState } from '../src/lib/types';

const state = (patch: Partial<RampState> = {}): RampState => ({
  week: 1, sentToday: 0, bounceRate: 0, spamWarnings: 0, ...patch,
});

const lead = (patch: Partial<Lead> = {}): Lead => ({
  leadId: 'RM-001',
  dateFound: '2026-11-23',
  businessName: 'A',
  niche: 'Dachdecker',
  industry: 'Dachdecker',
  state: 'Hessen',
  city: 'Frankfurt',
  websiteStatus: 'none',
  offerAngle: 'Website',
  score: 8,
  group: 'work',
  status: 'copy-ready',
  email: 'a@b.de',
  emailBody: 'Guten Tag, Beispieltext.',
  emailSourceUrl: 'https://maps.google.com/x',
  emailVerified: true,
  phone: '+4969123',
  address: 'A 1',
  ...patch,
});

test('gate blocks step-up at 2% bounce and on spam warnings', () => {
  assert.equal(canStepUp(state()), true);
  assert.equal(canStepUp(state({ bounceRate: 0.02 })), false);
  assert.equal(canStepUp(state({ spamWarnings: 1 })), false);
});

test('daily caps ramp from 20 to 100', () => {
  assert.deepEqual([1, 2, 3, 4, 5].map((w) => dailyCap(w as RampState['week'])), [20, 40, 60, 80, 100]);
});

test('no approval means no sends', () => {
  const s = openStore(':memory:');
  assert.deepEqual(buildSendPlan([lead()], 'missing', s, state()), []);
  s.close();
});

test('approved plan excludes incomplete leads and respects remaining cap', () => {
  const s = openStore(':memory:');
  s.setConfig('legal:footerComplete', 'true');
  const id = createApproval(['RM-001', 'RM-002', 'RM-003'], s);
  const rows = [
    lead({ leadId: 'RM-001' }),
    lead({ leadId: 'RM-002', emailVerified: false }),
    lead({ leadId: 'RM-003', group: 'drop' }),
  ];
  const plan = buildSendPlan(rows, id, s, state({ sentToday: 19 }));
  assert.deepEqual(plan.map((l) => l.leadId), ['RM-001']);
  s.close();
});

test('Gmail reply parser matches sender to lead and reads sentiment', async () => {
  const { parseGmailReply } = await import('../src/lib/mail');
  const reply = parseGmailReply(
    'From: Jack <jack@example.de>\nSubject: Re: Ihre Werkstatt\n\nJa, zeigen Sie mir die Seite bitte.',
    [lead({ leadId: 'RM-009', email: 'jack@example.de' })],
  );
  assert.equal(reply?.leadId, 'RM-009');
  assert.equal(reply?.sentiment, 'positive');
});

test('captureReplies records sentiment and booking on the lead', async () => {
  const s = openStore(':memory:');
  s.upsertLeads([lead()]);
  const mail = new MockMail({ replies: [{ leadId: 'RM-001', sentiment: 'positive', text: 'Ja, zeigen Sie es mir.' }] });
  await captureReplies(mail, s);
  assert.equal(s.getLead('RM-001')?.replySentiment, 'positive');
  logBooking('RM-001', s);
  assert.equal(s.getLead('RM-001')?.callsBooked, true);
  s.close();
});
