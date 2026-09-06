import "server-only";

import { db } from "@/db";
import { orgTemplates } from "@/db/schema";
import { SEED_TEMPLATES, type SeedTemplate } from "@/lib/seed-templates";

export async function getOrgTemplates(): Promise<SeedTemplate[]> {
  try {
    const rows = await db.select().from(orgTemplates).orderBy(orgTemplates.slug);
    if (rows.length === 0) return SEED_TEMPLATES;
    return rows.map((row) => ({
      slug: row.slug,
      name: row.name,
      description: row.description ?? "",
      icon: row.icon ?? "building-2",
      complianceLevel: row.complianceLevel === "elevated" ? "elevated" : "standard",
      isFeatured: row.isFeatured,
      definition: row.definition,
    }));
  } catch {
    return SEED_TEMPLATES;
  }
}

export async function getOrgTemplate(slug: string): Promise<SeedTemplate | null> {
  const all = await getOrgTemplates();
  return all.find((t) => t.slug === slug) ?? null;
}
