import test from 'node:test';
import assert from 'node:assert/strict';
import { MockSourcing, TregSourcing, normalizePlace } from '../src/lib/sourcing';
import type { SearchParams } from '../src/lib/sourcing';

const q: SearchParams = { category: 'Dachdecker', city: 'Frankfurt', radiusKm: 50 };

test('normalizePlace maps existing site to Employees angle and saves a source URL', () => {
  const lead = normalizePlace({
    name: 'Dach GmbH',
    address: 'Mainstrasse 1, Frankfurt',
    website: 'https://dach.de',
    review_count: 50,
    rating: 4.6,
  }, q);
  assert.equal(lead.offerAngle, 'Employees');
  assert.ok(lead.sourceUrl?.includes('google.com/maps'));
  assert.equal(lead.city, 'Frankfurt');
  assert.equal(lead.group, 'convert');
});

test('normalizePlace never invents an email', () => {
  const lead = normalizePlace({ name: 'X', address: 'Offenbach', phone: '+49 69 1' }, q);
  assert.equal(lead.email, undefined);
  assert.equal(lead.emailSourceUrl, undefined);
  assert.ok(lead.sourceUrl?.includes('google.com/maps'));
  assert.equal(lead.websiteStatus, 'none');
  assert.equal(lead.offerAngle, 'Website');
});

test('TregSourcing parses places from the injected runner', async () => {
  const calls: string[][] = [];
  const s = new TregSourcing({
    runner: async (args) => {
      calls.push(args);
      return JSON.stringify({ result: { places: [{ name: 'X', address: 'Frankfurt' }] }, _treg: {} });
    },
  });
  const places = await s.searchPlaces(q);
  assert.equal(places.length, 1);
  assert.ok(calls[0].includes('treg.google.serp.maps'));
  assert.ok(calls[0].some((a) => a.includes('Frankfurt')));
});

test('TregSourcing.verifyEmail reads the verification verdict', async () => {
  const s = new TregSourcing({ runner: async () => JSON.stringify({ result: { valid: true, status: 'valid' } }) });
  assert.equal(await s.verifyEmail('a@b.de'), true);
});

test('normalizePlace handles null timetable slots from Maps', () => {
  const lead = normalizePlace({
    place_id: 'abc',
    title: 'Test GmbH',
    work_hours: { timetable: { monday: null, sunday: [{ close: { hour: 17 } }] } },
  } as never, q);
  assert.equal(lead.businessName, 'Test GmbH');
  assert.ok((lead.hours ?? '').includes('closes early'));
});

test('findEmail sends domain and full_name identity', async () => {
  const sent: string[] = [];
  const s = new TregSourcing({ runner: async (args) => { sent.push(args.join(' ')); return JSON.stringify({ result: { output: { email: 'info@beispiel.de' }, _treg: { domain_match: true } } }); } });
  await s.findEmail('beispiel.de', 'Beispiel GmbH');
  assert.ok(sent[0].includes('full_name'));
  assert.ok(sent[0].includes('Beispiel GmbH'));
});

test('findEmail accepts only domain-matched hits', async () => {
  const s = new TregSourcing({ runner: async () => JSON.stringify({
    result: { output: { email: 'info@beispiel.de' }, _treg: { domain_match: true, verification: { verdict: 'valid' } } },
  }) });
  const hit = await s.findEmail('beispiel.de', 'Beispiel GmbH');
  assert.equal(hit?.email, 'info@beispiel.de');
  assert.equal(hit?.verified, true);
});

test('findEmail rejects off-domain hits', async () => {
  const s = new TregSourcing({ runner: async () => JSON.stringify({
    result: { output: { email: 'someone@other.com' }, _treg: { domain_match: false } },
  }) });
  assert.equal(await s.findEmail('beispiel.de', 'X'), undefined);
});

test('MockSourcing returns fixed places', async () => {
  const s = new MockSourcing([{ name: 'A' }, { name: 'B' }]);
  assert.equal((await s.searchPlaces(q)).length, 2);
});
