import Link from "next/link";
import { Building2, ChevronRight, Users } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { AddCompanyForm } from "@/components/dashboard/add-company-form";
import { listOrgsForUser } from "@/lib/org-service";

function daysSince(iso: string): number {
  return Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
}

export default async function CompaniesPage() {
  const t = await getTranslations("companies");
  const orgs = await listOrgsForUser();

  const createdLabel = (iso: string) => {
    const days = daysSince(iso);
    return days < 1 ? t("createdToday") : t("createdDaysAgo", { count: days });
  };

  return (
    <main className="flex-1 space-y-6 p-8">
      <div>
        <h1 className="text-2xl font-semibold">{t("title")}</h1>
        <p className="text-muted-foreground mt-2">{t("subtitle")}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {orgs.map((org) => (
          <Link
            key={org.id}
            href={`/org/${org.slug}`}
            className="group rounded-lg border bg-card p-4 transition-colors hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-primary"
          >
            <div className="flex items-center gap-2 text-muted-foreground">
              <Building2 className="size-4" aria-hidden="true" />
              <span className="text-xs">{t("organisation")}</span>
            </div>
            <p className="mt-2 truncate text-xl font-semibold">{org.name}</p>
            <div className="text-muted-foreground mt-3 flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5">
                <Users className="size-3.5" aria-hidden="true" />
                {t("agentCount", { count: org.agentCount })}
              </span>
              <span className="flex items-center gap-0.5 text-primary">
                {t("open")}
                <ChevronRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
            <p className="text-muted-foreground mt-1 text-[10px]">
              /{org.slug} · {t("created")} {createdLabel(org.createdAt.toISOString())}
            </p>
          </Link>
        ))}
      </div>

      <AddCompanyForm />

      {orgs.length === 0 && (
        <div className="rounded-lg border border-dashed p-12 text-center">
          <h2 className="font-medium">{t("emptyTitle")}</h2>
          <p className="text-muted-foreground mx-auto mt-1 max-w-md text-sm">
            {t("emptyDescription")}
          </p>
          <div className="mt-4">
            <Button asChild>
              <Link href="/templates">{t("browseTemplates")}</Link>
            </Button>
          </div>
        </div>
      )}
    </main>
  );
}
