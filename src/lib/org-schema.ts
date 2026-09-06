import { z } from "zod";

export const interviewQuestionsSchema = z.object({
  questions: z
    .array(
      z.object({
        id: z.string(),
        text: z.string(),
        hint: z.string().optional(),
      }),
    )
    .min(3)
    .max(5),
});
export type InterviewQuestions = z.infer<typeof interviewQuestionsSchema>;

export const tailoredOrgSchema = z.object({
  orgName: z.string(),
  departments: z.array(
    z.object({
      name: z.string(),
      roles: z.array(
        z.object({
          title: z.string(),
          objective: z.string(),
          instructions: z.string(),
          skills: z.array(z.string()),
          tools: z.array(z.string()),
          schedule: z
            .object({
              type: z.enum(["daily", "weekly", "custom"]),
              frequency: z.string(),
              time: z.string().optional(),
            })
            .optional(),
        }),
      ),
    }),
  ),
  complianceNotes: z.array(z.string()).optional(),
});
export type TailoredOrg = z.infer<typeof tailoredOrgSchema>;
