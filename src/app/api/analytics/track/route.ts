import { db } from "@/db";
import { pageviews } from "@/db/schema";

const BOT_RE =
  /(bot|crawl|spider|slurp|curl|wget|headless|lighthouse|pagespeed|preview|uptime|monitor|pingdom|pingbot|semrush|ahrefs|mj12|dotbot|petalbot|dataforseo|python-requests|go-http)/i;

function deviceClass(ua: string): string {
  if (/iPad|Tablet/i.test(ua)) return "tablet";
  if (/Mobi|Android.*Mobile|iPhone/i.test(ua)) return "mobile";
  return "desktop";
}

function sessionCookie(req: Request): string | null {
  const cookie = req.headers.get("cookie") ?? "";
  const m = cookie.match(/(?:^|;\s*)acr_aid=([\w-]+)/);
  return m ? m[1] : null;
}

export async function POST(req: Request) {
  try {
    const ua = req.headers.get("user-agent") ?? "";
    if (!ua || BOT_RE.test(ua)) {
      return new Response(null, { status: 204 });
    }

    const body = (await req.json().catch(() => null)) as {
      path?: string;
      locale?: string;
      referrer?: string;
    } | null;
    const path = body?.path?.slice(0, 500);
    if (!path || !path.startsWith("/") || path.startsWith("/api/")) {
      return new Response(null, { status: 204 });
    }

    let sessionId = sessionCookie(req);
    const headers = new Headers({ "cache-control": "no-store" });
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      headers.append(
        "set-cookie",
        `acr_aid=${sessionId}; Path=/; Max-Age=15552000; SameSite=Lax; Secure`,
      );
    }

    let referrer: string | null = body?.referrer ?? req.headers.get("referer") ?? null;
    if (referrer) {
      try {
        const r = new URL(referrer);
        referrer = r.hostname;
      } catch {
        referrer = null;
      }
    }
    if (referrer && referrer.endsWith(".runkilo.com")) referrer = null;

    await db.insert(pageviews).values({
      path,
      locale: body?.locale?.slice(0, 5) ?? null,
      referrer,
      sessionId,
      device: deviceClass(ua),
    });

    return new Response(null, { status: 204, headers });
  } catch {
    return new Response(null, { status: 204 });
  }
}
