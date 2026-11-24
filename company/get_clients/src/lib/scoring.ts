import type { Lead, OfferAngle, ScoreGroup, WebsiteStatus } from './types';

export interface ScoreInput {
  reviewCount: number;
  googleRating: number;
  websiteStatus: WebsiteStatus;
  hours: string;
  niche: string;
  hasPublishedEmail?: boolean;
  hasBooking?: boolean;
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

  if (/closes early|no weekend|after hours|closes \d|sonntag|samstag/i.test(input.hours)) score += 2;
  if (input.hasPublishedEmail) score += 1;

  return Math.max(1, Math.min(10, score));
}

export function qualifyLead(input: { reviewCount: number; googleRating: number }): boolean {
  return input.reviewCount >= 15 && input.googleRating >= 4.0;
}

export function bucketForScore(score: number): ScoreGroup {
  if (score >= 8) return 'work';
  if (score >= 5) return 'convert';
  return 'drop';
}

export function offerAngleFor(status: WebsiteStatus): OfferAngle {
  return status === 'has-site' ? 'Employees' : 'Website';
}

export function rescoreLead(lead: Lead): Lead {
  const score = scoreLead({
    reviewCount: lead.reviewCount ?? 0,
    googleRating: lead.googleRating ?? 0,
    websiteStatus: lead.websiteStatus,
    hours: lead.hours ?? '',
    niche: lead.niche,
    hasPublishedEmail: Boolean(lead.email && lead.emailVerified),
    hasBooking: lead.bookingUrl ? true : false,
  });
  const qualified = qualifyLead({ reviewCount: lead.reviewCount ?? 0, googleRating: lead.googleRating ?? 0 });
  return { ...lead, score, group: qualified ? bucketForScore(score) : 'drop' };
}
