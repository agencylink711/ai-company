import { inngest } from "@/lib/inngest";
import { ensureNextRun, resumeRun, sweepAndExecute } from "@/lib/run-executor";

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
  inngest.createFunction(
    { id: "approval-decided", triggers: [{ event: "approval/decided" }] },
    async ({ event, step }) => {
      const runId = (event.data as { runId?: string }).runId;
      if (!runId) return { skipped: true };
      return step.run("resume-run", () => resumeRun(runId));
    },
  ),
];
