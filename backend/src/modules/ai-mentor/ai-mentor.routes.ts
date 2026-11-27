import { Router } from "express";
import { authenticate, requireRole } from "../../middleware/authMiddleware";
import { aiRateLimiter } from "../../middleware/rateLimitMiddleware";
import {
  deleteConversation,
  getHistory,
  getRecommendations,
  postApproveStudyPlan,
  postChat,
  postStudyPlan,
} from "./ai-mentor.controller";

const router = Router();

router.use(authenticate, requireRole("STUDENT"));

router.get("/recommendations", getRecommendations);
router.get("/history", getHistory);
router.delete("/history/:conversationId", deleteConversation);
router.post("/chat", aiRateLimiter, postChat);
router.post("/study-plan", aiRateLimiter, postStudyPlan);
router.post("/study-plan/approve", postApproveStudyPlan);

export default router;
