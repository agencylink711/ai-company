import { locales, type Locale } from "../i18n/routing";

/**
 * Pure `Accept-Language` parser for first-visit locale detection.
 *
 * Takes the raw header split on commas (one entry per language range). Skips
 * unsupported tags, honours `q` weights, and returns the best supported base
 * language or the caller's fallback. No geo hint: browser preference wins,
 * English is the fallback when nothing in the header is supported.
 */
export function resolveLocale(
  headerValues: string[] | undefined,
  fallback: Locale,
): Locale {
  if (!headerValues?.length) return fallback;

  const supported = new Set<string>(locales);
  let best: Locale | null = null;
  let bestWeight = 0;

  for (const entry of headerValues) {
    for (const part of entry.split(",")) {
      const segments = part.trim().split(";");
      const base = segments[0]?.trim().toLowerCase().split("-")[0];
      if (!base || !supported.has(base)) continue;

      let weight = 1;
      for (const parameter of segments.slice(1)) {
        const match = parameter.trim().match(/^q\s*=\s*(0(?:\.\d+)?|1(?:\.0+)?)$/i);
        if (match) weight = Number(match[1]);
      }

      if (weight > bestWeight) {
        bestWeight = weight;
        best = base as Locale;
      }
    }
  }

  return best ?? fallback;
}
