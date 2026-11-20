import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { env } from "@/lib/env";

// Prisma Postgres pooled connection (PgBouncer transaction mode):
// - prepare: false — named prepared statements are not shared across pool slots.
// - max: 1 — serverless functions each hold one slot; the free pool allows 10.
const client = postgres(env.DATABASE_URL, { max: 1, prepare: false, connect_timeout: 15 });

export const db = drizzle(client, { schema: {} });
