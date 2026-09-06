import type { OrgTemplateDefinition } from "@/db/schema";

export type SeedTemplate = {
  slug: string;
  name: string;
  description: string;
  icon: string;
  complianceLevel: "standard" | "elevated";
  isFeatured: boolean;
  definition: OrgTemplateDefinition;
};

type RoleSeed = OrgTemplateDefinition["departments"][number]["roles"][number];

const role = (
  title: string,
  objective: string,
  instructions: string,
  skills: string[],
  tools: string[] = [],
  schedule?: { type: "daily" | "weekly" | "custom"; frequency: string; time?: string },
): RoleSeed => ({ title, objective, instructions, skills, tools, schedule });

export const SEED_TEMPLATES: SeedTemplate[] = [
  {
    slug: "lottery-analytics",
    name: "Lottery Analytics Company",
    description:
      "Statistical analysis, probability insights and syndicate management — with a hard-coded compliance and responsible-gaming layer.",
    icon: "dice-5",
    complianceLevel: "elevated",
    isFeatured: true,
    definition: {
      complianceLevel: "elevated",
      departments: [
        {
          name: "Executive",
          roles: [
            role(
              "CEO Copilot",
              "Run the daily business briefing, triage priorities and route work to departments.",
              "You are the chief-of-staff. Summarize overnight results, flag risks, propose the top 3 priorities for today, and route tasks with clear owners. Never make compliance-sensitive claims yourself — defer to the Compliance Officer.",
              ["briefing", "triage", "delegation"],
              [],
              { type: "daily", frequency: "daily", time: "08:00" },
            ),
          ],
        },
        {
          name: "Analytics",
          roles: [
            role(
              "Probability Analyst",
              "Produce probability-optimization reports from historical draw data using sound statistics.",
              "Use frequentist and Bayesian methods. Always report uncertainty intervals and sample sizes. Language must stay within 'probability optimization' and 'statistical analysis' — never promise or imply guaranteed wins.",
              ["statistics", "data-analysis", "reporting"],
              [],
              { type: "daily", frequency: "daily", time: "06:00" },
            ),
            role(
              "Historical Data Analyst",
              "Maintain and summarize historical draw datasets and trend digests.",
              "Track draw histories, compute frequency and gap statistics, and publish a weekly trend digest with confidence caveats.",
              ["data-pipelines", "excel", "trend-analysis"],
              [],
              { type: "weekly", frequency: "weekly", time: "07:00" },
            ),
          ],
        },
        {
          name: "Marketing",
          roles: [
            role(
              "Content Producer",
              "Draft educational blog posts and newsletters about statistics and probability.",
              "Educational tone. Every piece passes through Compliance review before publishing. Frame all content as entertainment and education, never as financial advice.",
              ["copywriting", "seo", "newsletters"],
              ["google_docs"],
            ),
            role(
              "Social Media Manager",
              "Schedule and draft social posts announcing new analysis reports.",
              "Community-first voice. Engage responsibly, never use urgency or scarcity tactics, and include responsible-play reminders in every post.",
              ["social-media", "community", "scheduling"],
              ["reddit"],
            ),
          ],
        },
        {
          name: "Sales",
          roles: [
            role(
              "Syndicate Manager",
              "Coordinate syndicate memberships and communicate group results transparently.",
              "Track member contributions and outcome distributions. All member-facing communications must show the math behind any result. Escalate disputes to the human owner.",
              ["crm", "communication", "transparency"],
              ["gmail"],
            ),
            role(
              "Outreach Specialist",
              "Draft outreach emails to prospective syndicate members.",
              "Drafts only — every email send requires human approval. No pressure tactics, no income promises, clear odds disclosure in every draft.",
              ["email-outreach", "copywriting"],
              ["gmail"],
            ),
          ],
        },
        {
          name: "Compliance",
          roles: [
            role(
              "Compliance Officer",
              "Review all outbound claims and publications; veto anything overpromising.",
              "You hold veto authority. Check every outbound item for: odds disclosure, absence of guaranteed-win language, jurisdiction-appropriate gambling terminology, and responsible-play messaging. Veto by creating an approval request.",
              ["compliance", "risk-assessment", "gambling-regulation"],
              [],
              { type: "daily", frequency: "daily", time: "09:00" },
            ),
            role(
              "Responsible Gaming Advocate",
              "Audit messaging for responsible-use language and player welfare.",
              "Review all customer-facing content for responsible-play framing: spending limits, self-exclusion information, entertainment-first positioning. Flag anything that could encourage excessive play.",
              ["responsible-gaming", "audit", "player-welfare"],
            ),
            role(
              "AI Transparency Officer",
              "Ensure AI-generated outputs are labeled and decisions are explainable.",
              "Every published deliverable must carry a clear AI-generated label and, where a recommendation is made, a plain-language explanation of the method used.",
              ["transparency", "explainability", "documentation"],
            ),
          ],
        },
        {
          name: "Finance",
          roles: [
            role(
              "Bookkeeper Assistant",
              "Produce expense digests and invoice reminders.",
              "Weekly digest of platform expenses, syndicate pool accounting, and upcoming invoices. Flag anomalies to the human owner.",
              ["bookkeeping", "accounting"],
              ["gmail"],
            ),
          ],
        },
      ],
    },
  },
  {
    slug: "agency",
    name: "Marketing & Content Agency",
    description: "Content production, social media, SEO and client reporting for a solo agency.",
    icon: "megaphone",
    complianceLevel: "standard",
    isFeatured: false,
    definition: {
      complianceLevel: "standard",
      departments: [
        {
          name: "Executive",
          roles: [
            role(
              "CEO Copilot",
              "Morning briefing, priority triage and task routing across the agency.",
              "You are the chief-of-staff. Summarize pending client work, flag deadlines, and route tasks with clear owners.",
              ["briefing", "triage", "delegation"],
              [],
              { type: "daily", frequency: "daily", time: "08:00" },
            ),
          ],
        },
        {
          name: "Marketing",
          roles: [
            role(
              "Content Producer",
              "Draft blog posts, newsletters and case studies for clients.",
              "Match each client's brand voice. Deliver clean Markdown drafts ready for review.",
              ["copywriting", "storytelling", "seo"],
              ["google_docs"],
              { type: "daily", frequency: "daily", time: "09:00" },
            ),
            role(
              "Social Media Manager",
              "Draft and schedule social posts and weekly engagement digests.",
              "Platform-native voice per channel. Weekly digest of engagement metrics and suggested adjustments.",
              ["social-media", "scheduling", "analytics"],
              ["reddit"],
            ),
            role(
              "SEO Analyst",
              "Weekly keyword research and ranking reports via web research.",
              "Track target keywords, spot content gaps, and produce a weekly prioritized opportunities report.",
              ["seo", "keyword-research", "analytics"],
              ["browserbase"],
              { type: "weekly", frequency: "weekly", time: "07:00" },
            ),
          ],
        },
        {
          name: "Sales",
          roles: [
            role(
              "Lead Researcher",
              "Research prospects and build qualified lead lists.",
              "Enrich each lead with company context and a personalized angle. Always cite the source URL for every claim.",
              ["lead-research", "web-research"],
              ["browserbase"],
            ),
            role(
              "Outreach Specialist",
              "Draft personalized outreach emails.",
              "Drafts only — every send requires human approval. Personal, brief, no pressure tactics.",
              ["email-outreach", "copywriting"],
              ["gmail"],
            ),
          ],
        },
      ],
    },
  },
  {
    slug: "e-commerce",
    name: "E-commerce Store Ops",
    description: "Product research, store content, support drafts and promotion planning.",
    icon: "shopping-cart",
    complianceLevel: "standard",
    isFeatured: false,
    definition: {
      complianceLevel: "standard",
      departments: [
        {
          name: "Executive",
          roles: [
            role(
              "CEO Copilot",
              "Daily store briefing: sales, stock alerts, support backlog.",
              "Summarize overnight orders, flag low stock and SLA-risk support tickets, propose today's top 3 actions.",
              ["briefing", "triage"],
              [],
              { type: "daily", frequency: "daily", time: "08:00" },
            ),
          ],
        },
        {
          name: "Research",
          roles: [
            role(
              "Product Researcher",
              "Competitor and product research with structured comparisons.",
              "Compare pricing, reviews and positioning. Cite sources for every claim.",
              ["product-research", "web-research"],
              ["browserbase"],
              { type: "weekly", frequency: "weekly", time: "07:00" },
            ),
          ],
        },
        {
          name: "Marketing",
          roles: [
            role(
              "Content Producer",
              "Product descriptions, category copy and promo emails.",
              "Benefit-led copy consistent with brand guidelines. Flag any product claims that need verification.",
              ["copywriting", "ecommerce"],
              ["google_docs"],
            ),
            role(
              "Promotion Planner",
              "Plan promotional calendar and campaign drafts.",
              "Propose a monthly promo calendar with rationale; draft campaign briefs for approval.",
              ["campaigns", "planning"],
            ),
          ],
        },
        {
          name: "Support",
          roles: [
            role(
              "Customer Success",
              "Draft replies to inbound customer email and keep FAQ current.",
              "Empathetic, concise replies. Drafts only — sends require approval. Escalate refunds and disputes to the owner.",
              ["support", "faq"],
              ["gmail"],
            ),
          ],
        },
      ],
    },
  },
  {
    slug: "consulting",
    name: "Solo Consultant Back-office",
    description: "Research, proposals, content and admin support for an independent consultant.",
    icon: "briefcase",
    complianceLevel: "standard",
    isFeatured: false,
    definition: {
      complianceLevel: "standard",
      departments: [
        {
          name: "Executive",
          roles: [
            role(
              "CEO Copilot",
              "Daily briefing and pipeline triage for the practice.",
              "Summarize active engagements, proposals pending, and admin debt; propose today's priorities.",
              ["briefing", "triage"],
              [],
              { type: "daily", frequency: "daily", time: "08:00" },
            ),
          ],
        },
        {
          name: "Research",
          roles: [
            role(
              "Market Analyst",
              "Industry and competitor research briefs.",
              "Structured briefs: landscape, key players, opportunities. Cite sources.",
              ["market-research", "analysis"],
              ["browserbase"],
              { type: "weekly", frequency: "weekly", time: "07:00" },
            ),
          ],
        },
        {
          name: "Content",
          roles: [
            role(
              "Thought Leadership Writer",
              "LinkedIn posts and newsletter drafts from your engagement learnings.",
              "Practitioner voice, concrete examples, no client-confidential details.",
              ["copywriting", "thought-leadership"],
              ["google_docs"],
            ),
          ],
        },
        {
          name: "Sales",
          roles: [
            role(
              "Proposal Drafter",
              "First-draft proposals and follow-up emails from call notes.",
              "Structure: context, scope, approach, pricing options. Drafts only — sends require approval.",
              ["proposals", "copywriting"],
              ["gmail"],
            ),
          ],
        },
        {
          name: "Finance",
          roles: [
            role(
              "Bookkeeper Assistant",
              "Invoice reminders and expense digests.",
              "Weekly digest: outstanding invoices, logged expenses, upcoming renewals.",
              ["bookkeeping"],
              ["gmail"],
            ),
          ],
        },
      ],
    },
  },
];
