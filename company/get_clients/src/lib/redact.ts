import type { Lead } from './types';

export function redactLead(lead: Lead): Lead {
  return {
    ...lead,
    phone: '[redacted]',
    email: '[redacted]',
    ownerName: '[redacted]',
    address: '[redacted]',
    emailSourceUrl: undefined,
    websiteUrl: lead.websiteStatus === 'has-site' ? lead.websiteUrl : undefined,
    tags: undefined,
  };
}

export function redactLeads(leads: Lead[]): Lead[] {
  return leads.map(redactLead);
}
