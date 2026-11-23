import test from 'node:test';
import assert from 'node:assert/strict';
import { bucketForScore, offerAngleFor, scoreLead } from '../src/lib/scoring';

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

test('score is clamped to 1..10', () => {
  assert.equal(scoreLead({ reviewCount: 0, googleRating: 1, websiteStatus: 'has-site', hours: '', niche: 'x' }), 1);
  assert.equal(scoreLead({ reviewCount: 500, googleRating: 5, websiteStatus: 'none', hours: 'no weekend', niche: 'x' }), 10);
});
