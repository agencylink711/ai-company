import { currentUser } from "@clerk/nextjs/server";
import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { JetBrains_Mono } from "next/font/google";
import { UserButton } from "@clerk/nextjs";
import { UserDetailProvider } from "@/context/user-detail-context";
import { Sidebar } from "@/components/dashboard/sidebar";
import { LanguageSwitcher } from "@/components/dashboard/language-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { Toaster } from "@/components/ui/sonner";
import { getOrCreateDashboardUser } from "@/lib/user-service";
import { getActiveOrg } from "@/lib/org-context";
import { countActiveAgents } from "@/lib/agents-service";
import { listOrgsForUser } from "@/lib/org-service";
import { cn } from "@/lib/utils";

const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await getOrCreateDashboardUser();
  const clerkUser = await currentUser();
  const [agentCount, orgs, activeOrg] = await Promise.all([
    countActiveAgents(),
    listOrgsForUser(),
    getActiveOrg(),
  ]);

  return (
    <ClerkProvider>
      <UserDetailProvider user={user} agentCount={agentCount}>
        <div className={cn("flex min-h-screen font-mono", jetbrainsMono.variable)}>
          <Sidebar
            orgs={orgs.map((o) => ({ slug: o.slug, name: o.name }))}
            activeSlug={activeOrg?.slug}
          />
          <div className="flex flex-1 flex-col">
            {user.dbUnavailable && (
              <div className="border-b border-amber-300 bg-amber-50 px-6 py-2 text-sm text-amber-900">
                Database temporarily unavailable. Showing a limited view — your data is safe and will return when the database is reachable.
              </div>
            )}
            <header className="flex items-center justify-end gap-4 border-b px-6 py-3">
              <ThemeToggle />
              <LanguageSwitcher />
              <span className="text-sm text-muted-foreground">
                {clerkUser ? [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || clerkUser.username : ""}
              </span>
              <UserButton />
            </header>
            <main className="flex-1">{children}</main>
          </div>
        </div>
        <Toaster />
      </UserDetailProvider>
    </ClerkProvider>
  );
}
