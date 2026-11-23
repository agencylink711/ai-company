import test from 'node:test';
import assert from 'node:assert/strict';
import { managerChat, runWorker } from '../src/lib/agents';
import { createApproval } from '../src/lib/copywriter';
import { MockLlm } from '../src/lib/llm';
import { MockMail } from '../src/lib/mail';
import { redactLead } from '../src/lib/redact';
import { MockSourcing } from '../src/lib/sourcing';
import { openStore } from '../src/lib/store';
import type { Lead } from '../src/lib/types';

const deps = () => ({
  sourcing: new MockSourcing([{ name: 'A', address: 'Frankfurt', phone: '+4969123', email: 'a@b.de', website: 'https://a.de', rating: 4.7, review_count: 120 }]),
  llm: new MockLlm(['EMAIL: Hallo A, Ihre Werkstatt hat 120 Bewertungen.\nSMS: Hallo A, Interesse?\nFOLLOWUP_EMAIL: Erinnerung.\nFOLLOWUP_SMS: Erinnerung.']),
  mail: new MockMail(),
});

test('approval is scoped to the selected lead IDs only', async () => {
  const store = openStore(':memory:');
  store.setConfig('legal:footerComplete', 'true');
  store.upsertLeads([
    { leadId: 'A', businessName: 'A', industry: 'x', city: 'Frankfurt', websiteStatus: 'none', offerAngle: 'Website', score: 8, group: 'work', status: 'copy-ready', email: 'a@b.de', emailSourceUrl: 'https://maps.google.com/a', emailVerified: true, emailBody: 'copy A' } as Lead,
    { leadId: 'B', businessName: 'B', industry: 'x', city: 'Frankfurt', websiteStatus: 'none', offerAngle: 'Website', score: 8, group: 'work', status: 'copy-ready', email: 'b@b.de', emailSourceUrl: 'https://maps.google.com/b', emailVerified: true, emailBody: 'copy B' } as Lead,
  ]);
  const id = createApproval(['A'], store);
  const d = deps();
  await runWorker('outreach', store, d, { approvalId: id });
  assert.deepEqual(d.mail.sent.map((m) => m.to), ['a@b.de']);
  store.close();
});

test('scout → copywriter → outreach chain sends only custom copy', async () => {
  const store = openStore(':memory:');
  store.setConfig('legal:footerComplete', 'true');
  const d = deps();
  await runWorker('scout', store, d, { category: 'Dachdecker', city: 'Frankfurt', radiusKm: 50 });
  const scouted = store.listLeads()[0];
  assert.equal(scouted.status, 'validated');
  await runWorker('copywriter', store, d);
  assert.equal(store.listLeads()[0].status, 'copy-ready');
  const id = createApproval([scouted.leadId], store);
  await runWorker('outreach', store, d, { approvalId: id });
  assert.ok(d.mail.sent[0].body.includes('120 Bewertungen'));
  assert.ok(!d.mail.sent[0].body.includes('Guten Tag'));
  store.close();
});

test('ramp gate blocks sends when spam warnings are present', async () => {
  const store = openStore(':memory:');
  store.setConfig('legal:footerComplete', 'true');
  store.upsertLeads([{ leadId: 'A', businessName: 'A', industry: 'x', city: 'Frankfurt', websiteStatus: 'none', offerAngle: 'Website', score: 8, group: 'work', status: 'copy-ready', email: 'a@b.de', emailSourceUrl: 'https://maps.google.com/a', emailVerified: true, emailBody: 'copy' } as Lead]);
  const d = deps();
  d.mail = new MockMail({ warnings: 1 });
  const id = createApproval(['A'], store);
  const result = await runWorker('outreach', store, d, { approvalId: id });
  assert.equal(result.count, 0);
  assert.equal(d.mail.sent.length, 0);
  store.close();
});

