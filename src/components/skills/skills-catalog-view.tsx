"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Sparkles, Wrench } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useUserDetail } from "@/context/user-detail-context";
import {
  SKILL_CATALOG,
  SKILL_CATEGORIES,
  skillLimitFor,
  toolLimitFor,
} from "@/lib/skills-catalog";

export function SkillsCatalogView() {
  const t = useTranslations("skills");
  const { user } = useUserDetail();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SKILL_CATALOG;
    return SKILL_CATALOG.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q),
    );
  }, [query]);

  const groups = SKILL_CATEGORIES.map((category) => ({
    category,
    items: filtered.filter((s) => s.category === category),
  })).filter((g) => g.items.length > 0);

  const skillLimit = skillLimitFor(user.plan, user.isSuperuser);
  const toolLimit = toolLimitFor(user.plan, user.isSuperuser);

  return (
    <main className="flex-1 space-y-6 p-8">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-semibold">
          <Sparkles className="text-primary size-6" />
          {t("title")}
        </h1>
        <p className="text-muted-foreground mt-1">{t("subtitle")}</p>
        <p className="text-muted-foreground mt-1 inline-flex items-center gap-1.5 text-xs">
          <Wrench className="size-3.5" />
          {t("perAgentLimits", {
            plan: user.isSuperuser ? t("planSuperuser") : user.plan,
            skills: user.isSuperuser ? "∞" : skillLimit,
            tools: user.isSuperuser ? "∞" : toolLimit,
          })}
        </p>
      </div>

      <div className="flex items-center gap-4">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("searchPlaceholder")}
          className="max-w-sm"
        />
        <p className="text-muted-foreground text-sm">
          {t("skillCount", { count: filtered.length })}
        </p>
      </div>

      {groups.length === 0 ? (
        <p className="text-muted-foreground py-12 text-center text-sm">
          {t("noResults")}
        </p>
      ) : (
        <div className="space-y-6">
          {groups.map(({ category, items }) => (
            <Card key={category}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{category}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-1.5">
                {items.map((s) => (
                  <Badge key={s.name} variant="secondary" className="text-xs">
                    {s.name}
                  </Badge>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
