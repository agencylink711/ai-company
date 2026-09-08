# Master Build Plan: Groovy AI Agent Platform

## 1. Project Overview

THE AI COMPANY
For my new company, my lottery analysis and simulation for customers company for which the is already code graph of the front end and the back end so one gets to see exactly how or what the product is about I want to establish a digital company.
This digital company is a company with AI employees. It is going to have a complete organizational structure. This organization will comprise of:
A board of directors
Managers
Different company departments: for example personnel department, marketing department, research department, sales department, normal workers, comprising of example, social media content produces, blog writing producers,

Below further:

Designing an organizational structure for an AI company focused on **lottery analysis and number generation** requires a highly specialized approach.

_Crucial Disclaimer:_ Mathematically, true lotteries are independent, random events. An AI cannot "predict" winning numbers with certainty. Therefore, to be a **legitimate, sustainable, and legal business**, the company must position itself around **statistical probability, historical data analysis, syndicate management, and entertainment**, rather than making fraudulent "guaranteed win" claims.

Because of the regulatory scrutiny surrounding gambling-adjacent industries, **Compliance and Ethics must be elevated to the highest levels of the organization.**

Here is a recommended organizational structure for this AI company:

---

### **1. Executive Leadership (C-Suite)**

- **Chief Executive Officer (CEO):** Sets the overall vision, manages investor relations, and ensures the company maintains a legitimate, ethical brand identity.
- **Chief Technology Officer (CTO):** Oversees all AI, data science, and software engineering efforts. Ensures the tech stack is scalable and secure.
- **Chief Compliance & Legal Officer (CCO):** _(Elevated to C-Level due to industry risk)_. Responsible for navigating global gambling/lottery regulations, ensuring marketing claims are legally sound, and protecting the company from fraud accusations.
- **Chief Product Officer (CPO):** Bridges the gap between complex AI data and the end-user, ensuring the product is intuitive, engaging, and clearly communicates its limitations.
- **Chief Marketing Officer (CMO):** Drives user acquisition while strictly adhering to responsible marketing guidelines (no "get rich quick" messaging).

---

### **2. AI & Data Science Division (Reports to CTO)**

This is the core engine of the company. The focus here is on rigorous mathematics, not magic.

- **Head of Data Science / Chief Data Scientist:** Leads the research and development of predictive models.
- **Quantitative Analysts (Quants):** Experts in probability theory, statistics, and game theory. They validate that the AI models are mathematically sound and do not overfit historical data.
- **Machine Learning Engineers:** Build and train the models (e.g., Monte Carlo simulations, time-series analysis, anomaly detection for biased physical lottery machines).
- **Data Engineers:** Build and maintain the pipelines that ingest, clean, and store massive datasets of historical lottery results, jackpot sizes, and draw frequencies from global sources.

---

### **3. Software Engineering & Infrastructure (Reports to CTO)**

- **VP of Engineering:** Manages the development lifecycle and technical roadmap.
- **Backend Developers:** Build secure APIs, handle user authentication, and manage the logic for number generation and syndicate pooling.
- **Frontend/Mobile Developers:** Create the user-facing dashboards, data visualizations, and mobile applications.
- **DevSecOps & Cloud Architects:** Ensure high availability and, most importantly, **ironclad security**. Protecting user data and preventing any possibility of the platform being hacked or manipulated is paramount.

---

### **4. Compliance, Legal & Ethics Division (Reports to CCO)**

_This department is the company's shield. It must have the authority to veto product features or marketing campaigns._

- **Regulatory Affairs Manager:** Monitors and ensures compliance with local, national, and international gambling and lottery laws (which vary wildly by jurisdiction).
- **AI Ethics & Transparency Officer:** Audits AI models to ensure they are not generating biased outputs. Ensures the "Black Box" problem is solved by making the AI's probability reasoning explainable to the user.
- **Responsible Gaming Advocate:** Implements age verification, spending limits, and integrates resources for gambling addiction. Ensures the platform is marketed strictly as an analytical/entertainment tool.
- **Legal Counsel:** Handles intellectual property (patenting unique analytical methods, not the numbers themselves), terms of service, and liability waivers.

---

### **5. Product & User Experience (Reports to CPO)**

