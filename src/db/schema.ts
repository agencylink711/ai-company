import { sql } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

export type OrgChart = {
  departments: { name: string; roles: string[] }[];
  reportingLines: { role: string; reportsTo: string | null }[];
};

export type OrgTemplateDefinition = {
  departments: { name: string; roles: { title: string; objective: string; instructions: string; skills: string[]; tools: string[]; schedule?: { type: string; frequency: string; time?: string } }[] }[];
  complianceLevel: "standard" | "elevated";
};

export type AgentSchedule = {
  type: "daily" | "weekly" | "custom";
  frequency: string;
  time?: string;
  dayOfWeek?: number;
  timeZone: string;
};

export type RunStep = {
  name: string;
  type: string;
  status: string;
  startedAt: string;
  completedAt?: string;
  error?: string;
};

export type RunOutput = {
  markdown?: string;
  structured?: unknown;
};

export type ApprovalPayload = Record<string, unknown>;

export type LedgerMetadata = {
  runId?: string;
  model?: string;
  inputTokens?: number;
  outputTokens?: number;
  [key: string]: unknown;
};

export const users = pgTable("users", {
  id: uuid().primaryKey().defaultRandom(),
  clerkId: varchar({ length: 255 }).notNull().unique(),
  email: varchar({ length: 255 }).notNull().unique(),
  name: varchar({ length: 255 }),
  phone: varchar({ length: 50 }),
  phoneConsentAt: timestamp(),
  company: varchar({ length: 255 }),
  plan: varchar({ length: 20 }).notNull().default("free"),
  isSuperuser: boolean().notNull().default(false),
  locale: varchar({ length: 5 }).notNull().default("en"),
  agentCredits: integer().notNull().default(3),
  usageCredits: integer().notNull().default(200),
  stripeCustomerId: varchar({ length: 255 }),
  createdAt: timestamp().notNull().defaultNow(),
});

/** Processed Stripe webhook event IDs — dedupe/idempotency for /api/webhooks/stripe. */
export const stripeEvents = pgTable("stripe_events", {
  id: varchar({ length: 255 }).primaryKey(),
  createdAt: timestamp().notNull().defaultNow(),
});

export const orgTemplates = pgTable("org_templates", {
  id: uuid().primaryKey().defaultRandom(),
  slug: varchar({ length: 100 }).notNull().unique(),
  name: varchar({ length: 255 }).notNull(),
  description: text(),
  icon: varchar({ length: 100 }),
  complianceLevel: varchar({ length: 20 }).notNull().default("standard"),
  definition: jsonb().$type<OrgTemplateDefinition>().notNull(),
  isFeatured: boolean().notNull().default(false),
  createdAt: timestamp().notNull().defaultNow(),
});

export const orgs = pgTable(
  "orgs",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: varchar({ length: 255 }).notNull(),
    type: varchar({ length: 100 }),
    slug: varchar({ length: 100 }).notNull(),
    orgTemplateId: uuid().references(() => orgTemplates.id),
    chart: jsonb().$type<OrgChart>(),
    longTermGoal: text(),
    standingObjectives: jsonb().$type<string[]>().notNull().default([]),
    createdAt: timestamp().notNull().defaultNow(),
  },
  (t) => [
    index("orgs_user_id_idx").on(t.userId),
    uniqueIndex("orgs_slug_uq").on(t.slug),
  ],
);

export const agentConfigs = pgTable(
  "agent_configs",
  {
    id: uuid().primaryKey().defaultRandom(),
    agentId: varchar({ length: 255 }).notNull().unique(),
    orgId: uuid()
      .notNull()
      .references(() => orgs.id, { onDelete: "cascade" }),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: varchar({ length: 255 }).notNull(),
    description: text(),
    agentImage: varchar({ length: 500 }),
    objective: text(),
    instructions: text(),
    tools: jsonb().$type<string[]>().notNull().default([]),
    skills: jsonb().$type<string[]>().notNull().default([]),
    schedule: jsonb().$type<AgentSchedule>(),
    outputFormat: text(),
    role: varchar({ length: 255 }),
    department: varchar({ length: 255 }),
    longTermGoal: text(),
    standingObjectives: jsonb().$type<string[]>().notNull().default([]),
    pinnedRank: integer(),
    parentAgentId: varchar({ length: 255 }).references(
      (): AnyPgColumn => agentConfigs.agentId,
      { onDelete: "cascade" },
    ),
    status: varchar({ length: 20 }).notNull().default("active"),
    createdAt: timestamp().notNull().defaultNow(),
    updatedAt: timestamp().notNull().defaultNow(),
  },
  (t) => [
    index("agent_configs_org_id_idx").on(t.orgId),
    index("agent_configs_user_id_idx").on(t.userId),
    index("agent_configs_agent_id_idx").on(t.agentId),
    index("agent_configs_parent_agent_id_idx").on(t.parentAgentId),
  ],
);

