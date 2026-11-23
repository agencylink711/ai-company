import type { LlmProvider } from './llm';
import type { Lead, Store } from './types';

export interface Copy {
  emailSubject: string;
  emailBody: string;
  smsText: string;
  followUpEmail: string;
  followUpSms: string;
}

export function buildCopyPrompt(lead: Lead): string {
  const gap =
    lead.websiteStatus === 'has-site'
      ? `The business has a website (${lead.websiteUrl ?? 'unknown URL'}). Sell RunKilo AI employees that automate workflows and production. Use the Google rating and review count as evidence of a busy business with room to automate.`
      : `The business has no clear website (status: ${lead.websiteStatus}). Offer a sample website and ask "want to see it?".`;
  return [
    'You write cold outreach for RunKilo UG, a German company. Write in German.',
    `Business: ${lead.businessName}. City: ${lead.city}. Industry: ${lead.industry}.`,
    `Google rating: ${lead.googleRating ?? 'no data'}. Review count: ${lead.reviewCount ?? 'no data'}.`,
    `Website status: ${lead.websiteStatus}. ${gap}`,
    `Opening hours note: ${lead.hours || 'no data'}.`,
    'Never invent names, ratings, review counts, ticket IDs or facts. If data is missing, say "keine Daten vorhanden".',
    'No em-dashes. Keep the email under 120 words and specific to this business.',
    'End the email with the sender block: RunKilo UG, hello@runkilo.com, and "Antworten Sie STOP, um keine weiteren Nachrichten zu erhalten."',
    'Return exactly five labelled sections, each on its own line:',
    'SUBJECT: <short email subject line>',
    'EMAIL: <text>',
    'SMS: <text>',
    'FOLLOWUP_EMAIL: <text>',
    'FOLLOWUP_SMS: <text>',
  ].join('\n');
}

const LABELS = ['SUBJECT', 'EMAIL', 'SMS', 'FOLLOWUP_EMAIL', 'FOLLOWUP_SMS'] as const;

function parseSections(text: string): Copy {
  const out: Record<(typeof LABELS)[number], string> = {
    SUBJECT: '', EMAIL: '', SMS: '', FOLLOWUP_EMAIL: '', FOLLOWUP_SMS: '',
  };
  let current: (typeof LABELS)[number] | undefined;
  for (const line of text.split('\n')) {
    const match = line.match(/^(SUBJECT|EMAIL|SMS|FOLLOWUP_EMAIL|FOLLOWUP_SMS):\s*(.*)$/);
    if (match) {
      current = match[1] as (typeof LABELS)[number];
      if (match[2]) out[current] += `${match[2]}\n`;
    } else if (current) {
      out[current] += `${line}\n`;
    }
  }
  const clean = (s: string) => s.trim();
  return {
    emailSubject: clean(out.SUBJECT),
    emailBody: clean(out.EMAIL),
    smsText: clean(out.SMS),
    followUpEmail: clean(out.FOLLOWUP_EMAIL),
    followUpSms: clean(out.FOLLOWUP_SMS),
  };
}

export async function writeCopy(lead: Lead, llm: LlmProvider): Promise<Copy> {
  return parseSections(await llm.complete(buildCopyPrompt(lead)));
}

export function createApproval(leadIds: string[], store: Store): string {
  const id = `AP-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  store.setConfig(`approval:${id}`, 'approved');
  store.setConfig(`approval:${id}:leads`, JSON.stringify(leadIds));
  store.setConfig('lastApproval', id);
  store.appendEvent({ type: 'approval:created', message: `${leadIds.length} leads approved`, approvalId: id });
  return id;
}

export function isApproved(id: string, store: Store): boolean {
  return store.getConfig(`approval:${id}`) === 'approved';
}

export function approvedLeadIds(id: string, store: Store): string[] {
  const raw = store.getConfig(`approval:${id}:leads`);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}
