import Link from "next/link";
import { Plus } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { AgentCard } from "@/components/agents/agent-card";
import { listAgentsForUser } from "@/lib/agents-service";

export default async function AgentsPage() {
  const t = await getTranslations("agents");
  const agents = await listAgentsForUser();
  const visible = agents.filter((a) => a.status !== "archived");
  const archivedCount = agents.length - visible.length;

  return (
    <main className="flex-1 p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{t("title")}</h1>
          <p className="text-muted-foreground mt-1">
            {visible.length > 0
              ? t("teamCount", { count: visible.length })
              : t("emptyIntro")}
          </p>
        </div>
        <Button asChild>
          <Link href="/agents/create">
            <Plus className="size-4" /> {t("createAgent")}
          </Link>
        </Button>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-lg border border-dashed p-12 text-center">
          <h2 className="font-medium">{t("noAgentsYet")}</h2>
          <p className="text-muted-foreground mx-auto mt-1 max-w-md text-sm">
            {t("noAgentsDescription")}
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <Button asChild variant="outline">
              <Link href="/templates">{t("browseTemplates")}</Link>
            </Button>
            <Button asChild>
              <Link href="/agents/create">{t("createAgent")}</Link>
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((agent) => (
              <AgentCard key={agent.id} agent={agent} />
            ))}
          </div>
          {archivedCount > 0 && (
            <p className="text-muted-foreground mt-6 text-xs">
              {t("archivedCount", { count: archivedCount })}
            </p>
          )}
        </>
      )}
    </main>
  );
}