export const agentRuns = pgTable(
  "agent_runs",
  {
    id: uuid().primaryKey().defaultRandom(),
    agentId: varchar({ length: 255 })
      .notNull()
      .references(() => agentConfigs.agentId, { onDelete: "cascade" }),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    scheduleFor: timestamp().notNull(),
    timeZone: varchar({ length: 100 }),
    status: varchar({ length: 30 }).notNull().default("scheduled"),
    /** Set when this run was created to execute one short-term goal. */
    goalId: uuid().references((): AnyPgColumn => shortTermGoals.id, { onDelete: "set null" }),
    steps: jsonb().$type<RunStep[]>().notNull().default([]),
    output: jsonb().$type<RunOutput>(),
    startedAt: timestamp(),
    completedAt: timestamp(),
    createdAt: timestamp().notNull().defaultNow(),
  },
  (t) => [
    index("agent_runs_agent_id_idx").on(t.agentId),
    index("agent_runs_user_id_idx").on(t.userId),
    index("agent_runs_status_schedule_for_idx").on(t.status, t.scheduleFor),
  ],
);

export const toolConnections = pgTable(
  "tool_connections",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    /** Org this connection is scoped to. NULL = legacy row shared across all orgs. */
    orgId: uuid().references(() => orgs.id, { onDelete: "cascade" }),
    toolSlug: varchar({ length: 100 }).notNull(),
    composioConnectedAccountId: varchar({ length: 500 }),
    status: varchar({ length: 20 }).notNull().default("active"),
    createdAt: timestamp().notNull().defaultNow(),
  },
  (t) => [
    // Two partial unique indexes: org-scoped rows (orgId NOT NULL) and legacy
    // shared rows (orgId NULL) each dedupe per user+tool among active rows.
    uniqueIndex("tool_connections_org_tool_active_uq")
      .on(t.userId, t.orgId, t.toolSlug)
      .where(sql`${t.status} = 'active' AND ${t.orgId} IS NOT NULL`),
    uniqueIndex("tool_connections_user_tool_active_uq")
      .on(t.userId, t.toolSlug)
      .where(sql`${t.status} = 'active' AND ${t.orgId} IS NULL`),
    index("tool_connections_user_id_idx").on(t.userId),
    index("tool_connections_org_id_idx").on(t.orgId),
  ],
);

export const tasks = pgTable(
  "tasks",
  {
    id: uuid().primaryKey().defaultRandom(),
    orgId: uuid()
      .notNull()
      .references(() => orgs.id, { onDelete: "cascade" }),
    agentId: varchar({ length: 255 }).references(() => agentConfigs.agentId, {
      onDelete: "set null",
    }),
    runId: uuid().references(() => agentRuns.id, { onDelete: "set null" }),
    type: varchar({ length: 50 }).notNull(),
    title: varchar({ length: 500 }).notNull(),
    content: text(),
    status: varchar({ length: 30 }).notNull().default("pending"),
    createdAt: timestamp().notNull().defaultNow(),
  },
  (t) => [
    index("tasks_org_id_idx").on(t.orgId),
    index("tasks_status_idx").on(t.status),
  ],
);

export const approvals = pgTable(
  "approvals",
  {
    id: uuid().primaryKey().defaultRandom(),
    orgId: uuid()
      .notNull()
      .references(() => orgs.id, { onDelete: "cascade" }),
    taskId: uuid().references(() => tasks.id, { onDelete: "set null" }),
    runId: uuid().references(() => agentRuns.id, { onDelete: "cascade" }),
    agentId: varchar({ length: 255 })
      .notNull()
      .references(() => agentConfigs.agentId, { onDelete: "cascade" }),
    summary: text().notNull(),
    payload: jsonb().$type<ApprovalPayload>(),
    status: varchar({ length: 20 }).notNull().default("pending"),
    decidedAt: timestamp(),
    createdAt: timestamp().notNull().defaultNow(),
  },
  (t) => [index("approvals_org_status_idx").on(t.orgId, t.status)],
);

