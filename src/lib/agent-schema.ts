import { z } from "zod";

export const agentClarificationsSchema = z.object({
  questions: z
    .array(
      z.object({
        id: z.string(),
        text: z.string(),
        hint: z.string().optional(),
      }),
    )
    .min(2)
    .max(4),
});
export type AgentClarifications = z.infer<typeof agentClarificationsSchema>;

export const agentScheduleDraftSchema = z.object({
  type: z.enum(["daily", "weekly", "custom"]),
  frequency: z.string(),
  time: z.string().optional(),
  dayOfWeek: z.number().int().min(0).max(6).optional(),
});

export const agentConfigDraftSchema = z.object({
  name: z.string(),
  description: z.string(),
  objective: z.string(),
  instructions: z.string(),
  skills: z.array(z.string()),
  tools: z.array(z.string()),
  schedule: agentScheduleDraftSchema.nullable(),
  outputFormat: z.string(),
  role: z.string(),
  department: z.string().nullable(),
});
export type AgentConfigDraft = z.infer<typeof agentConfigDraftSchema>;

export const refineAgentFieldsSchema = z.object({
  description: z.string(),
  objective: z.string(),
  instructions: z.string(),
  outputFormat: z.string(),
});
export type RefinedAgentFields = z.infer<typeof refineAgentFieldsSchema>;
