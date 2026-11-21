import "server-only";

import { createGoogleGenerativeAI } from "@ai-sdk/google";

/**
 * Single place for model selection. Swapping the model for the whole app is a
 * one-line change here.
 */
// gemini-3.6-flash stalled for minutes on simple calls in Nov 2026, leaving
// scheduled runs stuck in `running`. 3.1-flash-lite answered the same prompt
// in ~3.6s and is stable on the free tier.
export const GEMINI_MODEL = "gemini-3.1-flash-lite";

const RETRYABLE_STATUS = new Set([408, 429, 500, 502, 503, 504]);
const MAX_ATTEMPTS = 4; // 1 initial try + 3 backoff retries
const BASE_DELAY_MS = 1500;
const MAX_DELAY_MS = 20_000;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Transport-level retry with exponential backoff + jitter. Google's flash tier
 * periodically returns 429/503 "high demand" spikes that last seconds; the AI
 * SDK's built-in retries (3 fast attempts) give up far too early, so we absorb
 * the spike here before an error ever reaches the UI. Honors `retry-after`.
 */
async function retryingFetch(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  let attempt = 0;
  for (;;) {
    const response = await fetch(input, init);
    if (!RETRYABLE_STATUS.has(response.status) || attempt >= MAX_ATTEMPTS - 1) {
      return response;
    }
    const retryAfter = Number(response.headers.get("retry-after"));
    const delay =
      Number.isFinite(retryAfter) && retryAfter > 0
        ? retryAfter * 1000
        : Math.min(BASE_DELAY_MS * 2 ** attempt + Math.random() * 500, MAX_DELAY_MS);
    attempt += 1;
    await sleep(delay);
  }
}

export const google = createGoogleGenerativeAI({ fetch: retryingFetch });
