import test from 'node:test';
import assert from 'node:assert/strict';
import { managerChat, runWorker } from '../src/lib/agents';
import { MockLlm } from '../src/lib/llm';
import { MockMail } from '../src/lib/mail';
import { MockSourcing } from '../src/lib/sourcing';
import { openStore } from '../src/lib/store';
import type { Lead } from '../src/lib/types';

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
  status: 'ready',
  email: 'a@b.de',
  emailSourceUrl: 'https://maps.google.com/x',
  emailVerified: true,
  phone: '+4969123',
  address: 'A 1',
  ...patch,
});

test('manager chat dispatches scout and reports its action', async () => {
  const searched: string[] = [];
  const sourcing = new MockSourcing([{ name: 'A', address: 'Frankfurt', phone: '+4969123' }]);
  const original = sourcing.searchPlaces.bind(sourcing);
  sourcing.searchPlaces = async (q) => { searched.push(q?.city ?? ''); return original(q); };

  const store = openStore(':memory:');
  const result = await managerChat('find Dachdecker in Frankfurt', store, {
    sourcing,
    llm: new MockLlm([]),
    mail: new MockMail(),
  });
  assert.deepEqual(searched, ['Frankfurt']);
  assert.ok(result.actions.includes('scout'));
  assert.ok(result.reply.includes('1'));
  store.close();
});

test('status report does not require a linked inbox', async () => {
  const store = openStore(':memory:');
  store.upsertLeads([lead()]);
  const result = await managerChat('status', store, {
    sourcing: new MockSourcing([]), llm: new MockLlm([]), mail: new MockMail(),
  });
  assert.ok(result.reply.includes('1 leads'));
  assert.ok(!result.actions.includes('setter'));
  store.close();
});

test('scout worker records leads and an event', async () => {
  const store = openStore(':memory:');
  const result = await runWorker('scout', store, {
    sourcing: new MockSourcing([{ name: 'A', address: 'Frankfurt', phone: '+4969123' }]),
    llm: new MockLlm([]),
    mail: new MockMail(),
  }, { category: 'Dachdecker', city: 'Frankfurt', radiusKm: 50 });
  assert.equal(result.count, 1);
  assert.equal(store.getStats().leadsFound, 1);
  assert.ok(store.listEvents().some((e) => e.type === 'worker:scout'));
  store.close();
});

test('builder worker marks demo sites for positive replies', async () => {
  const store = openStore(':memory:');
  store.upsertLeads([lead({ status: 'positive-reply', replySentiment: 'positive' })]);
  const result = await runWorker('builder', store, {
    sourcing: new MockSourcing([]), llm: new MockLlm([]), mail: new MockMail(),
  });
  assert.equal(result.count, 1);
  assert.equal(store.getLead('RM-001')?.demoBuilt, true);
  store.close();
});
