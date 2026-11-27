import type { Request, Response } from "express";
import { AppError, asyncHandler, sendSuccess } from "../../utils/response";
import {
  approvePlanSchema,
  chatRequestSchema,
  studyPlanRequestSchema,
} from "./ai-mentor.validator";
import {
  approveAiStudyPlan,
  deleteStudentAiConversation,
  generateAiStudyPlanProposal,
  getStudentAiHistory,
  getStudentRecommendationsOverview,
  sendAiMentorChat,
} from "./ai-mentor.service";

export const getRecommendations = asyncHandler(async (req: Request, res: Response) => {
  const data = await getStudentRecommendationsOverview(req.user!.id);
  return sendSuccess(res, "AI Mentor context and recommendations retrieved", data);
});

export const getHistory = asyncHandler(async (req: Request, res: Response) => {
  const rawConvId = req.query.conversationId;
  let conversationId: number | undefined;
  if (typeof rawConvId === "string" && rawConvId.trim().length > 0) {
    const num = Number(rawConvId);
    if (!Number.isInteger(num) || num <= 0) {
      throw new AppError("Invalid conversationId", 400);
    }
    conversationId = num;
  }

  const data = await getStudentAiHistory(req.user!.id, conversationId);
  return sendSuccess(res, "AI Mentor history retrieved", data);
});

export const deleteConversation = asyncHandler(async (req: Request, res: Response) => {
  const rawId = Array.isArray(req.params.conversationId)
    ? req.params.conversationId[0]
    : req.params.conversationId;
  const conversationId = Number(rawId);
  if (!Number.isInteger(conversationId) || conversationId <= 0) {
    throw new AppError("Invalid conversationId", 400);
  }

  const data = await deleteStudentAiConversation(req.user!.id, conversationId);
  return sendSuccess(res, "Conversation deleted", data);
});

export const postChat = asyncHandler(async (req: Request, res: Response) => {
  const input = chatRequestSchema.parse(req.body);
  const data = await sendAiMentorChat(req.user!.id, input);
  return sendSuccess(res, "AI Mentor response generated", data);
});

export const postStudyPlan = asyncHandler(async (req: Request, res: Response) => {
  const input = studyPlanRequestSchema.parse(req.body);
  const data = await generateAiStudyPlanProposal(req.user!.id, input);
  return sendSuccess(res, "AI study plan proposal generated", data, 201);
});

export const postApproveStudyPlan = asyncHandler(async (req: Request, res: Response) => {
  const input = approvePlanSchema.parse(req.body);
  const data = await approveAiStudyPlan(req.user!.id, input);
  return sendSuccess(res, "Study plan approved and saved to your workspace", data);
});
