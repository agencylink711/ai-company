import { config } from "dotenv";
config({ path: ".env.local" });

import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { and, asc, eq, isNull, or, sql } from "drizzle-orm";
import { Composio } from "@composio/core";
import { orgs, toolConnections, users } from "../src/db/schema";

const SUPERUSER_EMAIL = "agencylink711@gmail.com";

const drizzleDb = drizzle(postgres(process.env.DATABASE_URL!, { max: 1, prepare: false }));
const composio = new Composio();

/** Fixed executeTool identity resolution (mirrors src/lib/composio.ts). */
function resolveKeyFixed(orgId: string | null, rawUserId: string) {
  return orgId ? `org:${orgId}` : rawUserId;
}

async function main() {
  const [user] = await drizzleDb
    .select()
    .from(users)
    .where(eq(users.email, SUPERUSER_EMAIL));
  if (!user) throw new Error("superuser row not found");

  const orgRows = await drizzleDb
    .select()
    .from(orgs)
    .where(eq(orgs.userId, user.id))
    .orderBy(asc(orgs.createdAt));

  // ---- 1. Real execution chain per org (current DB state: legacy only) ----
  console.log("== 1. executeTool chain per org (legacy fallback) ==");
  for (const o of orgRows) {
    // exact-org + legacy query, same as fixed executeTool
    const [row] = await drizzleDb
      .select({ orgId: toolConnections.orgId })
      .from(toolConnections)
      .where(
        and(
          eq(toolConnections.userId, user.id),
          eq(toolConnections.toolSlug, "telegram"),
          eq(toolConnections.status, "active"),
          or(eq(toolConnections.orgId, o.id), isNull(toolConnections.orgId)),
        ),
      )
      .orderBy(sql`${toolConnections.orgId} nulls last`)
      .limit(1);
    const key = resolveKeyFixed(row?.orgId ?? null, user.id);
    const session = await composio.create(key, { manageConnections: false });
    const res = (await session.execute("TELEGRAM_GET_ME", {})) as {
      data?: { ok?: boolean; result?: { username?: string } };
      error?: string;
    };
    const ok = res.data?.ok === true;
    console.log(
      `${o.slug.padEnd(12)} key=${key.padEnd(45)} TELEGRAM_GET_ME → ${
        ok
          ? `OK (@${res.data?.result?.username})`
          : `FAILED: ${JSON.stringify(res).slice(0, 120)}`
      }`,
    );
  }

  // ---- 2. Org Composio identities valid (what new connects use) ----
  console.log("\n== 2. org:{id} Composio identity sessions ==");
  for (const o of orgRows) {
    try {
      const session = await composio.create(`org:${o.id}`, { manageConnections: false });
      const t = await session.toolkits({ toolkits: ["telegram"] });
      const conn = t.items.find((x) => x.slug === "telegram")?.connection as
        | { isActive?: boolean }
        | null
        | undefined;
      console.log(
        `${o.slug.padEnd(12)} org:${o.id.slice(0, 8)} session OK, telegram connected=${
          conn?.isActive ? "yes" : "no (expected — re-connect needed inside org)"
        }`,
      );
    } catch (e) {
      console.log(`${o.slug.padEnd(12)} org:${o.id.slice(0, 8)} FAILED: ${(e as Error).message}`);
    }
  }

  // ---- 3. Cross-org leak test: insert a temp org-scoped row for runkilo ----
  console.log("\n== 3. cross-org resolution (temp row, cleaned up) ==");
  const runkilo = orgRows.find((o) => o.slug === "runkilo")!;
  const kugelpuls = orgRows.find((o) => o.slug === "kugelpuls")!;
  await drizzleDb.insert(toolConnections).values({
    userId: user.id,
    orgId: runkilo.id,
    toolSlug: "telegram",
    composioConnectedAccountId: "diag-temp-account",
    status: "active",
  });
  try {
    for (const o of [runkilo, kugelpuls]) {
      // FIXED logic: exact-org OR legacy only → kugelpuls must NOT see runkilo's row
      const [row] = await drizzleDb
        .select({ orgId: toolConnections.orgId })
        .from(toolConnections)
        .where(
          and(
            eq(toolConnections.userId, user.id),
            eq(toolConnections.toolSlug, "telegram"),
            eq(toolConnections.status, "active"),
            or(eq(toolConnections.orgId, o.id), isNull(toolConnections.orgId)),
          ),
        )
        .orderBy(sql`${toolConnections.orgId} nulls last`)
        .limit(1);
      console.log(
        `${o.slug.padEnd(12)} resolves → ${resolveKeyFixed(row?.orgId ?? null, user.id)}`,
      );
      // OLD (buggy) logic for contrast: any active row, org-first
      const [oldRow] = await drizzleDb
        .select({ orgId: toolConnections.orgId })
        .from(toolConnections)
        .where(
          and(
            eq(toolConnections.userId, user.id),
            eq(toolConnections.toolSlug, "telegram"),
            eq(toolConnections.status, "active"),
          ),
        )
        .orderBy(sql`${toolConnections.orgId} nulls last`)
        .limit(1);
      if (o.slug === "kugelpuls" && oldRow?.orgId === runkilo.id) {
        console.log(
          `             (OLD logic would have used org:${oldRow.orgId.slice(0, 8)} = runkilo's identity — the leak)`,
        );
      }
    }
  } finally {
    await drizzleDb
      .delete(toolConnections)
      .where(
        and(
          eq(toolConnections.userId, user.id),
          eq(toolConnections.orgId, runkilo.id),
          eq(toolConnections.toolSlug, "telegram"),
        ),
      );
    console.log("temp row deleted ✓");
  }
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
