import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AgentCard } from "@/components/agents/agent-card";
import { listAgentsForUser } from "@/lib/agents-service";

export default async function AgentsPage() {
  const agents = await listAgentsForUser();
  const visible = agents.filter((a) => a.status !== "archived");
  const archivedCount = agents.length - visible.length;

  return (
    <main className="flex-1 p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">My Agents</h1>
          <p className="text-muted-foreground mt-1">
            {visible.length > 0
              ? `${visible.length} agent${visible.length === 1 ? "" : "s"} on your team.`
              : "Your AI team will appear here."}
          </p>
        </div>
        <Button asChild>
          <Link href="/agents/create">
            <Plus className="size-4" /> Create Agent
          </Link>
        </Button>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-lg border border-dashed p-12 text-center">
          <h2 className="font-medium">No agents yet</h2>
          <p className="text-muted-foreground mx-auto mt-1 max-w-md text-sm">
            Hire a full team from a template, or create a single agent by describing
            what you need in plain language.
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <Button asChild variant="outline">
              <Link href="/templates">Browse templates</Link>
            </Button>
            <Button asChild>
              <Link href="/agents/create">Create Agent</Link>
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
              {archivedCount} archived agent{archivedCount === 1 ? "" : "s"} hidden.
            </p>
          )}
        </>
      )}
    </main>
  );
}
