import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldCheck } from "lucide-react";
import type { TailoredOrg } from "@/lib/org-schema";

export function OrgChartView({ org }: { org: TailoredOrg }) {
  const t = useTranslations("onboarding");
  const roleCount = org.departments.reduce((n, d) => n + d.roles.length, 0);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-2">
          <span>{org.orgName}</span>
          <span className="text-sm font-normal text-muted-foreground">
            {t("agentCount", { roleCount })}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {org.departments.map((dept) => (
          <div key={dept.name}>
            <div className="mb-2 flex items-center gap-2">
              <h3 className="text-sm font-semibold">{dept.name}</h3>
              <Badge variant="secondary">{dept.roles.length}</Badge>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {dept.roles.map((r) => (
                <div key={r.title} className="rounded-lg border p-3">
                  <p className="flex items-center gap-2 text-sm font-medium">
                    {r.title}
                    {r.title.toLowerCase().includes("compliance") && (
                      <ShieldCheck className="size-4 text-emerald-600" />
                    )}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">{r.objective}</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {r.skills.map((s) => (
                      <Badge key={s} variant="outline" className="text-[10px]">
                        {s}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
        {org.complianceNotes && org.complianceNotes.length > 0 && (
          <div className="rounded-md border border-emerald-600/30 bg-emerald-500/5 p-3">
            <p className="flex items-center gap-2 text-sm font-medium">
              <ShieldCheck className="size-4 text-emerald-600" /> {t("complianceNotes")}
            </p>
            <ul className="mt-1 list-inside list-disc text-xs text-muted-foreground">
              {org.complianceNotes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
