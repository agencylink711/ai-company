---
name: gemini-integration
description: ACR build-time skill for @ai-sdk/google specifics — Gemini model selection, JSON-mode reliability, and cost tuning. Use when generating agent configs or tuning Gemini usage.
---

# Gemini Integration (ACR)

- Use `@ai-sdk/google` (`google('models/gemini-...')`) only through the AI SDK — no direct REST calls.
- **Model selection**: fast/cheap flash-tier models for onboarding interview + agent config generation (high volume); reserve pro-tier for complex org-chart synthesis.
- `generateObject` benefits from temperature 0.2–0.4 for deterministic JSON; put strict field descriptions in the Zod schema — Gemini follows schema descriptions closely.
- Cost tuning: cap `maxOutputTokens` per call; the onboarding interview should stay under a few cents per user.
- If Gemini output is flaky, fall back to OpenAI via the same AI SDK call — provider swap is one line by design.
- API key lives in `GOOGLE_GENERATIVE_AI_API_KEY`, validated by the env module.
