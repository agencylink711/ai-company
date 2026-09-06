import { CreateAgentWizard } from "@/components/agents/create-agent-wizard";

export default function CreateAgentPage() {
  return (
    <main className="flex-1 p-8">
      <h1 className="text-2xl font-semibold">Create Agent</h1>
      <p className="text-muted-foreground mt-1 mb-6">
        Prompt + clarification + agent anatomy — hire when it looks right.
      </p>
      <CreateAgentWizard />
    </main>
  );
}
