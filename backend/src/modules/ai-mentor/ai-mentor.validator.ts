import { z } from "zod";

export const AI_MODES = [
  "Learn",
  "Analyze",
  "Plan",
  "Practice",
  "Review",
  "Reflect",
  "Mentor Prep",
] as const;

export const chatRequestSchema = z.object({
  message: z.string().trim().min(1, "Message is required").max(2000, "Message is too long"),
  mode: z.enum(AI_MODES).default("Analyze"),
  conversationId: z.coerce.number().int().positive().optional(),
  dailyHours: z.coerce.number().min(0.5).max(12).optional(),
});

export const studyPlanRequestSchema = z.object({
  focusGoal: z.string().trim().max(500).optional(),
  dailyHours: z.coerce.number().min(0.5).max(12).default(3),
  examWindow: z.string().trim().max(120).optional(),
  includeMissedReschedule: z.boolean().default(true),
  conversationId: z.coerce.number().int().positive().optional(),
});

export const approvePlanSchema = z.object({
  proposalId: z.coerce.number().int().positive(),
  saveSessions: z.boolean().default(true),
  saveTasks: z.boolean().default(true),
  replaceUpcomingSessions: z.boolean().default(false),
});

export const priorityLevelSchema = z.enum(["critical", "high", "medium", "low"]);

export const structuredStudyPlanOutputSchema = z.object({
  summary: z.string().trim().min(1).max(600),
  priorities: z
    .array(
      z.object({
        subject: z.string().trim().min(1).max(160),
        priority: priorityLevelSchema,
        reason: z.string().trim().min(1).max(300),
        recommendedHours: z.coerce.number().min(0.5).max(30),
      })
    )
    .min(1)
    .max(10),
  weeklyPlan: z
    .array(
      z.object({
        day: z.string().trim().min(1).max(40),
        tasks: z
          .array(
            z.object({
              subject: z.string().trim().min(1).max(160),
              durationMinutes: z.coerce.number().int().min(15).max(240),
              activity: z.string().trim().min(1).max(240),
            })
          )
          .min(1)
          .max(6),
      })
    )
    .min(1)
    .max(7),
  nextActions: z.array(z.string().trim().min(1).max(240)).min(1).max(8),
});

export type ChatRequestInput = z.infer<typeof chatRequestSchema>;
export type StudyPlanRequestInput = z.infer<typeof studyPlanRequestSchema>;
export type ApprovePlanInput = z.infer<typeof approvePlanSchema>;
export type StructuredStudyPlanOutput = z.infer<typeof structuredStudyPlanOutputSchema>;