test('sentToday counts only today, not lifetime', async () => {
  const store = openStore(':memory:');
  store.setConfig('legal:footerComplete', 'true');
  store.appendEvent({ type: 'email:sent', message: 'old', timestamp: '2026-01-01T10:00:00.000Z' });
  for (let i = 0; i < 3; i++) store.appendEvent({ type: 'email:sent', message: 'new', timestamp: new Date().toISOString() });
  store.upsertLeads([{ leadId: 'A', businessName: 'A', industry: 'x', city: 'Frankfurt', websiteStatus: 'none', offerAngle: 'Website', score: 8, group: 'work', status: 'copy-ready', email: 'a@b.de', emailSourceUrl: 'https://maps.google.com/a', emailVerified: true, emailBody: 'copy' } as Lead]);
  const d = deps();
  const id = createApproval(['A'], store);
  await runWorker('outreach', store, d, { approvalId: id });
  assert.equal(d.mail.sent.length, 1);
  store.close();
});

test('enricher uses published website email and validates the lead', async () => {
  const store = openStore(':memory:');
  store.upsertLeads([{ leadId: 'A', businessName: 'A', niche: 'x', industry: 'x', city: 'Frankfurt', state: 'Hessen', websiteStatus: 'has-site', websiteUrl: 'https://a.de', offerAngle: 'Employees', score: 8, group: 'work', status: 'incomplete', address: 'A 1', phone: '+4969123' } as Lead]);
  const d = deps();
  d.sourcing.findEmailFromWebsite = async () => ({ email: 'info@a.de', verified: true });
  const result = await runWorker('enricher', store, d);
  assert.equal(result.count, 1);
  assert.equal(store.getLead('A')?.email, 'info@a.de');
  assert.equal(store.getLead('A')?.status, 'validated');
  store.close();
});

test('manager chat can trigger enrichment', async () => {
  const store = openStore(':memory:');
  store.upsertLeads([{ leadId: 'A', businessName: 'A', niche: 'x', industry: 'x', city: 'Frankfurt', state: 'Hessen', websiteStatus: 'has-site', websiteUrl: 'https://a.de', offerAngle: 'Employees', score: 8, group: 'work', status: 'incomplete', address: 'A 1', phone: '+4969123' } as Lead]);
  const d = deps();
  d.sourcing.findEmailFromWebsite = async () => ({ email: 'info@a.de', verified: true });
  const result = await managerChat('enrich emails', store, d);
  assert.deepEqual(result.actions, ['enricher']);
  assert.equal(store.getLead('A')?.email, 'info@a.de');
  store.close();
});

test('legal footer gate blocks send when address is missing', async () => {
  const store = openStore(':memory:');
  store.upsertLeads([{ leadId: 'A', businessName: 'A', industry: 'x', city: 'Frankfurt', websiteStatus: 'none', offerAngle: 'Website', score: 8, group: 'work', status: 'copy-ready', email: 'a@b.de', emailSourceUrl: 'https://maps.google.com/a', emailVerified: true, emailBody: 'copy' } as Lead]);
  const d = deps();
  const id = createApproval(['A'], store);
  const result = await runWorker('outreach', store, d, { approvalId: id });
  assert.equal(result.count, 0);
  assert.ok(result.message.includes('Legal footer'));
  store.close();
});

test('asking about outreach status never sends email', async () => {
  const store = openStore(':memory:');
  store.upsertLeads([{ leadId: 'A', businessName: 'A', industry: 'x', city: 'Frankfurt', websiteStatus: 'none', offerAngle: 'Website', score: 8, group: 'work', status: 'copy-ready', email: 'a@b.de', emailSourceUrl: 'https://maps.google.com/a', emailVerified: true, emailBody: 'copy' } as Lead]);
  store.setConfig('legal:footerComplete', 'true');
  createApproval(['A'], store);
  const d = deps();
  const result = await managerChat('check outreach status', store, d);
  assert.equal(d.mail.sent.length, 0);
  assert.ok(!result.actions.includes('outreach'));
  store.close();
});

test('presentation redaction does not leak LLM-written copy', () => {
  const r = redactLead({
    leadId: 'A', businessName: 'A', industry: 'x', city: 'Frankfurt', websiteStatus: 'none', offerAngle: 'Website', score: 8, group: 'work', status: 'sent',
    emailBody: 'Hallo Herr Meyer, wir haben Ihre Firma gesehen.', smsText: 'Herr Meyer', followUpEmail: 'Herr Meyer',
  } as Lead);
  assert.equal(r.emailBody, undefined);
  assert.equal(r.smsText, undefined);
  assert.equal(r.followUpEmail, undefined);
  assert.equal(r.ownerName, '[redacted]');
});
