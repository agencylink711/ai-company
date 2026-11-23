import test from 'node:test';
import assert from 'node:assert/strict';
import { openStore } from '../src/lib/store';
import type { Lead } from '../src/lib/types';

test('upsert dedupes by leadId and stats count rows', () => {
  const s = openStore(':memory:');
  const lead = { leadId: 'RM-001', businessName: 'A', status: 'new' } as Lead;
  assert.equal(s.upsertLeads([lead, lead]).inserted, 1);
  assert.equal(s.getStats().leadsFound, 1);
  s.close();
});

test('updateLead and listLeads filter work', () => {
  const s = openStore(':memory:');
  s.upsertLeads([
    { leadId: 'RM-001', businessName: 'A', city: 'Frankfurt', status: 'new' } as Lead,
    { leadId: 'RM-002', businessName: 'B', city: 'Offenbach', status: 'ready' } as Lead,
  ]);
  s.updateLead('RM-001', { status: 'ready' });
  assert.equal(s.listLeads({ status: 'ready' }).length, 2);
  assert.equal(s.getLead('RM-002')?.city, 'Offenbach');
  s.close();
});

test('config and events persist in the store', () => {
  const s = openStore(':memory:');
  s.setConfig('approval:RM-001', 'approved');
  assert.equal(s.getConfig('approval:RM-001'), 'approved');
  s.appendEvent({ type: 'scout', message: 'found 1' } as never);
  assert.equal(s.listEvents().length, 1);
  s.close();
});
