import { config } from "dotenv";
config({ path: ".env.local" });

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { orgTemplates } from "@/db/schema";
import { SEED_TEMPLATES } from "@/lib/seed-templates";

const db = drizzle(neon(process.env.DATABASE_URL!));

async function seed() {
  for (const t of SEED_TEMPLATES) {
    await db
      .insert(orgTemplates)
      .values({
        slug: t.slug,
        name: t.name,
        description: t.description,
        icon: t.icon,
        complianceLevel: t.complianceLevel,
        definition: t.definition,
        isFeatured: t.isFeatured,
      })
      .onConflictDoUpdate({
        target: orgTemplates.slug,
        set: {
          name: t.name,
          description: t.description,
          icon: t.icon,
          complianceLevel: t.complianceLevel,
          definition: t.definition,
          isFeatured: t.isFeatured,
        },
      });
    console.log(`seeded: ${t.slug}`);
  }
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
