import { inngest } from "@/lib/inngest";
import { ensureNextRun, sweepAndExecute } from "@/lib/run-executor";

export const inngestFunctions = [
  inngest.createFunction(
    { id: "scheduled-run-sweep", triggers: [{ cron: "*/5 * * * *" }] },
    async ({ step }) => {
      return step.run("sweep-and-execute", sweepAndExecute);
    },
  ),
  inngest.createFunction(
    { id: "agent-schedule-updated", triggers: [{ event: "agent/schedule.updated" }] },
    async ({ event, step }) => {
      const runId = await step.run("ensure-next-run", () =>
        ensureNextRun((event.data as { agentId: string }).agentId),
      );
      return { runId };
    },
  ),
];
