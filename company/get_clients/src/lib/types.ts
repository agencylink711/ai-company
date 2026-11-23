export type WorkerName = 'scout' | 'enricher' | 'copywriter' | 'outreach' | 'setter' | 'builder';

export type WebsiteStatus = 'none' | 'broken' | 'social-only' | 'outdated' | 'weak' | 'has-site';
export type ScoreGroup = 'work' | 'convert' | 'drop';
export type OfferAngle = 'Website' | 'Employees';

export interface Lead {
  leadId: string;
  dateFound: string;
  businessName: string;
  ownerName?: string;
  industry: string;
  city: string;
  stateRegion?: string;
  address?: string;
  phone?: string;
  email?: string;
  sourceUrl?: string;
  emailSourceUrl?: string;
  emailVerified?: boolean;
  websiteUrl?: string;
  websiteStatus: WebsiteStatus;
  googleRating?: number;
  reviewCount?: number;
  hours?: string;
  offerAngle: OfferAngle;
  score: number;
  group: ScoreGroup;
  reason?: string;
  tags?: string;
  emailBody?: string;
  smsText?: string;
  followUpEmail?: string;
  followUpSms?: string;
  status: string;
  replySentiment?: string;
  callsBooked?: boolean;
  demoBuilt?: boolean;
}

export interface Campaign {
  id: string;
  name: string;
  category: string;
  city: string;
  radiusKm: number;
  createdAt: string;
}

export interface WorkerStatus {
  name: string;
  lastRun: string | null;
  lastResult: string;
  state: 'idle' | 'running' | 'error';
}

export interface AppEvent {
  type: string;
  message: string;
  timestamp?: string;
  leadId?: string;
  [key: string]: unknown;
}

export interface RampState {
  week: 1 | 2 | 3 | 4 | 5;
  sentToday: number;
  bounceRate: number;
  spamWarnings: number;
}

export interface StoreStats {
  leadsFound: number;
  verifiedEmails: number;
  readyBatch: number;
  emailsSent: number;
  smsSent: number;
  replyRate: number;
  positiveRate: number;
  callsBooked: number;
  demosBuilt: number;
  byStatus: Record<string, number>;
}

export interface Store {
  upsertLeads(leads: Lead[]): { inserted: number; updated: number };
  listLeads(filter?: Partial<Lead>): Lead[];
  getLead(id: string): Lead | undefined;
  updateLead(id: string, patch: Partial<Lead>): void;
  setConfig(key: string, value: string): void;
  getConfig(key: string): string | undefined;
  appendEvent(event: AppEvent): void;
  listEvents(): AppEvent[];
  getStats(): StoreStats;
  close(): void;
}
