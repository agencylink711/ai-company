"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldCheck } from "lucide-react";
import type { SeedTemplate } from "@/lib/seed-templates";

function OrgPreview({ template }: { template: SeedTemplate }) {
  return (
    <div className="space-y-1.5">
      {template.definition.departments.map((dept) => (
        <div key={dept.name} className="flex items-center gap-2 text-xs">
          <span className="w-20 shrink-0 truncate font-medium text-muted-foreground">
            {dept.name}
          </span>
          <div className="flex flex-wrap gap-1">
            {dept.roles.map((r) => (
              <span key={r.title} className="rounded bg-muted px-1.5 py-0.5">
                {r.title}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function TemplateGallery({
  templates,
  orgSlug,
}: {
  templates: SeedTemplate[];
  orgSlug?: string;
}) {
  const tr = useTranslations("templates");
  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {templates.map((t) => {
        const name = tr.has(`catalog.${t.slug}.name`) ? tr(`catalog.${t.slug}.name`) : t.name;
        const description = tr.has(`catalog.${t.slug}.description`)
          ? tr(`catalog.${t.slug}.description`)
          : t.description;
        return (
        <Card key={t.slug} className={t.isFeatured ? "border-primary" : undefined}>
          <CardHeader>
            <div className="flex items-start justify-between gap-2">
              <CardTitle className="text-base">{name}</CardTitle>
              {t.complianceLevel === "elevated" && (
                <Badge variant="outline" className="gap-1">
                  <ShieldCheck className="size-3" /> {tr("elevatedCompliance")}
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">{description}</p>
          </CardHeader>
          <CardContent>
            <OrgPreview template={t} />
          </CardContent>
          <CardFooter>
            <Button asChild className="w-full">
              <Link
                href={
                  orgSlug
                    ? `/onboarding?template=${t.slug}&org=${orgSlug}`
                    : `/onboarding?template=${t.slug}`
                }
              >
                {orgSlug ? tr("applyToOrg") : tr("startWithThisTeam")}
              </Link>
            </Button>
          </CardFooter>
        </Card>
        );
      })}
    </div>
  );
}
