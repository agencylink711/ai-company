"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bot,
  Building2,
  CreditCard,
  LayoutDashboard,
  ListChecks,
  Plug,
  Settings,
  Sparkles,
  User,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useUserDetail } from "@/context/user-detail-context";

const AGENT_LIMIT: Record<string, number> = { free: 5, pro: 25, business: 100 };

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/agents", label: "Agents", icon: Bot },
  { href: "/runs", label: "Runs", icon: ListChecks },
  { href: "/integrations", label: "Integrations", icon: Plug },
  { href: "/templates", label: "Templates", icon: Building2 },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/profile", label: "Profile", icon: User },
] as const;

export function Sidebar() {
  const pathname = usePathname();
  const { user, agentCount } = useUserDetail();
  const agentLimit = AGENT_LIMIT[user.plan] ?? 5;

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r bg-card">
      <div className="flex items-center gap-2 border-b px-5 py-4">
        <CreditCard className="size-5 text-primary" />
        <span className="font-semibold tracking-tight">ACR</span>
        <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground capitalize">
          {user.plan}
        </span>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors " +
                (active
                  ? "bg-primary/10 font-medium text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground")
              }
            >
              <Icon className="size-4" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-4 border-t p-4">
        <div>
          <div className="mb-1 flex justify-between text-xs text-muted-foreground">
            <span>Agents</span>
            <span>
              {agentCount}/{agentLimit}
            </span>
          </div>
          <Progress value={Math.min(100, (agentCount / agentLimit) * 100)} />
        </div>
        <div>
          <div className="mb-1 flex justify-between text-xs text-muted-foreground">
            <span>Credits</span>
            <span>{user.usageCredits}</span>
          </div>
          <Progress value={(user.usageCredits / 200) * 100} />
        </div>
        <div className="flex items-start gap-2 rounded-md border bg-muted/50 p-3">
          <Sparkles className="mt-0.5 size-4 text-primary" />
          <div>
            <p className="text-xs font-medium">AI Briefing</p>
            <p className="text-xs text-muted-foreground">
              Your morning briefing will appear here once your team is hired.
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
