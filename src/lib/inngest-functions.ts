import { inngest } from "@/lib/inngest";
import { ensureNextRun, resumeRun, sweepAndExecute } from "@/lib/run-executor";

export const inngestFunctions = [
  inngest.createFunction(
    // Neon Free scales compute to zero after 5 idle minutes. A 5-minute sweep
    // kept compute warm 24/7 and burned the 100 CU-hr monthly allowance.
    // 15 minutes gives a 5-on/10-off duty cycle (~60 CU-hrs/mo) and keeps
    // scheduled runs within 15 minutes of their configured time.
    { id: "scheduled-run-sweep", triggers: [{ cron: "*/15 * * * *" }] },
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
