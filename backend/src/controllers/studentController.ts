import type { Request, Response } from "express";
import {
  markAllNotificationsAsRead,
  markNotificationAsRead,
  getUserNotifications,
} from "../repositories/notificationRepository";
import {
  completeStudentStudySession,
  createStudentGoal,
  createStudentStudySession,
  createStudentTask,
  findStudentByUserId,
  getStudentAchievements,
  getStudentAttendance,
  getStudentFeedback,
  getStudentGoals,
  getStudentMeetings,
  getStudentResources,
  getStudentSemestersAndResults,
  getStudentStudyPlan,
  getStudentSubjects,
  getStudentTasks,
  requestStudentMentorMeeting,
  toggleStudentGoalMilestone,
  toggleStudentResourceBookmark,
  updateStudentTask,
} from "../repositories/studentRepository";
import { AppError, asyncHandler, sendSuccess } from "../utils/response";
import {
  createGoalSchema,
  createStudySessionSchema,
  createTaskSchema,
  requestMeetingSchema,
  updateTaskSchema,
} from "../validators/studentValidator";

async function requireStudentProfile(req: Request) {
  if (!req.user) throw new AppError("Unauthorized access", 401);
  const student = await findStudentByUserId(req.user.id);
  if (!student) throw new AppError("Student profile not found", 404);
  return student;
}

function parsePositiveId(value: string | string[] | undefined, label: string): number {
  const raw = Array.isArray(value) ? value[0] : value;
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) {
    throw new AppError(`Invalid ${label}`, 400);
  }
  return num;
}

export const getMeProfile = asyncHandler(async (req: Request, res: Response) => {
  const student = await requireStudentProfile(req);
  const [academic, achievements, meetings] = await Promise.all([
    getStudentSemestersAndResults(student.id),
    getStudentAchievements(student.id),
    getStudentMeetings(student.id),
  ]);

  return sendSuccess(res, "Student profile retrieved successfully", {
    profile: {
      id: student.id,
      userId: student.user_id,
      loginId: student.login_id,
      name: student.full_name,
      email: student.email,
      studentCode: student.student_code,
      course: student.course,
      branch: student.branch,
      currentSemester: student.current_semester,
      academicYear: student.academic_year,
      enrollmentStatus: student.enrollment_status,
      phone: student.phone,
      hostelRoom: student.hostel_room,
      gpa: Number(student.overall_cgpa).toFixed(2),
      overallCgpa: Number(student.overall_cgpa),
      overallAttendance: Math.round(Number(student.overall_attendance)),
      subjectsPassed: academic.summary.subjectsPassed,
      totalCreditsEarned: academic.summary.totalCreditsEarned,
      achievementsCount: achievements.length,
    },
    mentor: student.mentor_name
      ? {
          id: student.mentor_id,
          name: student.mentor_name,
          role: student.mentor_role,
          department: student.mentor_department,
          expertise: student.mentor_expertise ?? [],
          availability: student.mentor_availability,
          officeLocation: student.mentor_office,
          rating: Number(student.mentor_rating ?? 4.9),
          nextMeeting:
            meetings[0] ? `${meetings[0].date}, ${meetings[0].time}` : "Tomorrow, 2:00 PM",
          meetings,
        }
      : null,
  });
});

export const getOverview = asyncHandler(async (req: Request, res: Response) => {
  const student = await requireStudentProfile(req);
  const [academic, subjects, tasks, goals, studyPlan, notifications, feedback, achievements] =
    await Promise.all([
      getStudentSemestersAndResults(student.id),
      getStudentSubjects(student.id, student.current_semester),
      getStudentTasks(student.id),
      getStudentGoals(student.id),
      getStudentStudyPlan(student.id),
      getUserNotifications(student.user_id),
      getStudentFeedback(student.id),
      getStudentAchievements(student.id),
    ]);

  return sendSuccess(res, "Student overview retrieved successfully", {
    user: {
      id: student.id,
      loginId: student.login_id,
      name: student.full_name,
      email: student.email ?? `${student.login_id}@university.edu`,
      studentCode: student.student_code,
      course: student.course,
      branch: student.branch,
      currentSemester: student.current_semester,
      gpa: Number(student.overall_cgpa).toFixed(2),
      overallAttendance: Math.round(Number(student.overall_attendance)),
      subjectsPassed: academic.summary.subjectsPassed,
      goalsAchieved: goals.filter((g) => g.status === "Completed").length,
    },
    mentor: {
      name: student.mentor_name ?? "Assigned Mentor",
      role: student.mentor_role ?? "Academic Advisor",
      department: student.mentor_department ?? "Computer Science",
      expertise: student.mentor_expertise ?? [],
      availability: student.mentor_availability ?? "Mon, Wed, Fri",
      nextMeeting: "Tomorrow, 2:00 PM",
    },
    subjects,
    tasks,
    goals,
    studySessions: studyPlan.sessions,
    notifications,
    latestReview: feedback.reviews[0] ?? null,
    achievementsCount: achievements.length,
  });
});

export const getSemesters = asyncHandler(async (req: Request, res: Response) => {
  const student = await requireStudentProfile(req);
  const data = await getStudentSemestersAndResults(student.id);
  return sendSuccess(res, "Student semesters retrieved successfully", data);
});

export const getResults = asyncHandler(async (req: Request, res: Response) => {
  const student = await requireStudentProfile(req);
  const data = await getStudentSemestersAndResults(student.id);
  return sendSuccess(res, "Student academic results retrieved successfully", data);
});

export const getSubjects = asyncHandler(async (req: Request, res: Response) => {
  const student = await requireStudentProfile(req);
  const semParam = req.query.semester ? Number(req.query.semester) : undefined;
  const subjects = await getStudentSubjects(
    student.id,
    semParam && Number.isInteger(semParam) ? semParam : undefined
  );
  return sendSuccess(res, "Student subjects retrieved successfully", { subjects });
});

