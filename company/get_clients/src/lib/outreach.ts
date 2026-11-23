import { isApproved } from './copywriter';
import type { MailProvider } from './mail';
import type { Lead, RampState, Store } from './types';

const CAPS: Record<RampState['week'], 20 | 40 | 60 | 80 | 100> = {
  1: 20, 2: 40, 3: 60, 4: 80, 5: 100,
};

export function dailyCap(week: RampState['week']): 20 | 40 | 60 | 80 | 100 {
  return CAPS[week];
}

export function canStepUp(state: RampState): boolean {
  return state.bounceRate < 0.02 && state.spamWarnings === 0;
}

export function buildSendPlan(
  leads: Lead[],
  approvalId: string,
  store: Store,
  state: RampState,
): Lead[] {
  if (!isApproved(approvalId, store)) return [];
  const eligible = leads.filter(
    (lead) =>
      lead.status === 'ready' &&
      lead.emailVerified === true &&
      Boolean(lead.emailSourceUrl) &&
      Boolean(lead.email) &&
      lead.group !== 'drop',
  );
  return eligible.slice(0, Math.max(0, dailyCap(state.week) - state.sentToday));
}

export async function captureReplies(mail: MailProvider, store: Store): Promise<void> {
  const replies = await mail.listReplies(undefined, store.listLeads());
  for (const reply of replies) {
    store.updateLead(reply.leadId, {
      replySentiment: reply.sentiment,
      status: reply.sentiment === 'positive' ? 'positive-reply' : 'replied',
    });
    store.appendEvent({
      type: 'reply',
      message: reply.text,
      sentiment: reply.sentiment,
      leadId: reply.leadId,
    });
  }
}

export function logBooking(leadId: string, store: Store): void {
  store.updateLead(leadId, { callsBooked: true, status: 'booked' });
  store.appendEvent({ type: 'call:booked', message: `Call booked for ${leadId}`, leadId });
}
