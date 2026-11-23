import type { OfferAngle, ScoreGroup, WebsiteStatus } from './types';

export interface ScoreInput {
  reviewCount: number;
  googleRating: number;
  websiteStatus: WebsiteStatus;
  hours: string;
  niche: string;
}

export function scoreLead(input: ScoreInput): number {
  let score = 1;
  if (input.reviewCount >= 300) score += 4;
  else if (input.reviewCount >= 100) score += 3;
  else if (input.reviewCount >= 40) score += 2;
  else if (input.reviewCount >= 15) score += 1;

  if (input.googleRating >= 4.5) score += 2;
  else if (input.googleRating >= 4.0) score += 1;

  if (input.websiteStatus === 'none' || input.websiteStatus === 'broken' || input.websiteStatus === 'social-only') score += 2;
  else if (input.websiteStatus === 'outdated' || input.websiteStatus === 'weak') score += 1;

  if (/close|18:00|17:00|weekend|sonntag|samstag/i.test(input.hours)) score += 1;

  return Math.max(1, Math.min(10, score));
}

export function bucketForScore(score: number): ScoreGroup {
  if (score >= 8) return 'work';
  if (score >= 5) return 'convert';
  return 'drop';
}

export function offerAngleFor(status: WebsiteStatus): OfferAngle {
  return status === 'has-site' ? 'Employees' : 'Website';
}
