export type SkillDef = {
  name: string;
  category: "Research" | "Content" | "Analysis" | "Communication" | "Operations" | "Technical";
};

/**
 * Curated skill pool for agents. Skills are instruction-side expertise —
 * they get injected into the agent's system prompt. Free-text custom
 * skills are also allowed; this catalog is the quick-pick pool.
 */
export const SKILL_CATALOG: SkillDef[] = [
  { name: "Market research", category: "Research" },
  { name: "Competitor analysis", category: "Research" },
  { name: "Web research", category: "Research" },
  { name: "Fact checking", category: "Research" },
  { name: "Copywriting", category: "Content" },
  { name: "SEO writing", category: "Content" },
  { name: "Social media content", category: "Content" },
  { name: "Newsletter writing", category: "Content" },
  { name: "Brand storytelling", category: "Content" },
  { name: "Translation", category: "Content" },
  { name: "Data analysis", category: "Analysis" },
  { name: "Spreadsheet modeling", category: "Analysis" },
  { name: "Probability & statistics", category: "Analysis" },
  { name: "Financial reporting", category: "Analysis" },
  { name: "Customer support", category: "Communication" },
  { name: "Cold outreach", category: "Communication" },
  { name: "Negotiation", category: "Communication" },
  { name: "Meeting summaries", category: "Communication" },
  { name: "Community management", category: "Communication" },
  { name: "Project coordination", category: "Operations" },
  { name: "Scheduling", category: "Operations" },
  { name: "Compliance review", category: "Operations" },
  { name: "Quality assurance", category: "Operations" },
  { name: "Code review", category: "Technical" },
  { name: "SQL queries", category: "Technical" },
  { name: "Prompt engineering", category: "Technical" },
];
