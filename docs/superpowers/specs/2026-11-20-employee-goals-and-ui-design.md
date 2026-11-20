# Employee goals and editor UI — design

## Intent

RunKilo's organisation is only meaningful if its company, departments and employees have written, editable goals. The org currently shows job descriptions with no goals, no company-level page, and no way to edit most fields from the agent card. This design adds a three-level goal hierarchy and a roomy editor, renames the product's user-facing "agents" to "employees", and adds a full-app light/dark theme.

## Approved decisions

- Three goal levels: Company → Department → Employee.
- Each level has a long-term statement (free text + small standing-objectives list) and short-term goals (text + due date + done state).
- Clicking an employee card opens a wide side panel (~65% desktop, full-screen sheet on mobile).
- Panel has a Wide/Full screen toggle and click-to-edit on every field: role, skills picker, tools picker, schedule, objective, instructions, output format, status, avatar as existing.
- Run and Chat stay on the card; they are not in the editor panel.
- Department section header opens the same editor for department goals.
- Company goals live on a dedicated top-level Company page in the org navigation.
- Whole app supports light and dark mode, remembered per user; desktop-first with a usable mobile sheet.
- Every user-facing "Agent" becomes "Employee". Internal code identifiers and URL paths stay as-is to avoid a risky migration (this is a deliberate builder call, not a user decision).
- Goal drafts in `company/org-design/goals-draft.md` are the seed content; founder can edit them later.

## Non-goals

- No change to how scheduled runs, Composio connections or approvals work.
- No data migration from old Neon beyond what already happened.
- No public-facing marketing copy changes outside the app UI.

## Constraints

- Next.js App Router, Drizzle + Prisma Postgres, Clerk, next-intl (en/fr/es/de), shadcn/radix, Tailwind.
- Must keep `npx tsc --noEmit` and `npm run lint` at least as clean as before.
- OCR pre-commit receipt required for every commit.
- All-free stack stays.

## Builder-check decisions

- Seed goals only into `/runkilo`. Other orgs get empty editable goal fields.
- The `departments` table is authoritative; seed ensures the 9 department rows exist. `agentConfigs.department` stays a label.
- Company goals are per-org (stored on `orgs`); the Company page shows the current org.
- `dueDate` is a nullable date. "On trigger" goals keep that phrase in the text and get a null date.
- Goal text is plain free text, one value per field, shown identically in all four UI locales.
- Theme uses next-themes with `attribute="class"`, default `system`, persisted in localStorage per device.
- Rename target is "Employee" (not "AI Employee") across app UI, notifications and emails. Internal identifiers and URL paths stay unchanged.

## Implementation outline

1. Schema: add `longTermGoal`, `standingObjectives` to `orgs`, `departments`, `agentConfigs`; add `shortTermGoals` table scoped to company/department/employee.
2. Server actions: read/update goals at each level, plus short-term goal CRUD with org ownership checks.
3. Seed goals from `goals-draft.md` via a one-off script.
4. UI: reusable GoalPanel wide/full-screen editor; employee card click and department header click open it; new org Company page and nav entry.
5. Terminology: replace user-facing Agent strings with Employee in all four locales and hardcoded components.
6. Theme: class-based dark mode across landing + dashboard with a persisted toggle.
7. Verify: typecheck, lint, build, browser smoke on prod after deploy, commit.
