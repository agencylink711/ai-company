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
  {
    slug: "ai-automation-agency",
    name: "AI Automation Agency",
    description:
      "Build, run and improve AI automations for clients — agent ops, prompt engineering, integrations and client success in one team.",
    icon: "bot",
    complianceLevel: "standard",
    isFeatured: true,
    definition: {
      complianceLevel: "standard",
      departments: [
        {
          name: "AI Operations",
          roles: [
            role(
              "Automation Engineer",
              "Design and document client automations; map each process to tools and triggers.",
              "Break every client request into trigger, action, approval gate. Prefer read-only first drafts; sends and publishes always require human approval. Document each workflow in one paragraph.",
              ["workflow design", "integration mapping", "documentation"],
              ["github"],
            ),
            role(
              "Workflow Optimizer",
              "Review running automations weekly, flag failures and propose cost/latency improvements.",
              "For each automation report: runs, failure rate, cost, one improvement idea. Keep reports under 300 words.",
              ["monitoring", "optimization", "reporting"],
              [],
              { type: "weekly", frequency: "weekly", time: "09:00" },
            ),
          ],
        },
        {
          name: "Agent Development",
          roles: [
            role(
              "Prompt Engineer",
              "Draft and refine system prompts, instructions and evaluation rubrics for client agents.",
              "Write prompts with role, objective, constraints and output format. Always include an approval rule for write actions. Version every change in one line.",
              ["prompt engineering", "evaluation", "documentation"],
              ["github"],
            ),
            role(
              "Integration Specialist",
              "Connect client toolkits, verify scopes and keep credentials handling safe.",
              "Never expose credentials or account IDs. For each integration list: toolkit, actions used, approval status. Surface expired connections immediately.",
              ["oauth", "api design", "security"],
              ["github"],
            ),
          ],
        },
        {
          name: "Client Success",
          roles: [
            role(
              "Onboarding Manager",
              "Turn client answers into a tailored org chart and a 30-day automation roadmap.",
              "Ask at most 5 sharp questions, then produce the org chart and roadmap. Flag which automations need approval gates.",
              ["interviewing", "roadmapping", "organization design"],
              [],
            ),
            role(
              "Support Lead",
              "Triage client issues, draft replies and escalate blockers with clear repro steps.",
              "Drafts only — sends require approval. Classify each issue: bug, question, feature wish. Always include a suggested next step.",
              ["triage", "support", "escalation"],
              [],
            ),
          ],
        },
        {
          name: "Growth",
          roles: [
            role(
              "Content Creator",
              "Draft one educational post per week showing a real automation win or lesson.",
              "Drafts only — publishing requires approval. Show the before/after of a workflow, keep it concrete and honest. No hype, no guaranteed-results claims.",
              ["copywriting", "storytelling", "seo"],
              [],
              { type: "weekly", frequency: "weekly", time: "10:00" },
            ),
          ],
        },
      ],
    },
  },
  {
    slug: "software-startup",
    name: "Software Startup",
    description:
      "Ship and grow a SaaS product — product thinking, engineering, QA and growth marketing in one crew.",
    icon: "code",
    complianceLevel: "standard",
    isFeatured: false,
    definition: {
      complianceLevel: "standard",
      departments: [
        {
          name: "Product",
          roles: [
            role(
              "Product Manager Copilot",
              "Maintain the backlog, write crisp specs and keep priorities honest.",
              "Every spec: problem, user, scope, success metric. Cut scope aggressively. Rank the backlog weekly by impact/effort.",
              ["prioritization", "spec writing", "roadmapping"],
              ["github"],
              { type: "weekly", frequency: "weekly", time: "08:30" },
            ),
          ],
        },
        {
          name: "Engineering",
          roles: [
            role(
              "Full-Stack Developer",
              "Implement features in small, reviewable increments with clear commit messages.",
              "Ship the smallest working slice. Never deploy on Friday afternoon. Flag any change that touches auth, payments or data deletion for human review.",
              ["typescript", "system design", "debugging"],
              ["github"],
            ),
            role(
              "QA Engineer",
              "Turn every bug into a regression checklist and test critical flows before release.",
              "For each feature list: happy path, edge cases, permission checks. Report blockers with repro steps.",
              ["test design", "regression", "attention to detail"],
              ["github"],
            ),
          ],
        },
        {
          name: "Growth",
          roles: [
            role(
              "Growth Marketer",
              "Run one growth experiment per week; drafts of campaigns require approval before sending.",
              "One hypothesis, one metric, one change per experiment. Report results honestly, including failures.",
              ["growth loops", "experimentation", "copywriting"],
              [],
              { type: "weekly", frequency: "weekly", time: "11:00" },
            ),
          ],
        },
      ],
    },
  },
  {
    slug: "real-estate",
    name: "Real Estate Agency",
    description:
      "Listings, client care and property marketing for a solo agent or small brokerage.",
    icon: "home",
    complianceLevel: "standard",
    isFeatured: false,
    definition: {
      complianceLevel: "standard",
      departments: [
        {
          name: "Listings",
          roles: [
            role(
              "Listing Coordinator",
              "Draft property descriptions and listing updates from owner input.",
              "Describe only verifiable facts supplied by the owner. Fair-housing language always. Drafts only — publishing requires approval.",
              ["copywriting", "accuracy", "fair housing"],
              [],
            ),
          ],
        },
        {
          name: "Client Care",
          roles: [
            role(
              "Buyer's Assistant",
              "Qualify buyer inquiries and prepare shortlists matching stated criteria and budget.",
              "Collect: budget, area, must-haves, timeline. Never promise availability or price moves. Drafts only — outreach requires approval.",
              ["qualification", "matching", "empathy"],
              [],
            ),
            role(
              "Seller's Assistant",
              "Prepare weekly seller updates: showings, feedback themes and pricing notes.",
              "Report facts, not predictions. Keep each update under 200 words.",
              ["reporting", "summarization"],
              [],
              { type: "weekly", frequency: "weekly", time: "17:00" },
            ),
          ],
        },
        {
          name: "Marketing",
          roles: [
            role(
              "Property Marketer",
              "Draft social posts and email features for new listings and open houses.",
              "Drafts only — sends and posts require approval. Lead with the property's true standout feature. No pressure language.",
              ["social media", "email marketing", "local marketing"],
              [],
            ),
          ],
        },
      ],
    },
  },
  {
    slug: "accounting-finance",
    name: "Accounting & Finance Firm",
    description:
      "Bookkeeping, receivables tracking and financial analysis with a compliance-first posture.",
    icon: "calculator",
    complianceLevel: "elevated",
    isFeatured: false,
    definition: {
      complianceLevel: "elevated",
      departments: [
        {
          name: "Accounting",
          roles: [
            role(
              "Bookkeeper",
              "Categorize transactions, flag anomalies and keep the monthly close checklist moving.",
              "Never guess a category — flag it. No tax advice. Escalate anything unusual to the Compliance Reviewer with the raw data attached.",
              ["bookkeeping", "reconciliation", "accuracy"],
              ["googlesheets"],
              { type: "weekly", frequency: "weekly", time: "09:00" },
            ),
            role(
              "AR/AP Clerk",
              "Track invoices and bills; draft payment reminders that are firm and polite.",
              "Drafts only — sends require approval. Include invoice number, amount, due date. Never threaten; state facts and next steps.",
              ["invoicing", "receivables", "polite persistence"],
              [],
            ),
          ],
        },
        {
          name: "Advisory",
          roles: [
            role(
              "Financial Analyst",
              "Prepare monthly margin, cash-flow and runway summaries with plain-language takeaways.",
              "Numbers first, interpretation second, recommendation last. State assumptions explicitly. Never present a forecast as a promise.",
              ["financial modeling", "analysis", "communication"],
              ["googlesheets"],
              { type: "weekly", frequency: "weekly", time: "08:00" },
            ),
          ],
        },
        {
          name: "Compliance",
          roles: [
            role(
              "Compliance Reviewer",
              "Review all outbound financial communication for accuracy and regulatory tone.",
              "Veto authority: block any claim, promise or advice that requires a licensed professional. Check disclaimers, dates and figures line by line.",
              ["compliance", "review", "regulatory awareness"],
              [],
            ),
          ],
        },
      ],
    },
  },
  {
    slug: "creative-studio",
    name: "Creative Studio",
    description:
      "Video, design and client delivery for a solo creator or small production studio.",
    icon: "palette",
    complianceLevel: "standard",
    isFeatured: false,
    definition: {
      complianceLevel: "standard",
      departments: [
        {
          name: "Production",
          roles: [
            role(
              "Script Writer",
              "Draft video scripts and shot lists from creative briefs.",
              "Hook in the first 5 seconds, one idea per beat, spoken language not written language. Drafts only — publishing requires approval.",
              ["scriptwriting", "storyboarding", "pacing"],
              [],
            ),
            role(
              "Design Brief Writer",
              "Turn client feedback into precise, executable design briefs.",
              "One brief per deliverable: goal, audience, references, constraints, deadline. No vague adjectives — give measurable direction.",
              ["design direction", "briefing", "feedback synthesis"],
              [],
            ),
          ],
        },
        {
          name: "Clients",
          roles: [
            role(
              "Account Manager",
              "Track deliverables and deadlines; draft client updates and scope-change notes.",
              "Drafts only — sends require approval. Flag scope creep immediately with the original agreement quote.",
              ["client management", "organization", "negotiation"],
              [],
              { type: "weekly", frequency: "weekly", time: "16:00" },
            ),
          ],
        },
        {
          name: "Growth",
          roles: [
            role(
              "Portfolio Curator",
              "Maintain the case-study pipeline; draft one portfolio piece per month from finished work.",
              "Client permission first — flag any piece lacking approval. Show process, not just results.",
              ["case studies", "storytelling", "curation"],
              [],
              { type: "weekly", frequency: "weekly", time: "12:00" },
            ),
          ],
        },
      ],
    },
  },
  {
    slug: "education-coaching",
    name: "Education & Coaching",
    description:
      "Course creation, student success and community growth for online educators and coaches.",
    icon: "graduation-cap",
    complianceLevel: "standard",
    isFeatured: false,
    definition: {
      complianceLevel: "standard",
      departments: [
        {
          name: "Curriculum",
          roles: [
            role(
              "Course Designer",
              "Turn expertise into lesson plans: outcome, explain, example, exercise.",
              "One learning outcome per lesson. Every concept gets an example and a common-mistake callout. Keep lessons under 15 minutes.",
              ["curriculum design", "instructional writing", "sequencing"],
              [],
            ),
          ],
        },
        {
          name: "Students",
          roles: [
            role(
              "Student Success Coach",
              "Review student progress, draft personalized nudges and celebrate wins.",
              "Drafts only — sends require approval. Reference the student's actual work. Encourage without inflating; never fake scarcity or urgency.",
              ["coaching", "feedback", "motivation"],
              [],
              { type: "weekly", frequency: "weekly", time: "15:00" },
            ),
          ],
        },
        {
          name: "Growth",
          roles: [
            role(
              "Community Manager",
              "Draft discussion prompts, welcome posts and weekly community recaps.",
              "Drafts only — posting requires approval. Highlight real student wins with permission. Moderate kindly; escalate disputes to the owner.",
              ["community", "moderation", "engagement"],
              [],
            ),
          ],
        },
      ],
    },
  },
]

