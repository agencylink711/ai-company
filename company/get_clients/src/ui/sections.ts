export const SECTIONS = [
  'Overview',
  'Email',
  'SMS',
  'Pipeline',
  'Leads (sheet)',
  'Daily Log',
  'Markets',
  'Ramp',
  'Health & Issues',
  'Bots',
  'Presentation',
] as const;

export type Section = (typeof SECTIONS)[number];
