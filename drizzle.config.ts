import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    // DDL needs a session-level connection; the app uses the pooled URL.
    url: (process.env.DIRECT_URL ?? process.env.DATABASE_URL)!,
  },
});