- **Product Managers:** Define features such as "Syndicate Manager" (pooling money with friends), "Hot/Cold Number Dashboards," or "Budget Tracking."
- **UX/UI Designers:** Translate complex statistical data into beautiful, easy-to-understand visualizations (e.g., heat maps of number frequencies).
- **Technical Writers / Content Strategists:** Write clear, plain-English explanations of how the AI works, explicitly stating that past performance does not guarantee future results.

---

### **6. Marketing & Business Development (Reports to CMO)**

- **Growth Marketing Manager:** Focuses on SEO, content marketing (e.g., blogs on the mathematics of probability), and ethical user acquisition.
- **B2B Partnerships Manager:** Explores legitimate B2B revenue streams, such as licensing the analytics engine to lottery syndicate platforms, financial literacy apps, or media companies covering major jackpots.
- **Community Manager:** Manages user forums, handles customer expectations, and fosters a community focused on the _fun_ and _math_ of the game, rather than gambling addiction.

---

### **7. Operations & Finance (Reports to COO/CFO)**

- **Customer Success & Support:** Handles user inquiries. _Crucially, this team must be trained to handle frustrated users who did not win, reiterating the probabilistic nature of the service._
- **Financial Analysts:** Manage the high costs of cloud computing (AI inference is expensive) and subscription revenues.
- **HR & Talent Acquisition:** Recruits highly specialized talent (Quants, AI Ethicists) in a competitive market.

---

### **Critical Success Factors & Red Flags to Avoid**

1.  **The "Guarantee" Trap:** The moment the company claims it can "generate winning numbers," it becomes a target for class-action lawsuits and regulatory shutdowns. All messaging must use terms like _"probability optimization," "statistical analysis,"_ and _"strategic number selection."_
2.  **Transparency:** The UI should show _why_ the AI suggested a set of numbers (e.g., "These numbers have a historically lower co-occurrence rate, optimizing for unique jackpot splits").
3.  **B2B over B2C:** While a B2C app is viable, the most lucrative and legally safe path is often B2B: providing the analytics API to existing, legally licensed lottery syndicate managers or financial education platforms.
4.  **Geo-Fencing:** The software engineering team must work closely with Compliance to geo-fence the application, blocking access from jurisdictions where even _analyzing_ lottery data for commercial gain is restricted.

This will be the organizational structure for this company that is the main company. We will be building AI agents on, but there should be a general company structural format that any new user can implement that is the user and state the company type and a drop-down of employees or companies structure type can be picked by a new user purchasing this SAAS product.

I also need options whether this product should run locally or on an external server.so we will have to look into these options as well in the plan mode before we go into executing the code.

A full-stack SaaS platform where users can create personalized AI agents using natural language, connect them to real-world tools (Gmail, Slack, GitHub, etc.), schedule recurring background tasks, and chat with them in real-time.

## 2. Tech Stack

- **Framework**: Next.js (App Router)
- **UI/Styling**: Tailwind CSS, Shadcn UI, Lucide React
- **Database**: Neon (Serverless PostgreSQL)
- **ORM**: Drizzle ORM
- **Authentication**: Clerk
- **AI / LLM**:
  - Google Gemini (`@google/generative-ai`) for initial Agent Config generation.
  - OpenAI Agents SDK (`openai`) for execution and real-time chat.
- **Tool Integration**: Composio (`composio-core`) for OAuth and MCP tool routing.
- **Browser Automation**: Browserbase (`@browserbase/sdk`) for live web scraping.
- **Background Jobs**: Inngest (`inngest`) for cron scheduling and background execution.
- **Utilities**: `zod`, `axios`, `date-fns-tz`, `react-markdown`, `remark-gfm`.

## 3. Database Schema (Drizzle)

### `users`

- `id` (serial, PK)
- `name` (varchar)
- `email` (varchar, unique)
- `agentCredits` (int, default 3)
- `usageCredits` (int, default 200)
- `createdAt` (timestamp)

### `tools`

- `id` (serial, PK)
- `slug` (varchar, unique)
- `name` (varchar)
- `description` (text)
- `icon` (varchar)
- `category` (varchar)
- `requireAuth` (boolean)

### `agentConfig`

- `id` (serial, PK)
- `userEmail` (varchar, references users.email)
- `agentId` (varchar, unique)
- `name` (varchar)
- `agentImage` (varchar)
- `description` (text)
- `instructions` (text)
- `objective` (text)
- `tools` (jsonb)
- `skills` (jsonb)
- `schedule` (jsonb) -> `{ time, type, frequency, timeZone }`
- `outputFormat` (text)
- `status` (varchar, default 'active')
- `composioSessionId` (varchar)
- `createdAt` (timestamp)

