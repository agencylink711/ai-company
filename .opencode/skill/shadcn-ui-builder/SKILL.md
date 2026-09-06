---
name: shadcn-ui-builder
description: ACR build-time skill for composing UI with shadcn/ui, Tailwind, and Lucide icons. Use when building or restyling any component, page, or layout.
---

# Shadcn UI Builder (ACR)

- Stack: Tailwind CSS + shadcn/ui + Lucide React. **No custom CSS files** — everything via Tailwind utility classes and shadcn theme tokens.
- Add components with `npx shadcn@latest add <component>`; never hand-roll what shadcn provides (dialog, sheet, dropdown, form, card, badge, progress...).
- Compose, don't wrap: build ACR surfaces (Dashboard, My Agents grid, Create Agent, Run timeline, Approval inbox, Integrations) by composing shadcn primitives.
- Forms use `react-hook-form` + `zod` resolvers via the shadcn `Form` component.
- Markdown output renders with `react-markdown` + `remark-gfm`.
- Avatars: DiceBear HTTP avatars on agent cards.
- Respect the UX spec in plan.md §2 (3-step onboarding, card grid with Run/Chat actions, usage meters).
