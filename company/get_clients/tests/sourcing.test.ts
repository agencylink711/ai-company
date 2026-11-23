import test from 'node:test';
import assert from 'node:assert/strict';
import { MockSourcing, TregSourcing, extractEmails, normalizePlace } from '../src/lib/sourcing';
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

test('normalizePlace keeps all Google Business fields', () => {
  const lead = normalizePlace({
    place_id: 'p1',
    title: 'Test GmbH',
    address: 'Hauptstrasse 1, 60311 Frankfurt',
    address_info: { zip: '60311', city: 'Frankfurt', region: 'HE', country_code: 'DE', borough: 'Mitte' },
    rating: { value: 4.7, votes_count: 141 },
    rating_distribution: { '5': 120, '4': 21 },
    reasons: [{ text: 'Great work', sentiment: 'positive' }],
    main_image: 'https://img.example/a.jpg',
    total_photos: 13,
    open_now: true,
    work_hours: { timetable: { monday: [{ close: { hour: 17 } }] } },
    category: 'Dachdecker',
    additional_categories: ['Gerüstbau'],
  }, q);
  assert.equal(lead.state, 'HE');
  assert.equal(lead.addressInfo?.zip, '60311');
  assert.equal(lead.ratingDistribution?.['5'], 120);
  assert.equal(lead.reviewSnippet, 'Great work');
  assert.equal(lead.mainImage, 'https://img.example/a.jpg');
  assert.equal(lead.totalPhotos, 13);
  assert.equal(lead.openNow, true);
  assert.equal(lead.googleMapsUrl, lead.sourceUrl);
  assert.ok(lead.notesForCopywriter?.includes('141 reviews'));
  assert.ok(lead.notesForCopywriter?.includes('closes early'));
  assert.deepEqual(lead.additionalCategories, ['Gerüstbau']);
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

test('extractEmails prefers on-domain addresses and keeps other published ones', () => {
  const found = extractEmails('Kontakt: sales@other.com oder info@beispiel.de. Fax 069 123', 'beispiel.de');
  assert.deepEqual(found, ['info@beispiel.de', 'sales@other.com']);
});

test('findEmailFromWebsite reads the Impressum page', async () => {
  const calls: string[] = [];
  const s = new TregSourcing({ runner: async (args) => {
    calls.push(args.join(' '));
    if (calls.length === 1) return JSON.stringify({ result: { output: { pages: [{ text: 'Kontakt info@beispiel.de' }] } } });
    return JSON.stringify({ result: { valid: true } });
  } });
  const hit = await s.findEmailFromWebsite('https://beispiel.de', 'beispiel.de');
  assert.equal(hit?.email, 'info@beispiel.de');
  assert.equal(hit?.verified, true);
  assert.ok(calls[0].includes('impressum'));
});

test('MockSourcing returns fixed places', async () => {
  const s = new MockSourcing([{ name: 'A' }, { name: 'B' }]);
  assert.equal((await s.searchPlaces(q)).length, 2);
});
