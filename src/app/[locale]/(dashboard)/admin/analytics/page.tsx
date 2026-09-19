import { notFound } from "next/navigation";
import { and, count, countDistinct, desc, gte, isNotNull, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { pageviews } from "@/db/schema";
import { getOrCreateDashboardUser } from "@/lib/user-service";
import { bingTopQueries, bingConfigured, gscTopQueries, gscConfigured } from "@/lib/webmaster";

export const metadata = {
  title: "Analytics",
};

const DAYS = 30;

function daysAgo(n: number): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d;
}

export default async function AdminAnalyticsPage() {
  const user = await getOrCreateDashboardUser();
  if (!user.isSuperuser) notFound();

  const since = daysAgo(DAYS - 1);
  const since7 = daysAgo(6);
  const since14 = daysAgo(13);

  const [totals] = await db
    .select({ views: count(), uniques: countDistinct(pageviews.sessionId) })
    .from(pageviews)
    .where(gte(pageviews.createdAt, since));

  const [totals7] = await db
    .select({ views: count(), uniques: countDistinct(pageviews.sessionId) })
    .from(pageviews)
    .where(and(gte(pageviews.createdAt, since7), sql`${pageviews.createdAt} < ${since14}`));

  const daily = await db
    .select({
      day: sql<string>`to_char(date_trunc('day', ${pageviews.createdAt}), 'YYYY-MM-DD')`,
      views: count(),
    })
    .from(pageviews)
    .where(gte(pageviews.createdAt, since))
    .groupBy(sql`1`)
    .orderBy(sql`1`);

  const dayMap = new Map(daily.map((d) => [d.day, Number(d.views)]));
  const series: { day: string; views: number }[] = [];
  for (let i = DAYS - 1; i >= 0; i--) {
    const d = daysAgo(i);
    const key = d.toISOString().slice(0, 10);
    series.push({ day: key, views: dayMap.get(key) ?? 0 });
  }
  const maxViews = Math.max(1, ...series.map((s) => s.views));

  const topPages = await db
    .select({ path: pageviews.path, views: count(), uniques: countDistinct(pageviews.sessionId) })
    .from(pageviews)
    .where(gte(pageviews.createdAt, since))
    .groupBy(pageviews.path)
    .orderBy(desc(count()))
    .limit(10);

  const referrers = await db
    .select({ referrer: pageviews.referrer, views: count() })
    .from(pageviews)
    .where(and(gte(pageviews.createdAt, since), isNotNull(pageviews.referrer), ne(pageviews.referrer, "")))
    .groupBy(pageviews.referrer)
    .orderBy(desc(count()))
    .limit(10);

  const locales = await db
    .select({ locale: pageviews.locale, views: count() })
    .from(pageviews)
    .where(gte(pageviews.createdAt, since))
    .groupBy(pageviews.locale)
    .orderBy(desc(count()));

  const devices = await db
    .select({ device: pageviews.device, views: count() })
    .from(pageviews)
    .where(gte(pageviews.createdAt, since))
    .groupBy(pageviews.device)
    .orderBy(desc(count()));

  const [gsc, bing] = await Promise.all([
    gscConfigured() ? gscTopQueries() : Promise.resolve(null),
    bingConfigured() ? bingTopQueries() : Promise.resolve(null),
  ]);

  const gscReady = gscConfigured();
  const bingReady = bingConfigured();

  return (
    <main className="flex-1 p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Analytics</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            First-party traffic for runkilo.com — last {DAYS} days.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card label="Pageviews" value={totals?.views ?? 0} sub={`last ${DAYS} days`} />
        <Card label="Unique visitors" value={totals?.uniques ?? 0} sub={`last ${DAYS} days`} />
        <Card label="Pageviews" value={totals7?.views ?? 0} sub="7-14 days ago" />
        <Card label="Unique visitors" value={totals7?.uniques ?? 0} sub="7-14 days ago" />
      </div>

      <section className="mt-8 rounded-lg border p-6">
        <h2 className="text-sm font-medium">Pageviews per day</h2>
        <div className="mt-4 flex h-32 items-end gap-1">
          {series.map((s) => (
            <div
              key={s.day}
              title={`${s.day}: ${s.views}`}
              className="flex-1 rounded-t bg-primary/20"
              style={{ height: `${Math.max(2, (s.views / maxViews) * 100)}%` }}
            />
          ))}
        </div>
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border p-6">
          <h2 className="text-sm font-medium">Top pages</h2>
          <table className="mt-3 w-full text-sm">
            <thead className="text-muted-foreground text-left text-xs">
              <tr>
                <th className="pb-2">Path</th>
                <th className="pb-2 text-right">Views</th>
                <th className="pb-2 text-right">Uniques</th>
              </tr>
            </thead>
            <tbody>
              {topPages.map((r) => (
                <tr key={r.path} className="border-t">
                  <td className="max-w-[280px] truncate py-2">{r.path}</td>
                  <td className="py-2 text-right">{Number(r.views)}</td>
                  <td className="py-2 text-right">{Number(r.uniques)}</td>
                </tr>
              ))}
              {topPages.length === 0 && (
                <tr>
                  <td colSpan={3} className="text-muted-foreground py-4">
                    No traffic recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>

        <section className="rounded-lg border p-6">
          <h2 className="text-sm font-medium">Referrers</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {referrers.map((r) => (
              <li key={r.referrer ?? "none"} className="flex justify-between gap-4">
                <span className="max-w-[260px] truncate">{r.referrer}</span>
                <span className="text-muted-foreground">{Number(r.views)}</span>
              </li>
            ))}
            {referrers.length === 0 && (
              <li className="text-muted-foreground py-2">No external referrers yet.</li>
            )}
          </ul>
        </section>

        <section className="rounded-lg border p-6">
          <h2 className="text-sm font-medium">Locales</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {locales.map((r) => (
              <li key={r.locale ?? "none"} className="flex justify-between gap-4">
                <span>{r.locale ?? "(unknown)"}</span>
                <span className="text-muted-foreground">{Number(r.views)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-lg border p-6">
          <h2 className="text-sm font-medium">Devices</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {devices.map((r) => (
              <li key={r.device ?? "none"} className="flex justify-between gap-4">
                <span className="capitalize">{r.device ?? "(unknown)"}</span>
                <span className="text-muted-foreground">{Number(r.views)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border p-6">
          <h2 className="text-sm font-medium">Google Search Console</h2>
          {gscReady ? (
            gsc ? (
              <>
                <p className="text-muted-foreground mt-2 text-xs">
                  Top queries, last 28 days — {gsc.totalClicks} clicks / {gsc.totalImpressions} impressions
                </p>
                <ul className="mt-3 space-y-2 text-sm">
                  {gsc.queries.map((q) => (
                    <li key={q.query} className="flex justify-between gap-4">
                      <span className="max-w-[260px] truncate">{q.query}</span>
                      <span className="text-muted-foreground">
                        {q.clicks} clicks · {q.impressions} impr
                      </span>
                    </li>
                  ))}
                  {gsc.queries.length === 0 && (
                    <li className="text-muted-foreground py-2">No query data returned yet.</li>
                  )}
                </ul>
              </>
            ) : (
              <p className="text-muted-foreground mt-2 text-sm">
                Configured, but the API call failed — check the service-account key and GSC access.
              </p>
            )
          ) : (
            <p className="text-muted-foreground mt-2 text-sm">
              Not configured. Set <code>GSC_SERVICE_ACCOUNT_EMAIL</code>, <code>GSC_PRIVATE_KEY</code>,{" "}
              <code>GSC_SITE_URL</code> in Vercel (see docs/webmaster-analytics.md).
            </p>
          )}
        </section>

        <section className="rounded-lg border p-6">
          <h2 className="text-sm font-medium">Bing Webmaster</h2>
          {bingReady ? (
            bing ? (
              <ul className="mt-3 space-y-2 text-sm">
                {bing.queries.map((q) => (
                  <li key={q.query} className="flex justify-between gap-4">
                    <span className="max-w-[260px] truncate">{q.query}</span>
                    <span className="text-muted-foreground">
                      {q.clicks} clicks · {q.impressions} impr
                    </span>
                  </li>
                ))}
                {bing.queries.length === 0 && (
                  <li className="text-muted-foreground py-2">No query data returned yet.</li>
                )}
              </ul>
            ) : (
              <p className="text-muted-foreground mt-2 text-sm">
                Configured, but the API call failed — check the API key and site URL.
              </p>
            )
          ) : (
            <p className="text-muted-foreground mt-2 text-sm">
              Not configured. Set <code>BING_WEBMASTER_API_KEY</code> and <code>BING_SITE_URL</code> in
              Vercel (see docs/webmaster-analytics.md).
            </p>
          )}
        </section>
      </div>
    </main>
  );
}

function Card({ label, value, sub }: { label: string; value: number; sub: string }) {
  return (
    <div className="rounded-lg border p-5">
      <p className="text-muted-foreground text-xs font-medium uppercase tracking-wide">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{Number(value)}</p>
      <p className="text-muted-foreground mt-1 text-xs">{sub}</p>
    </div>
  );
}
