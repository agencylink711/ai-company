"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "@/i18n/navigation";
import {
  BarChart3,
  Bot,
  Building2,
  LayoutDashboard,
  ListChecks,
  Network,
  Plug,
  Settings,
  Sparkles,
  User,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUserDetail } from "@/context/user-detail-context";
import {
  readActiveOrgCookie,
  subscribeActiveOrgCookie,
  writeActiveOrgCookie,
} from "@/lib/active-org-cookie";
import { useTranslations } from "next-intl";

const AGENT_LIMIT: Record<string, number> = { free: 5, pro: 25, business: 100 };

export type SidebarOrg = { slug: string; name: string };

export function Sidebar({
  orgs,
  activeSlug: activeSlugProp,
}: {
  orgs: SidebarOrg[];
  activeSlug?: string;
}) {
  const t = useTranslations("sidebar");
  const pathname = usePathname();
  const router = useRouter();
  const { user, agentCount } = useUserDetail();
  const agentLimit = AGENT_LIMIT[user.plan] ?? 5;

  const orgMatch = pathname.match(/^\/org\/([^/]+)/);
  // The server-provided prop can be stale: the layout RSC payload is reused
  // from the router cache on soft navigation, so the cookie it was rendered
  // with may predate an org switch. The URL wins on org pages; on global
  // pages the live cookie (synced on switch + on /org/[slug] mount) overrides
  // the stale prop.
  const cookieSlug = useSyncExternalStore(
    subscribeActiveOrgCookie,
    readActiveOrgCookie,
    () => undefined,
  );
  const activeSlug = orgMatch?.[1] ?? cookieSlug ?? activeSlugProp ?? orgs[0]?.slug;
  const section = orgMatch ? pathname.replace(/^\/org\/[^/]+/, "") : "";

  function navHref(kind: "org" | "global", path: string): string {
    if (kind === "global") return path;
    return activeSlug ? `/org/${activeSlug}${path}` : "/dashboard";
  }

  function switchOrg(slug: string) {
    writeActiveOrgCookie(slug);
    router.push(`/org/${slug}${section}`);
  }

  const BASE_NAV = [
    { href: "/dashboard", labelKey: "nav.dashboard", icon: LayoutDashboard, kind: "global" },
    { href: "/companies", labelKey: "nav.companies", icon: Building2, kind: "global" },
    { href: "", labelKey: "nav.organisation", icon: Network, kind: "org" },
    { href: "/company", labelKey: "nav.company", icon: Building2, kind: "org" },
    { href: "/agents", labelKey: "nav.agents", icon: Bot, kind: "org" },
    { href: "/runs", labelKey: "nav.runs", icon: ListChecks, kind: "org" },
    { href: "/integrations", labelKey: "nav.integrations", icon: Plug, kind: "org" },
    { href: "/skills", labelKey: "nav.skills", icon: Sparkles, kind: "global" },
    { href: "/templates", labelKey: "nav.templates", icon: Building2, kind: "global" },
    { href: "/settings", labelKey: "nav.settings", icon: Settings, kind: "global" },
    { href: "/org-settings", labelKey: "nav.orgSettings", icon: Building2, kind: "org" },
    { href: "/analytics", labelKey: "nav.analytics", icon: BarChart3, kind: "org" },
    { href: "/profile", labelKey: "nav.profile", icon: User, kind: "global" },
  ] as const;

  const NAV = user.isSuperuser
    ? [
        ...BASE_NAV,
        { href: "/admin/analytics", labelKey: "nav.analytics", icon: BarChart3, kind: "global" as const },
      ]
    : BASE_NAV;

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r bg-card">
      <div className="flex items-center gap-2 border-b px-5 py-4">
        <img src="/brand/runkilo-icon-mark-128.png" alt="" className="size-7 rounded-[7px] bg-[#14161A] object-contain" />
        <span className="font-semibold tracking-tight">RunKilo</span>
        <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground capitalize">
          {user.isSuperuser
            ? t("plan.superuser")
            : t.has(`plan.${user.plan}`)
              ? t(`plan.${user.plan}`)
              : user.plan}
        </span>
      </div>

      {orgs.length > 0 && (
        <div className="border-b px-3 py-3">
          <p className="text-muted-foreground mb-1.5 px-1 text-[10px] font-medium uppercase tracking-wide">
            {t("organisation")}
          </p>
          <Select value={activeSlug} onValueChange={switchOrg}>
            <SelectTrigger size="sm" className="w-full" aria-label={t("switchOrg")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {orgs.map((org) => (
                <SelectItem key={org.slug} value={org.slug}>
                  {org.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <nav className="flex-1 space-y-1 p-3">
        {NAV.map(({ href, labelKey, icon: Icon, kind }) => {
          const resolved = navHref(kind, href);
          const active =
            kind === "org"
              ? activeSlug !== undefined && pathname === `/org/${activeSlug}${href}`
              : pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={labelKey}
              href={resolved}
              className={
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors " +
                (active
                  ? "bg-primary/10 font-medium text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground")
              }
            >
              <Icon className="size-4" />
              {t(labelKey)}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-4 border-t p-4">
        <div>
          <div className="mb-1 flex justify-between text-xs text-muted-foreground">
            <span>{t("agents")}</span>
            <span>{user.isSuperuser ? "∞" : `${agentCount}/${agentLimit}`}</span>
          </div>
          <Progress value={user.isSuperuser ? 100 : Math.min(100, (agentCount / agentLimit) * 100)} />
        </div>
        <div>
          <div className="mb-1 flex justify-between text-xs text-muted-foreground">
            <span>{t("credits")}</span>
            <span>{user.isSuperuser ? "∞" : user.usageCredits}</span>
          </div>
          <Progress value={user.isSuperuser ? 100 : (user.usageCredits / 200) * 100} />
        </div>
        <div className="flex items-start gap-2 rounded-md border bg-muted/50 p-3">
          <Sparkles className="mt-0.5 size-4 text-primary" />
          <div>
            <p className="text-xs font-medium">{t("aiBriefing")}</p>
            <p className="text-xs text-muted-foreground">
              {t("briefingPlaceholder")}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
