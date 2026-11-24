import test from 'node:test';
import assert from 'node:assert/strict';
import { FallbackEmailFinder, LocalEmailFinder, parsePublishedEmails } from '../src/lib/email-finder';
import type { EmailHit } from '../src/lib/sourcing';

test('parsePublishedEmails reads mailto links and plain addresses', () => {
  const html = '<a href="mailto:info@beispiel.de?subject=Hallo">Kontakt</a> oder team@beispiel.de, plus sales@other.com';
  assert.deepEqual(parsePublishedEmails(html, 'beispiel.de'), ['info@beispiel.de', 'team@beispiel.de', 'sales@other.com']);
});

test('parsePublishedEmails decodes entities and ignores placeholders', () => {
  const html = 'a&#64;beispiel.de und example@example.com und info&#40;at&#41;beispiel.de';
  assert.deepEqual(parsePublishedEmails(html, 'beispiel.de'), ['a@beispiel.de']);
});

test('parsePublishedEmails strips phone digits glued to an address', () => {
  assert.deepEqual(
    parsePublishedEmails('Tel 06920info@beispiel.de und info@beispiel.de', 'beispiel.de'),
    ['info@beispiel.de'],
  );
});

test('LocalEmailFinder tries Impressum first and uses MX check', async () => {
  const urls: string[] = [];
  const fetcher = async (url: string) => {
    urls.push(url);
    return { ok: true, text: async () => (url.includes('impressum') ? 'Kontakt info@beispiel.de' : '') };
  };
  const finder = new LocalEmailFinder({ fetcher, mxCheck: async () => true });
  const hit = await finder.findPublishedEmail('https://beispiel.de', 'beispiel.de', 'Beispiel GmbH');
  assert.equal(hit?.email, 'info@beispiel.de');
  assert.equal(hit?.verified, true);
  assert.deepEqual(urls, ['https://beispiel.de/impressum']);
});

test('LocalEmailFinder falls through to Kontakt when Impressum has no email', async () => {
  const urls: string[] = [];
  const fetcher = async (url: string) => {
    urls.push(url);
    return { ok: true, text: async () => (url.includes('kontakt') ? 'mailto:info@beispiel.de' : 'nothing') };
  };
  const finder = new LocalEmailFinder({ fetcher, mxCheck: async () => true });
  const hit = await finder.findPublishedEmail('https://beispiel.de', 'beispiel.de', 'Beispiel GmbH');
  assert.equal(hit?.email, 'info@beispiel.de');
  assert.equal(urls.length, 2);
});

test('LocalEmailFinder refuses non-http and loopback URLs', async () => {
  let calls = 0;
  const fetcher = async () => { calls++; return { ok: true, text: async () => 'info@x.de' }; };
  const finder = new LocalEmailFinder({ fetcher, mxCheck: async () => true });
  assert.equal(await finder.findPublishedEmail('file:///etc/passwd', 'x.de', 'X'), undefined);
  assert.equal(await finder.findPublishedEmail('http://127.0.0.1:8787', 'x.de', 'X'), undefined);
  assert.equal(calls, 0);
});

test('FallbackEmailFinder uses the fallback only when primary misses', async () => {
  let primaryCalls = 0;
  const primary = { findPublishedEmail: async (): Promise<EmailHit | undefined> => { primaryCalls++; return undefined; } };
  const fallback = { findPublishedEmail: async (): Promise<EmailHit> => ({ email: 'x@y.de', verified: true }) };
  const finder = new FallbackEmailFinder(primary, fallback);
  const hit = await finder.findPublishedEmail('https://y.de', 'y.de', 'Y');
  assert.equal(hit?.email, 'x@y.de');
  assert.equal(primaryCalls, 1);
});
