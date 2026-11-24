import test from 'node:test';
import assert from 'node:assert/strict';
import { WINTER_BRANCHES } from '../src/lib/branches';

test('winter shortlist has eight unique branches', () => {
  assert.equal(WINTER_BRANCHES.length, 8);
  assert.equal(new Set(WINTER_BRANCHES.map((b) => b.key)).size, 8);
});

test('every branch has a German search query and an offer angle', () => {
  for (const b of WINTER_BRANCHES) {
    assert.ok(b.query.length > 3);
    assert.ok(b.offer.length > 3);
    assert.ok(b.urgency.length > 3);
  }
});
