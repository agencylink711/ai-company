import { PLAN_DEFINITIONS } from "@/lib/pricing";

export type SkillDef = {
  name: string;
  category:
    | "Research"
    | "Content"
    | "Analysis"
    | "Communication"
    | "Sales"
    | "Marketing"
    | "Finance"
    | "Operations"
    | "Technical"
    | "People";
};

/**
 * Curated skill pool for agents. Skills are instruction-side expertise —
 * they get injected into the agent's system prompt. Free-text custom
 * skills are also allowed; this catalog is the quick-pick pool.
 */
export const SKILL_CATALOG: SkillDef[] = [
  // Research
  { name: "Market research", category: "Research" },
  { name: "Competitor analysis", category: "Research" },
  { name: "Web research", category: "Research" },
  { name: "Fact checking", category: "Research" },
  { name: "Academic research", category: "Research" },
  { name: "Patent research", category: "Research" },
  { name: "Survey design", category: "Research" },
  { name: "Trend forecasting", category: "Research" },
  { name: "Due diligence", category: "Research" },

  // Content
  { name: "Copywriting", category: "Content" },
  { name: "SEO writing", category: "Content" },
  { name: "Social media content", category: "Content" },
  { name: "Newsletter writing", category: "Content" },
  { name: "Brand storytelling", category: "Content" },
  { name: "Translation", category: "Content" },
  { name: "Technical writing", category: "Content" },
  { name: "Documentation", category: "Content" },
  { name: "Blog writing", category: "Content" },
  { name: "Video scripting", category: "Content" },
  { name: "Podcast production", category: "Content" },
  { name: "Press releases", category: "Content" },

  // Analysis
  { name: "Data analysis", category: "Analysis" },
  { name: "Spreadsheet modeling", category: "Analysis" },
  { name: "Probability & statistics", category: "Analysis" },
  { name: "Financial reporting", category: "Analysis" },
  { name: "Business intelligence", category: "Analysis" },
  { name: "Market sizing", category: "Analysis" },
  { name: "Cohort analysis", category: "Analysis" },
  { name: "A/B testing", category: "Analysis" },
  { name: "Risk assessment", category: "Analysis" },
  { name: "Pricing analysis", category: "Analysis" },

  // Communication
  { name: "Customer support", category: "Communication" },
  { name: "Cold outreach", category: "Communication" },
  { name: "Negotiation", category: "Communication" },
  { name: "Meeting summaries", category: "Communication" },
  { name: "Community management", category: "Communication" },
  { name: "Public speaking coaching", category: "Communication" },
  { name: "Crisis communication", category: "Communication" },
  { name: "Stakeholder management", category: "Communication" },
  { name: "Email etiquette", category: "Communication" },
  { name: "Cross-team facilitation", category: "Communication" },

  // Sales
  { name: "Lead qualification", category: "Sales" },
  { name: "Sales forecasting", category: "Sales" },
  { name: "Pipeline management", category: "Sales" },
  { name: "Objection handling", category: "Sales" },
  { name: "Deal desk operations", category: "Sales" },
  { name: "Account management", category: "Sales" },
  { name: "Upselling", category: "Sales" },
  { name: "Contract review", category: "Sales" },

  // Marketing
  { name: "Growth strategy", category: "Marketing" },
  { name: "Paid ads management", category: "Marketing" },
  { name: "Email marketing", category: "Marketing" },
  { name: "Marketing analytics", category: "Marketing" },
  { name: "Content calendars", category: "Marketing" },
  { name: "Influencer outreach", category: "Marketing" },
  { name: "Landing page optimization", category: "Marketing" },

  // Finance
  { name: "Bookkeeping", category: "Finance" },
  { name: "Invoicing", category: "Finance" },
  { name: "Budget planning", category: "Finance" },
  { name: "Cash flow analysis", category: "Finance" },
  { name: "Runway planning", category: "Finance" },
  { name: "Expense auditing", category: "Finance" },
  { name: "Payroll support", category: "Finance" },

  // Operations
  { name: "Project coordination", category: "Operations" },
  { name: "Scheduling", category: "Operations" },
  { name: "Compliance review", category: "Operations" },
  { name: "Quality assurance", category: "Operations" },
  { name: "Process documentation", category: "Operations" },
  { name: "Vendor management", category: "Operations" },
  { name: "Supply chain coordination", category: "Operations" },
  { name: "Inventory tracking", category: "Operations" },
  { name: "Event planning", category: "Operations" },
  { name: "Customer onboarding", category: "Operations" },

  // Technical
  { name: "Code review", category: "Technical" },
  { name: "SQL queries", category: "Technical" },
  { name: "Prompt engineering", category: "Technical" },
  { name: "API documentation", category: "Technical" },
  { name: "Web scraping", category: "Technical" },
  { name: "Data cleaning", category: "Technical" },
  { name: "QA test design", category: "Technical" },
  { name: "Deployment runbooks", category: "Technical" },

  // People
  { name: "Recruiting", category: "People" },
  { name: "Onboarding", category: "People" },
  { name: "Performance reviews", category: "People" },
  { name: "Team training", category: "People" },
  { name: "Conflict resolution", category: "People" },
];

export const SKILL_CATEGORIES = [
  ...new Set(SKILL_CATALOG.map((s) => s.category)),
] as const;

/** Plan → per-agent limits, derived from the shared pricing catalog. Superusers are always unlimited. */
export const PLAN_SKILL_LIMIT: Record<string, number> = Object.fromEntries(
  Object.values(PLAN_DEFINITIONS).map((plan) => [plan.key, plan.skillLimit]),
);

export const PLAN_TOOL_LIMIT: Record<string, number> = Object.fromEntries(
  Object.values(PLAN_DEFINITIONS).map((plan) => [plan.key, plan.toolLimit]),
);

export function skillLimitFor(plan: string, isSuperuser: boolean): number {
  if (isSuperuser) return Number.POSITIVE_INFINITY;
  return PLAN_SKILL_LIMIT[plan] ?? PLAN_SKILL_LIMIT.free;
}

export function toolLimitFor(plan: string, isSuperuser: boolean): number {
  if (isSuperuser) return Number.POSITIVE_INFINITY;
  return PLAN_TOOL_LIMIT[plan] ?? PLAN_TOOL_LIMIT.free;
}
