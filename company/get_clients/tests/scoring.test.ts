import test from 'node:test';
import assert from 'node:assert/strict';
import { bucketForScore, offerAngleFor, qualifyLead, rescoreLead, scoreLead } from '../src/lib/scoring';
import type { Lead } from '../src/lib/types';

test('score buckets match the video groups', () => {
  assert.equal(bucketForScore(10), 'work');
  assert.equal(bucketForScore(8), 'work');
  assert.equal(bucketForScore(5), 'convert');
  assert.equal(bucketForScore(4), 'drop');
});

test('missing or weak site maps to Website offer, existing site to Employees', () => {
  assert.equal(offerAngleFor('none'), 'Website');
  assert.equal(offerAngleFor('broken'), 'Website');
  assert.equal(offerAngleFor('has-site'), 'Employees');
});

test('strong busy business with no site scores in the top group', () => {
  const score = scoreLead({ reviewCount: 141, googleRating: 4.7, websiteStatus: 'none', hours: 'closes 18:00', niche: 'Dachdecker' });
  assert.equal(bucketForScore(score), 'work');
});

test('after-hours gap and reachable email make a website lead a top prospect', () => {
  const score = scoreLead({
    reviewCount: 42, googleRating: 5, websiteStatus: 'has-site',
    hours: 'closes 17:00, no weekend', niche: 'Dachdecker',
    hasPublishedEmail: true, hasBooking: false,
  });
  assert.equal(bucketForScore(score), 'work');
});

test('explicit after-hours gap scores higher than missing hours', () => {
  const base = { reviewCount: 40, googleRating: 4.5, websiteStatus: 'has-site' as const, niche: 'x', hasBooking: true };
  const closed = scoreLead({ ...base, hours: 'closes 17:00, no weekend' });
  const unknown = scoreLead({ ...base, hours: 'no hours listed on Google' });
  assert.ok(closed > unknown);
});

test('rescoreLead updates score and group after email discovery', () => {
  const lead = {
    leadId: 'A', businessName: 'A', niche: 'x', industry: 'x', city: 'Frankfurt', state: 'Hessen',
    websiteStatus: 'has-site', offerAngle: 'Employees', group: 'convert', status: 'incomplete',
    score: 5, googleRating: 4.7, reviewCount: 120, hours: 'closes 17:00',
  } as Lead;
  const next = rescoreLead({ ...lead, email: 'info@a.de', emailVerified: true });
  assert.ok(next.score > lead.score);
  assert.equal(next.group, 'work');
});

test('qualifyLead applies review and rating floor', () => {
  assert.equal(qualifyLead({ reviewCount: 141, googleRating: 4.7 }), true);
  assert.equal(qualifyLead({ reviewCount: 10, googleRating: 4.7 }), false);
  assert.equal(qualifyLead({ reviewCount: 141, googleRating: 3.8 }), false);
});

test('busy website lead without a proven gap stays mid-tier', () => {
  const score = scoreLead({
    reviewCount: 133, googleRating: 4.7, websiteStatus: 'has-site',
    hours: 'no hours listed on Google', niche: 'Kfz-Werkstatt',
    hasPublishedEmail: true, hasBooking: false,
  });
  assert.equal(bucketForScore(score), 'convert');
});

test('score is clamped to 1..10', () => {
  assert.equal(scoreLead({ reviewCount: 0, googleRating: 1, websiteStatus: 'has-site', hours: '', niche: 'x' }), 1);
  assert.equal(scoreLead({ reviewCount: 500, googleRating: 5, websiteStatus: 'none', hours: 'no weekend', niche: 'x' }), 10);
});