export const creditLedger = pgTable(
  "credit_ledger",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    delta: integer().notNull(),
    reason: varchar({ length: 50 }).notNull(),
    metadata: jsonb().$type<LedgerMetadata>(),
    createdAt: timestamp().notNull().defaultNow(),
  },
  (t) => [index("credit_ledger_user_created_at_idx").on(t.userId, t.createdAt)],
);

/**
 * Paid assistance purchases. One booking per Stripe event so a replayed
 * webhook cannot create a duplicate (task 7 notification flow).
 */
export const assistanceBookings = pgTable(
  "assistance_bookings",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    stripeEventId: varchar({ length: 255 }).notNull(),
    createdAt: timestamp().notNull().defaultNow(),
    status: varchar({ length: 30 }).notNull().default("pending"),
  },
  (t) => [
    uniqueIndex("assistance_bookings_stripe_event_id_uq").on(t.stripeEventId),
  ],
);

export const departments = pgTable(
  "departments",
  {
    id: uuid().primaryKey().defaultRandom(),
    orgId: uuid()
      .notNull()
      .references(() => orgs.id, { onDelete: "cascade" }),
    name: varchar({ length: 100 }).notNull(),
    longTermGoal: text(),
    standingObjectives: jsonb().$type<string[]>().notNull().default([]),
    pinnedRank: integer(),
    position: integer().notNull().default(0),
    createdAt: timestamp().notNull().defaultNow(),
  },
  (t) => [uniqueIndex("departments_org_name_uq").on(t.orgId, t.name)],
);

/**
 * Short-term goals at company, department or employee level.
 * Exactly one scope field is set: none = company, departmentId or employeeId.
 */
export const shortTermGoals = pgTable(
  "short_term_goals",
  {
    id: uuid().primaryKey().defaultRandom(),
    orgId: uuid()
      .notNull()
      .references(() => orgs.id, { onDelete: "cascade" }),
    departmentId: uuid().references(() => departments.id, { onDelete: "cascade" }),
    employeeId: uuid().references(() => agentConfigs.id, { onDelete: "cascade" }),
    text: varchar({ length: 500 }).notNull(),
    dueDate: date({ mode: "string" }),
    done: boolean().notNull().default(false),
    /** Only one active goal per employee; department/company goals stay inactive. */
    active: boolean().notNull().default(false),
    position: integer().notNull().default(0),
    createdAt: timestamp().notNull().defaultNow(),
  },
  (t) => [
    index("short_term_goals_org_id_idx").on(t.orgId),
    index("short_term_goals_department_id_idx").on(t.departmentId),
    index("short_term_goals_employee_id_idx").on(t.employeeId),
    uniqueIndex("short_term_goals_one_active_per_employee_uq")
      .on(t.employeeId)
      .where(sql`${t.active} = true AND ${t.employeeId} IS NOT NULL`),
  ],
);

export const pageviews = pgTable(
  "pageviews",
  {
    id: uuid().primaryKey().defaultRandom(),
    path: varchar({ length: 500 }).notNull(),
    locale: varchar({ length: 5 }),
    referrer: varchar({ length: 500 }),
    sessionId: varchar({ length: 64 }),
    device: varchar({ length: 20 }),
    createdAt: timestamp().notNull().defaultNow(),
  },
  (t) => [
    index("pageviews_created_idx").on(t.createdAt),
    index("pageviews_session_idx").on(t.sessionId),
  ],
);

export type Department = typeof departments.$inferSelect;

export type User = typeof users.$inferSelect;
export type Org = typeof orgs.$inferSelect;
export type OrgTemplate = typeof orgTemplates.$inferSelect;
export type AgentConfig = typeof agentConfigs.$inferSelect;
export type AgentRun = typeof agentRuns.$inferSelect;
export type ToolConnection = typeof toolConnections.$inferSelect;
export type Task = typeof tasks.$inferSelect;
export type Approval = typeof approvals.$inferSelect;
export type CreditLedgerEntry = typeof creditLedger.$inferSelect;
export type StripeEvent = typeof stripeEvents.$inferSelect;
export type AssistanceBooking = typeof assistanceBookings.$inferSelect;
