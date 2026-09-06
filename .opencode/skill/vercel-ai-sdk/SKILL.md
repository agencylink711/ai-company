---
name: vercel-ai-sdk
description: ACR build-time skill for the Vercel AI SDK — generateObject/streamText/streamObject, provider plugins, and Zod tool definitions. Use whenever LLM calls are written or modified.
---

# Vercel AI SDK (ACR)

- Single abstraction: the `ai` package. Provider plugins: `@ai-sdk/google` (Gemini), `@ai-sdk/openai` (OpenAI). **Never** use deprecated `@google/generative-ai`.
- **Agent config generation**: Gemini + `generateObject` with a Zod schema (name, objective, instructions, skills, tools, schedule).
- **Execution & chat**: OpenAI (default) + `streamText` with Composio/Browserbase tools; swapping providers is a one-line change — keep model selection in one config module (`src/lib/models.ts`).
- All structured output uses Zod schemas; define them in `src/lib/schemas/` and reuse for validation + TS types.
- Tool definitions follow AI SDK `tool({ description, parameters: z.object(...), execute })`; every tool call is logged to `agentRuns.steps`.
- Handle `onFinish` to persist outputs/deliverables; handle errors so failed runs write status `failed` with the error in `steps`.
