import "server-only";
import crypto from "node:crypto";

export type SearchQueryRow = {
  query: string;
  clicks: number;
  impressions: number;
  ctr?: number | null;
  position?: number | null;
};

const GSC_SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";
const GSC_TOKEN_URL = "https://oauth2.googleapis.com/token";

function b64url(input: Buffer | string): string {
  return Buffer.from(input).toString("base64url");
}

export function gscConfigured(): boolean {
  return Boolean(
    process.env.GSC_SERVICE_ACCOUNT_EMAIL &&
      process.env.GSC_PRIVATE_KEY &&
      process.env.GSC_SITE_URL,
  );
}

export function bingConfigured(): boolean {
  return Boolean(process.env.BING_WEBMASTER_API_KEY && process.env.BING_SITE_URL);
}

async function gscAccessToken(): Promise<string | null> {
  const email = process.env.GSC_SERVICE_ACCOUNT_EMAIL;
  const rawKey = process.env.GSC_PRIVATE_KEY;
  if (!email || !rawKey) return null;
  const key = rawKey.replace(/\\n/g, "\n");
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64url(
    JSON.stringify({
      iss: email,
      scope: GSC_SCOPE,
      aud: GSC_TOKEN_URL,
      iat: now,
      exp: now + 3300,
    }),
  );
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(`${header}.${claim}`);
  const signature = b64url(signer.sign(key));
  const jwt = `${header}.${claim}.${signature}`;
  try {
    const res = await fetch(GSC_TOKEN_URL, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion: jwt,
      }),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { access_token?: string };
    return json.access_token ?? null;
  } catch {
    return null;
  }
}

export async function gscTopQueries(
  days = 28,
  limit = 10,
): Promise<{ totalClicks: number; totalImpressions: number; queries: SearchQueryRow[] } | null> {
  const siteUrl = process.env.GSC_SITE_URL;
  if (!gscConfigured() || !siteUrl) return null;
  try {
    const token = await gscAccessToken();
    if (!token) return null;
    const end = new Date();
    end.setDate(end.getDate() - 3); // GSC data lags ~3 days
    const start = new Date(end);
    start.setDate(start.getDate() - days);
    const fmt = (d: Date) => d.toISOString().slice(0, 10);
    const res = await fetch(
      `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`,
      {
        method: "POST",
        headers: {
          authorization: `Bearer ${token}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          startDate: fmt(start),
          endDate: fmt(end),
          dimensions: ["query"],
          rowLimit: limit,
          searchType: "web",
        }),
        cache: "no-store",
      },
    );
    if (!res.ok) return null;
    const json = (await res.json()) as {
      rows?: { keys?: string[]; clicks?: number; impressions?: number; ctr?: number; position?: number }[];
    };
    const queries: SearchQueryRow[] = (json.rows ?? []).map((r) => ({
      query: r.keys?.[0] ?? "(unknown)",
      clicks: r.clicks ?? 0,
      impressions: r.impressions ?? 0,
      ctr: r.ctr ?? null,
      position: r.position ?? null,
    }));
    return {
      totalClicks: queries.reduce((s, q) => s + q.clicks, 0),
      totalImpressions: queries.reduce((s, q) => s + q.impressions, 0),
      queries,
    };
  } catch {
    return null;
  }
}

export async function bingTopQueries(
  limit = 10,
): Promise<{ queries: SearchQueryRow[] } | null> {
  const apiKey = process.env.BING_WEBMASTER_API_KEY;
  const siteUrl = process.env.BING_SITE_URL;
  if (!bingConfigured() || !apiKey || !siteUrl) return null;
  try {
    const res = await fetch(
      `https://ssl.bing.com/webmaster/api.svc/json/GetQueryStats?apikey=${encodeURIComponent(apiKey)}&siteUrl=${encodeURIComponent(siteUrl)}`,
      { cache: "no-store" },
    );
    if (!res.ok) return null;
    const json = (await res.json()) as { d?: unknown };
    const rows = Array.isArray(json.d) ? json.d : [];
    const queries: SearchQueryRow[] = rows
      .map((r) => {
        const row = r as { Query?: string; Clicks?: number; Impressions?: number; Ctr?: number; AvgPosition?: number };
        return {
          query: row.Query ?? "(unknown)",
          clicks: Number(row.Clicks ?? 0),
          impressions: Number(row.Impressions ?? 0),
          ctr: row.Ctr ?? null,
          position: row.AvgPosition ?? null,
        };
      })
      .filter((q) => q.impressions > 0 || q.clicks > 0)
      .slice(0, limit);
    return { queries };
  } catch {
    return null;
  }
}
