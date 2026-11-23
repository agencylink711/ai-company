import type { Lead } from './types';

export interface Reply {
  leadId: string;
  sentiment: string;
  text: string;
}

export interface Bounce {
  leadId: string;
  email: string;
}

export interface MailProvider {
  send(to: string, subject: string, body: string): Promise<{ id: string }>;
  listReplies(since?: string, leads?: Lead[]): Promise<Reply[]>;
  listBounces(leads?: Lead[]): Promise<Bounce[]>;
  spamWarnings(): Promise<number>;
}

export interface SentMessage {
  to: string;
  subject: string;
  body: string;
}

export class MockMail implements MailProvider {
  readonly sent: SentMessage[] = [];
  constructor(
    private readonly data: { replies?: Reply[]; bounces?: Bounce[]; warnings?: number } = {},
  ) {}

  async send(to: string, subject: string, body: string): Promise<{ id: string }> {
    this.sent.push({ to, subject, body });
    return { id: `mock-${this.sent.length}` };
  }
  async listReplies(): Promise<Reply[]> { return this.data.replies ?? []; }
  async listBounces(): Promise<Bounce[]> { return this.data.bounces ?? []; }
  async spamWarnings(): Promise<number> { return this.data.warnings ?? 0; }
}

export function parseGmailReply(raw: string, leads: Lead[]): Reply | undefined {
  const from = raw.match(/^From:\s*.*?<([^>]+)>/m)?.[1] ?? raw.match(/^From:\s*([^\s<]+)/m)?.[1];
  if (!from) return undefined;
  const lead = leads.find((l) => l.email?.toLowerCase() === from.toLowerCase());
  if (!lead) return undefined;
  const body = raw.split('\n\n').slice(1).join('\n').trim();
  const positive = /\b(ja|yes|interesse|zeigen|bitte|sure|show|danke|thanks)\b/i.test(body);
  const negative = /\b(stop|abmelden|nein|no|kein interesse|unsubscribe)\b/i.test(body);
  return {
    leadId: lead.leadId,
    sentiment: negative ? 'negative' : positive ? 'positive' : 'neutral',
    text: body,
  };
}

export interface GmailConfig {
  email: string;
  accessToken: string;
}

export class GmailMail implements MailProvider {
  constructor(private readonly config?: GmailConfig) {}

  private requireConfig(): GmailConfig {
    if (!this.config?.accessToken) {
      throw new Error('Gmail not linked: set GMAIL_ACCESS_TOKEN and GMAIL_ADDRESS before sending');
    }
    return this.config;
  }

  async send(to: string, subject: string, body: string): Promise<{ id: string }> {
    const cfg = this.requireConfig();
    const message = `From: ${cfg.email}\r\nTo: ${to}\r\nSubject: ${subject}\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\n${body}`;
    const raw = Buffer.from(message).toString('base64url');
    const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages', {
      method: 'POST',
      headers: { Authorization: `Bearer ${cfg.accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ raw }),
    });
    if (!res.ok) throw new Error(`Gmail send failed: ${res.status} ${await res.text()}`);
    const result = (await res.json()) as { id: string };
    return { id: result.id };
  }

  async listReplies(since = '2d', leads: Lead[] = []): Promise<Reply[]> {
    const cfg = this.requireConfig();
    const headers = { Authorization: `Bearer ${cfg.accessToken}` };
    const listUrl = `https://gmail.googleapis.com/gmail/v1/users/me/messages?q=${encodeURIComponent(`in:anywhere newer_than:${since}`)}`;
    const listRes = await fetch(listUrl, { headers });
    if (!listRes.ok) throw new Error(`Gmail list failed: ${listRes.status}`);
    const listed = (await listRes.json()) as { messages?: Array<{ id: string }> };
    const replies: Reply[] = [];
    for (const { id } of listed.messages ?? []) {
      const res = await fetch(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}?format=full`,
        { headers },
      );
      if (!res.ok) continue;
      const msg = (await res.json()) as {
        payload?: { body?: { data?: string }; parts?: Array<{ mimeType?: string; body?: { data?: string } }> };
      };
      const part = msg.payload?.parts?.find((p) => p.mimeType === 'text/plain');
      const data = part?.body?.data ?? msg.payload?.body?.data;
      if (!data) continue;
      const raw = Buffer.from(data.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
      const reply = parseGmailReply(raw, leads);
      if (reply) replies.push(reply);
    }
    return replies;
  }

  async listBounces(leads: Lead[] = []): Promise<Bounce[]> {
    const cfg = this.requireConfig();
    const headers = { Authorization: `Bearer ${cfg.accessToken}` };
    const res = await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages?q=${encodeURIComponent('from:mailer-daemon newer_than:30d')}`,
      { headers },
    );
    if (!res.ok) throw new Error(`Gmail bounce query failed: ${res.status}`);
    const body = (await res.json()) as { messages?: Array<{ id: string }> };
    const bounces: Bounce[] = [];
    for (const { id } of body.messages ?? []) {
      const detail = await fetch(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}?format=metadata&metadataHeaders=To`,
        { headers },
      );
      if (!detail.ok) continue;
      const msg = (await detail.json()) as {
        payload?: { headers?: Array<{ name?: string; value?: string }> };
      };
      const to = msg.payload?.headers?.find((h) => h.name?.toLowerCase() === 'to')?.value ?? '';
      const email = to.match(/[\w.+-]+@[\w.-]+/)?.[0];
      if (!email) continue;
      const leadId = leads.find((l) => l.email?.toLowerCase() === email.toLowerCase())?.leadId ?? 'unknown';
      bounces.push({ leadId, email });
    }
    return bounces;
  }

  async spamWarnings(): Promise<number> {
    const cfg = this.requireConfig();
    const res = await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages?q=${encodeURIComponent('in:spam newer_than:7d')}`,
      { headers: { Authorization: `Bearer ${cfg.accessToken}` } },
    );
    if (!res.ok) throw new Error(`Gmail spam query failed: ${res.status}`);
    const body = (await res.json()) as { messages?: unknown[] };
    return body.messages?.length ?? 0;
  }
}
