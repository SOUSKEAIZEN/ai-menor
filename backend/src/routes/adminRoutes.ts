import { Router } from "express";
import {
  getAcademic,
  getActivityLogs,
  getAnalytics,
  getAnnouncements,
  getAttendance,
  getMentors,
  getOverview,
  getStudentById,
  getStudents,
  userCreationDisabled,
} from "../controllers/adminController";
import { authenticate, requireRole } from "../middleware/authMiddleware";

const router = Router();

router.use(authenticate, requireRole("ADMIN"));

router.get("/overview", getOverview);
router.get("/students", getStudents);
router.post("/students", userCreationDisabled);
router.get("/students/:studentId", getStudentById);
router.get("/mentors", getMentors);
router.post("/mentors", userCreationDisabled);
router.post("/users", userCreationDisabled);
router.get("/academic", getAcademic);
router.get("/analytics", getAnalytics);
router.get("/attendance", getAttendance);
router.get("/activity-logs", getActivityLogs);
router.get("/announcements", getAnnouncements);

export default router;
