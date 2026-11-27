import { Router } from "express";
import {
  addMeeting,
  addStudentFollowUp,
  addStudentIntervention,
  addStudentReview,
  getAnalytics,
  getMeetings,
  getOverview,
  getStudentAttendanceById,
  getStudentById,
  getStudentProgressById,
  getStudentResults,
  getStudents,
  patchIntervention,
} from "../controllers/mentorController";
import { authenticate, requireRole } from "../middleware/authMiddleware";

const router = Router();

router.use(authenticate, requireRole("MENTOR"));

router.get("/overview", getOverview);
router.get("/students", getStudents);
router.get("/students/:studentId", getStudentById);
router.get("/students/:studentId/results", getStudentResults);
router.get("/students/:studentId/attendance", getStudentAttendanceById);
router.get("/students/:studentId/progress", getStudentProgressById);
router.post("/students/:studentId/reviews", addStudentReview);
router.post("/students/:studentId/interventions", addStudentIntervention);
router.patch("/interventions/:interventionId", patchIntervention);
router.post("/students/:studentId/follow-ups", addStudentFollowUp);
router.get("/meetings", getMeetings);
router.post("/meetings", addMeeting);
router.get("/analytics", getAnalytics);

export default router;
