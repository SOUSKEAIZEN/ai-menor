import { z } from "zod";

export const createTaskSchema = z.object({
  title: z.string().trim().min(1).max(180),
  subjectId: z.coerce.number().int().positive().nullable().optional(),
  dueLabel: z.string().trim().min(1).max(80).default("This Week"),
  priority: z.enum(["High", "Medium", "Low"]).default("Medium"),
  effort: z.string().trim().min(1).max(40).default("1 hour"),
});

export const updateTaskSchema = z.object({
  status: z.enum(["Pending", "In Progress", "Completed", "Overdue"]).optional(),
  progress: z.coerce.number().int().min(0).max(100).optional(),
});

export const createGoalSchema = z.object({
  title: z.string().trim().min(1).max(180),
  description: z.string().trim().max(1000).default(""),
  skill: z.string().trim().min(1).max(120).default("Academic Growth"),
  deadline: z.string().trim().min(1).max(80).default("End of Semester"),
  milestones: z.array(z.string().trim().min(1).max(180)).min(1).max(10).optional(),
});

export const createStudySessionSchema = z.object({
  subjectId: z.coerce.number().int().positive().nullable().optional(),
  sessionTime: z.string().trim().min(1).max(80),
  duration: z.string().trim().min(1).max(40),
  activity: z.string().trim().min(1).max(180),
  reason: z.string().trim().max(500).default("Scheduled student study block."),
  sessionBucket: z.enum(["Today", "This Week", "Upcoming"]).default("Today"),
});

export const requestMeetingSchema = z.object({
  date: z.string().trim().min(1).max(80),
  time: z.string().trim().min(1).max(40),
  purpose: z.string().trim().min(1).max(500),
});