export const getAttendance = asyncHandler(async (req: Request, res: Response) => {
  const student = await requireStudentProfile(req);
  const [records, studyPlan] = await Promise.all([
    getStudentAttendance(student.id),
    getStudentStudyPlan(student.id),
  ]);
  return sendSuccess(res, "Student attendance retrieved successfully", {
    overallAttendance: Math.round(Number(student.overall_attendance)),
    currentSemester: student.current_semester,
    records,
    studySessions: studyPlan.sessions,
  });
});

export const getFeedback = asyncHandler(async (req: Request, res: Response) => {
  const student = await requireStudentProfile(req);
  const feedback = await getStudentFeedback(student.id);
  return sendSuccess(res, "Mentor feedback retrieved successfully", feedback);
});

export const getGoals = asyncHandler(async (req: Request, res: Response) => {
  const student = await requireStudentProfile(req);
  const goals = await getStudentGoals(student.id);
  return sendSuccess(res, "Student goals retrieved successfully", { goals });
});

export const addGoal = asyncHandler(async (req: Request, res: Response) => {
  const student = await requireStudentProfile(req);
  const parsed = createGoalSchema.parse(req.body);
  const goal = await createStudentGoal(student.id, parsed);
  return sendSuccess(res, "Goal created successfully", { goal }, 201);
});

export const toggleGoalMilestone = asyncHandler(async (req: Request, res: Response) => {
  const student = await requireStudentProfile(req);
  const goalId = parsePositiveId(req.params.goalId, "goalId");
  const milestoneId = parsePositiveId(req.params.milestoneId, "milestoneId");
  const updated = await toggleStudentGoalMilestone(student.id, goalId, milestoneId);
  return sendSuccess(res, "Milestone updated successfully", updated);
});

export const getTasks = asyncHandler(async (req: Request, res: Response) => {
  const student = await requireStudentProfile(req);
  const tasks = await getStudentTasks(student.id);
  return sendSuccess(res, "Student tasks retrieved successfully", { tasks });
});

export const addTask = asyncHandler(async (req: Request, res: Response) => {
  const student = await requireStudentProfile(req);
  const parsed = createTaskSchema.parse(req.body);
  const task = await createStudentTask(student.id, parsed);
  return sendSuccess(res, "Task created successfully", { task }, 201);
});

export const patchTask = asyncHandler(async (req: Request, res: Response) => {
  const student = await requireStudentProfile(req);
  const taskId = parsePositiveId(req.params.taskId, "taskId");
  const parsed = updateTaskSchema.parse(req.body);
  const task = await updateStudentTask(student.id, taskId, parsed);
  return sendSuccess(res, "Task updated successfully", { task });
});

export const getStudyPlan = asyncHandler(async (req: Request, res: Response) => {
  const student = await requireStudentProfile(req);
  const data = await getStudentStudyPlan(student.id);
  return sendSuccess(res, "Study plan retrieved successfully", data);
});

export const addStudySession = asyncHandler(async (req: Request, res: Response) => {
  const student = await requireStudentProfile(req);
  const parsed = createStudySessionSchema.parse(req.body);
  const session = await createStudentStudySession(student.id, parsed);
  return sendSuccess(res, "Study session created successfully", { session }, 201);
});

export const markStudySessionComplete = asyncHandler(async (req: Request, res: Response) => {
  const student = await requireStudentProfile(req);
  const sessionId = parsePositiveId(req.params.sessionId, "sessionId");
  const session = await completeStudentStudySession(student.id, sessionId);
  return sendSuccess(res, "Study session marked completed", { session });
});

export const getNotifications = asyncHandler(async (req: Request, res: Response) => {
  const student = await requireStudentProfile(req);
  const notifications = await getUserNotifications(student.user_id);
  return sendSuccess(res, "Notifications retrieved successfully", { notifications });
});

export const readNotification = asyncHandler(async (req: Request, res: Response) => {
  const student = await requireStudentProfile(req);
  const notificationId = parsePositiveId(req.params.notificationId, "notificationId");
  const updated = await markNotificationAsRead(student.user_id, notificationId);
  if (!updated) throw new AppError("Notification not found", 404);
  return sendSuccess(res, "Notification marked as read", { notificationId });
});

export const readAllNotifications = asyncHandler(async (req: Request, res: Response) => {
  const student = await requireStudentProfile(req);
  const count = await markAllNotificationsAsRead(student.user_id);
  return sendSuccess(res, "All notifications marked as read", { updatedCount: count });
});

export const getResources = asyncHandler(async (req: Request, res: Response) => {
  const student = await requireStudentProfile(req);
  const resources = await getStudentResources(student.id);
  return sendSuccess(res, "Learning resources retrieved successfully", { resources });
});

export const bookmarkResource = asyncHandler(async (req: Request, res: Response) => {
  const student = await requireStudentProfile(req);
  const resourceId = parsePositiveId(req.params.resourceId, "resourceId");
  const result = await toggleStudentResourceBookmark(student.id, resourceId);
  return sendSuccess(res, "Resource bookmark updated", result);
});

export const getAchievements = asyncHandler(async (req: Request, res: Response) => {
  const student = await requireStudentProfile(req);
  const achievements = await getStudentAchievements(student.id);
  return sendSuccess(res, "Student achievements retrieved successfully", { achievements });
});

export const requestMeeting = asyncHandler(async (req: Request, res: Response) => {
  const student = await requireStudentProfile(req);
  const parsed = requestMeetingSchema.parse(req.body);
  const result = await requestStudentMentorMeeting(student, parsed);
  return sendSuccess(res, "Mentor meeting requested successfully", result, 201);
});
