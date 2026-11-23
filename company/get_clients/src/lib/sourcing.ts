import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { bucketForScore, offerAngleFor, scoreLead } from './scoring';
import type { Lead, WebsiteStatus } from './types';

const run = promisify(execFile);

export interface SearchParams {
  category: string;
  city: string;
  radiusKm: number;
}

export interface RawPlace {
  id?: string;
  place_id?: string;
  name?: string;
  title?: string;
  original_title?: string;
  domain?: string;
  snippet?: string;
  rating?: number | { value?: number; votes_count?: number };
  work_hours?: { timetable?: Record<string, Array<{ close?: { hour?: number } }>> };
  additional_categories?: string[];
  address?: string;
  formatted_address?: string;
  lat?: number;
  lon?: number;
  review_count?: number;
  user_ratings_total?: number;
  website?: string;
  email?: string;
  phone?: string;
  international_phone_number?: string;
  hours?: string;
  opening_hours?: string;
  types?: string[];
  google_maps_url?: string;
  url?: string;
  website_status?: WebsiteStatus;
  [key: string]: unknown;
}

export interface EmailHit {
  email: string;
  verified: boolean;
}

export interface SourcingProvider {
  searchPlaces(q: SearchParams): Promise<RawPlace[]>;
  verifyEmail(email: string): Promise<boolean>;
  findEmail(domain: string, name: string): Promise<EmailHit | undefined>;
}

type Runner = (args: string[]) => Promise<string>;

const defaultRunner: Runner = async (args) => {
  const { stdout } = await run('treg', args);
  return stdout;
};

const placesFrom = (body: unknown): RawPlace[] => {
  const root = body as Record<string, any> | undefined;
  const candidates = [root?.places, root?.output?.places, root?.results, root?.data?.places, root?.output?.results];
  for (const c of candidates) if (Array.isArray(c)) return c as RawPlace[];
  return [];
};

export class TregSourcing implements SourcingProvider {
  constructor(private readonly opts: { runner?: Runner } = {}) {}

  private async call(tool: string, data: Record<string, unknown>, headers: string[] = []): Promise<any> {
    const out = await (this.opts.runner ?? defaultRunner)([
      '--json', 'call', tool, ...headers.flatMap((h) => ['--header', h]),
      '--header', 'X-Treg-Route-Max-Cost: 0.05', '--data', JSON.stringify(data),
    ]);
    return JSON.parse(out);
  }

  async searchPlaces(q: SearchParams): Promise<RawPlace[]> {
    const body = await this.call('treg.google.serp.maps', {
      q: `${q.category} ${q.city}`,
      country: 'de',
      language: 'de',
    });
    return placesFrom(body.result ?? body).slice(0, 25);
  }

  async verifyEmail(email: string): Promise<boolean> {
    const body = await this.call('treg.people.email.verify', { email });
    const result = body.result ?? body;
    const verdict = result.verdict ?? result.status ?? result.valid ?? result.output?.valid;
    return verdict === true || verdict === 'valid' || verdict === 'deliverable';
  }

  async findEmail(domain: string, name: string): Promise<EmailHit | undefined> {
    const body = await this.call(
      'treg.people.email.find',
      { domain, full_name: name },
      ['X-Treg-Route-Domain-Match: strict', 'X-Treg-Route-Verify: true'],
    );
    const result = body.result ?? body;
    const email = result.output?.email ?? result.email;
    if (typeof email !== 'string' || !email.includes('@')) return undefined;
    const meta = result._treg ?? {};
    if (meta.domain_match === false) return undefined;
    if (email.split('@')[1] !== domain) return undefined;
    const verdict = meta.verification?.verdict;
    const verified = verdict === 'valid' || verdict === 'deliverable' || verdict === true;
    return { email, verified };
  }
}

export class MockSourcing implements SourcingProvider {
  constructor(private readonly places: RawPlace[]) {}
  async searchPlaces(_q?: SearchParams): Promise<RawPlace[]> { return this.places; }
  async verifyEmail(): Promise<boolean> { return true; }
  async findEmail(): Promise<EmailHit | undefined> { return undefined; }
}

function hoursFrom(raw: RawPlace): string {
  if (raw.hours || raw.opening_hours) return raw.hours ?? raw.opening_hours ?? '';
  const tt = raw.work_hours?.timetable;
  if (!tt) return '';
  const notes: string[] = [];
  if (!tt.saturday?.length || !tt.sunday?.length) notes.push('no weekend');
  const closesEarly = Object.values(tt).some((slots) => (slots ?? []).some((s) => (s.close?.hour ?? 24) < 18));
  if (closesEarly) notes.push('closes early');
  return notes.join(', ');
}

export function normalizePlace(raw: RawPlace, q: SearchParams, index = 0): Lead {
  const name = raw.name ?? raw.title ?? raw.original_title ?? 'Unknown business';
  const address = raw.address ?? raw.formatted_address ?? raw.snippet ?? '';
  const website = raw.website ?? (raw.domain ? `https://${raw.domain}` : raw.url);
  const websiteStatus: WebsiteStatus = raw.website_status ?? (website ? 'has-site' : 'none');
  const reviewCount =
    (typeof raw.rating === 'object' ? raw.rating?.votes_count : undefined) ??
    raw.review_count ?? raw.user_ratings_total ?? 0;
  const googleRating =
    (typeof raw.rating === 'object' ? raw.rating?.value : raw.rating) ?? 0;
  const hours = hoursFrom(raw);
  const score = scoreLead({ reviewCount, googleRating, websiteStatus, hours, niche: q.category });
  const placeId = raw.id ?? raw.place_id;
  const sourceUrl =
    raw.google_maps_url ??
    (placeId ? `https://www.google.com/maps/place/?q=place_id:${placeId}` : undefined) ??
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${address || q.city}`)}`;

  return {
    leadId: raw.id ?? raw.place_id ?? `RM-${String(index + 1).padStart(3, '0')}`,
    dateFound: new Date().toISOString().slice(0, 10),
    businessName: name,
    industry: q.category,
    city: q.city,
    stateRegion: 'Hessen',
    address,
    phone: raw.phone ?? raw.international_phone_number,
    email: raw.email,
    sourceUrl,
    emailSourceUrl: raw.email ? sourceUrl : undefined,
    emailVerified: false,
    websiteUrl: website,
    websiteStatus,
    googleRating,
    reviewCount,
    hours,
    offerAngle: offerAngleFor(websiteStatus),
    score,
    group: bucketForScore(score),
    reason: websiteStatus === 'has-site'
      ? `${reviewCount} reviews at ${googleRating || 'n/a'} stars — sell RunKilo employees`
      : `${reviewCount} reviews at ${googleRating || 'n/a'} stars — no clear website`,
    tags: [...(raw.types ?? []), ...(raw.additional_categories ?? [])].join(','),
    status: 'new',
  };
}