### `agentRun`

- `id` (serial, PK)
- `agentId` (varchar, references agentConfig.agentId)
- `userEmail` (varchar)
- `scheduleFor` (timestamp)
- `timeZone` (varchar)
- `status` (varchar) -> 'scheduled', 'queued', 'running', 'completed', 'failed'
- `output` (jsonb)
- `startedAt` (timestamp)
- `completedAt` (timestamp)
- `createdAt` (timestamp)

## 4. Core Workflows

1. **Agent Generation**: User inputs prompt -> Gemini AI evaluates -> Asks clarification questions (if needed) -> Generates structured JSON config -> Saves to `agentConfig`.
2. **Tool Connection**: User clicks "Connect" -> Backend calls Composio to generate OAuth URL -> User authorizes -> Composio session ID saved to `agentConfig`.
3. **Real-time Chat**: User sends message -> Backend uses OpenAI Agents SDK with Composio tools & Browserbase tools -> Streams/Returns Markdown response.
4. **Background Scheduling**: Inngest Cron runs every 5 mins -> Queries `agentRun` for upcoming tasks -> Queues execution -> Inngest waits for exact time -> Executes via OpenAI Agents SDK -> Calculates next run.

## 5. Implementation Phases

- **Phase 1**: Project Setup, Clerk Auth, Neon DB, Drizzle Schema.
- **Phase 2**: Dashboard Layout, Sidebar, Routing, User Context.
- **Phase 3**: Create Agent UI, Gemini Config Generation, Clarification Questionnaire.
- **Phase 4**: Agent Management (Edit Sheet, My Agents Grid, DiceBear Avatars).
- **Phase 5**: Composio Integration (Connect/Disconnect Tools, Session Management).
- **Phase 6**: Real-time Chat Drawer, OpenAI Agents SDK Execution, Markdown UI.
- **Phase 7**: Browserbase Custom Tool (Zod schema, live web research).
- **Phase 8**: Inngest Setup, Timezone handling, Cron Jobs, Background Execution.

## 6. Progress Log

### Done as of 2026-09-07

- **Phase 1 ✅** — Next.js App Router + Neon (Postgres) + Drizzle + Clerk Google login (forced redirect to `/dashboard`). Full schema live: `users`, `orgs`, `org_templates`, `agent_configs`, `agent_runs`, `tool_connections`, `tasks`, `approvals`, `credit_ledger` (seeded 4 org templates).
- **Phase 2 ✅ (extended)** — Sidebar shell + user context, plus a real ops-overview dashboard (org card, active agents, pending approvals, recent runs, latest tasks — `src/lib/dashboard-service.ts`).
- **Phase 3 ✅** — Onboarding interview: Gemini generates 4 tailored questions → tailored org chart → hire whole team (credits checked, superuser bypass).
- **Phase 4 ✅** — Agents grid, chat, runs, single-agent creation wizard with clarifying questions. Avatars: DiceBear `personas` (human-illustrated).
- **Phase 5 ✅ (mostly)** — Integrations catalog (15 connectors) with live Composio OAuth connect/disconnect via `@composio/core` **sessions API**; account IDs AES-256-GCM encrypted (`src/lib/crypto.ts`); graceful "finish/retry" state when OAuth isn't completed.

### Deviations from original plan

- LLM is **Gemini `gemini-3.6-flash`** everywhere (Vercel AI SDK, not OpenAI Agents SDK) — 2.5 is unavailable to new accounts.
- Identity is **Clerk userId → `users` row** (not `userEmail` columns); Composio sessions key off `users.id`.
- `COMPOSIO_API_KEY` + `ENCRYPTION_KEY` required in `.env.local`; superuser list in `src/lib/user-service.ts` (`SUPERUSER_EMAILS`).

### Remaining (next sessions)

1. **Agent tool execution** — agents actually call connected Composio tools; sends/publishes must create `approvals` rows and pause runs (`awaiting_approval`).
2. **Phase 7** — Browserbase web research tool.
3. **Phase 8** — Inngest cron/background scheduling for agent runs.
4. **Stripe billing** (credit packs/plans) — schema (`credit_ledger`) already in place.
5. **Production deploy** (Vercel + env vars).
