import { z } from "zod";

export const createReviewSchema = z.object({
  overallRemarks: z.string().trim().min(3).max(2000),
  recommendedActions: z.string().trim().min(3).max(2000),
  reviewStatus: z.enum(["Published", "Follow-Up Required", "Completed"]).default("Published"),
  riskLevel: z.enum(["Excelling", "On Track", "Needs Attention", "At Risk"]),
  strengths: z.array(z.string().trim().min(2).max(300)).optional().default([]),
  improvementAreas: z
    .array(
      z.object({
        areaTitle: z.string().trim().min(2).max(160),
        details: z.string().trim().max(500).optional().default(""),
        priority: z.enum(["High", "Medium", "Low"]).default("Medium"),
      })
    )
    .optional()
    .default([]),
});

export const createInterventionSchema = z.object({
  interventionType: z.enum(["Academic", "Attendance", "Wellbeing", "General"]).default("Academic"),
  title: z.string().trim().min(2).max(200),
  evidence: z.string().trim().max(1000).optional().default(""),
  actionTaken: z.string().trim().max(1000).optional().default(""),
  followUpTask: z.string().trim().max(500).optional().default(""),
  followUpDue: z.string().trim().max(80).optional().default("Next Week"),
});

export const updateInterventionSchema = z.object({
  status: z.enum(["Pending", "Active", "Completed", "Dismissed"]),
  actionTaken: z.string().trim().max(1000).optional(),
  outcomeSummary: z.string().trim().max(1000).optional(),
  outcomeStatus: z.enum(["Positive", "Neutral", "Negative"]).optional(),
});

export const createFollowUpSchema = z.object({
  title: z.string().trim().min(2).max(200),
  followUpTask: z.string().trim().min(2).max(500),
  followUpDue: z.string().trim().min(1).max(80).default("Tomorrow"),
  interventionType: z.enum(["Academic", "Attendance", "Wellbeing", "General"]).default("General"),
});

export const createMeetingSchema = z.object({
  studentId: z.coerce.number().int().positive(),
  meetingDate: z.string().trim().min(1).max(80),
  meetingTime: z.string().trim().min(1).max(40),
  meetingType: z.enum(["Online", "Campus", "Physical"]).default("Online"),
  location: z.string().trim().min(1).max(160),
  purpose: z.string().trim().min(1).max(500),
});
