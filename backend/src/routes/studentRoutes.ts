import { Router } from "express";
import {
  addGoal,
  addStudySession,
  addTask,
  bookmarkResource,
  getAchievements,
  getAttendance,
  getFeedback,
  getGoals,
  getMeProfile,
  getNotifications,
  getOverview,
  getResources,
  getResults,
  getSemesters,
  getStudyPlan,
  getSubjects,
  getTasks,
  markStudySessionComplete,
  patchTask,
  readAllNotifications,
  readNotification,
  requestMeeting,
  toggleGoalMilestone,
} from "../controllers/studentController";
import { authenticate, requireRole } from "../middleware/authMiddleware";

const router = Router();

router.use(authenticate, requireRole("STUDENT"));

router.get("/me", getMeProfile);
router.get("/me/overview", getOverview);
router.get("/me/semesters", getSemesters);
router.get("/me/results", getResults);
router.get("/me/subjects", getSubjects);
router.get("/me/attendance", getAttendance);
router.get("/me/feedback", getFeedback);
router.get("/me/goals", getGoals);
router.post("/me/goals", addGoal);
router.patch("/me/goals/:goalId/milestones/:milestoneId", toggleGoalMilestone);
router.get("/me/tasks", getTasks);
router.post("/me/tasks", addTask);
router.patch("/me/tasks/:taskId", patchTask);
router.get("/me/study-plan", getStudyPlan);
router.post("/me/study-plan/sessions", addStudySession);
router.patch("/me/study-plan/sessions/:sessionId", markStudySessionComplete);
router.get("/me/notifications", getNotifications);
router.patch("/me/notifications/read-all", readAllNotifications);
router.patch("/me/notifications/:notificationId/read", readNotification);
router.get("/me/resources", getResources);
router.post("/me/resources/:resourceId/bookmark", bookmarkResource);
router.get("/me/achievements", getAchievements);
router.post("/me/mentor/meetings", requestMeeting);

export default router;
