import type { Request, Response } from "express";
import {
  createMentorIntervention,
  createMentorMeeting,
  createMentorReview,
  ensureMentorAssignedToStudent,
  findMentorByUserId,
  getMentorAnalytics,
  getMentorMeetings,
  getMentorOverview,
  getMentorStudentProfile,
  getMentorStudents,
  updateMentorIntervention,
} from "../repositories/mentorRepository";
import {
  getStudentAchievements,
  getStudentAttendance,
  getStudentGoals,
  getStudentSemestersAndResults,
  getStudentTasks,
} from "../repositories/studentRepository";
import { parsePagination } from "../utils/pagination";
import { AppError, asyncHandler, sendSuccess } from "../utils/response";
import {
  createFollowUpSchema,
  createInterventionSchema,
  createMeetingSchema,
  createReviewSchema,
  updateInterventionSchema,
} from "../validators/mentorValidator";

async function requireMentorProfile(req: Request) {
  if (!req.user) throw new AppError("Unauthorized access", 401);
  const mentor = await findMentorByUserId(req.user.id);
  if (!mentor) throw new AppError("Mentor profile not found", 404);
  return { user: req.user, mentor };
}

function parsePositiveId(value: string | string[] | undefined, label: string): number {
  const raw = Array.isArray(value) ? value[0] : value;
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) {
    throw new AppError(`Invalid ${label}`, 400);
  }
  return num;
}

export const getOverview = asyncHandler(async (req: Request, res: Response) => {
  const { mentor } = await requireMentorProfile(req);
  const data = await getMentorOverview(mentor.id);
  return sendSuccess(res, "Mentor overview retrieved successfully", data);
});

export const getStudents = asyncHandler(async (req: Request, res: Response) => {
  const { mentor } = await requireMentorProfile(req);
  const { page, limit, offset } = parsePagination(req.query as Record<string, unknown>, 20);
  const search = typeof req.query.search === "string" ? req.query.search : undefined;
  const status = typeof req.query.status === "string" ? req.query.status : undefined;

  const result = await getMentorStudents(mentor.id, { search, status, limit, offset });
  return sendSuccess(res, "Assigned students retrieved successfully", {
    ...result,
    page,
    limit,
  });
});

export const getStudentById = asyncHandler(async (req: Request, res: Response) => {
  const { mentor } = await requireMentorProfile(req);
  const studentId = parsePositiveId(req.params.studentId, "studentId");
  const detail = await getMentorStudentProfile(mentor.id, studentId);
  return sendSuccess(res, "Student profile retrieved successfully", detail);
});

export const getStudentResults = asyncHandler(async (req: Request, res: Response) => {
  const { mentor } = await requireMentorProfile(req);
  const studentId = parsePositiveId(req.params.studentId, "studentId");
  await ensureMentorAssignedToStudent(mentor.id, studentId);
  const results = await getStudentSemestersAndResults(studentId);
  return sendSuccess(res, "Student results retrieved successfully", results);
});

export const getStudentAttendanceById = asyncHandler(async (req: Request, res: Response) => {
  const { mentor } = await requireMentorProfile(req);
  const studentId = parsePositiveId(req.params.studentId, "studentId");
  await ensureMentorAssignedToStudent(mentor.id, studentId);
  const records = await getStudentAttendance(studentId);
  return sendSuccess(res, "Student attendance retrieved successfully", { records });
});

export const getStudentProgressById = asyncHandler(async (req: Request, res: Response) => {
  const { mentor } = await requireMentorProfile(req);
  const studentId = parsePositiveId(req.params.studentId, "studentId");
  await ensureMentorAssignedToStudent(mentor.id, studentId);

  const [academic, goals, tasks, achievements] = await Promise.all([
    getStudentSemestersAndResults(studentId),
    getStudentGoals(studentId),
    getStudentTasks(studentId),
    getStudentAchievements(studentId),
  ]);

  return sendSuccess(res, "Student progress retrieved successfully", {
    academic,
    goals,
    tasks,
    achievements,
  });
});

export const addStudentReview = asyncHandler(async (req: Request, res: Response) => {
  const { user, mentor } = await requireMentorProfile(req);
  const studentId = parsePositiveId(req.params.studentId, "studentId");
  const parsed = createReviewSchema.parse(req.body);
  const created = await createMentorReview(mentor.id, user.id, user.loginId, studentId, parsed);
  return sendSuccess(res, "Mentor review saved successfully", created, 201);
});

export const addStudentIntervention = asyncHandler(async (req: Request, res: Response) => {
  const { user, mentor } = await requireMentorProfile(req);
  const studentId = parsePositiveId(req.params.studentId, "studentId");
  const parsed = createInterventionSchema.parse(req.body);
  const created = await createMentorIntervention(mentor.id, user.id, user.loginId, studentId, parsed);
  return sendSuccess(res, "Intervention created successfully", created, 201);
});

export const patchIntervention = asyncHandler(async (req: Request, res: Response) => {
  const { mentor } = await requireMentorProfile(req);
  const interventionId = parsePositiveId(req.params.interventionId, "interventionId");
  const parsed = updateInterventionSchema.parse(req.body);
  const updated = await updateMentorIntervention(mentor.id, interventionId, parsed);
  return sendSuccess(res, "Intervention updated successfully", updated);
});

export const addStudentFollowUp = asyncHandler(async (req: Request, res: Response) => {
  const { user, mentor } = await requireMentorProfile(req);
  const studentId = parsePositiveId(req.params.studentId, "studentId");
  const parsed = createFollowUpSchema.parse(req.body);
  const created = await createMentorIntervention(mentor.id, user.id, user.loginId, studentId, {
    interventionType: parsed.interventionType,
    title: parsed.title,
    evidence: "Mentor scheduled follow-up task",
    actionTaken: parsed.followUpTask,
    followUpTask: parsed.followUpTask,
    followUpDue: parsed.followUpDue,
  });
  return sendSuccess(res, "Follow-up created successfully", created, 201);
});

export const getMeetings = asyncHandler(async (req: Request, res: Response) => {
  const { mentor } = await requireMentorProfile(req);
  const meetings = await getMentorMeetings(mentor.id);
  return sendSuccess(res, "Mentor meetings retrieved successfully", { meetings });
});

export const addMeeting = asyncHandler(async (req: Request, res: Response) => {
  const { user, mentor } = await requireMentorProfile(req);
  const parsed = createMeetingSchema.parse(req.body);
  const meeting = await createMentorMeeting(mentor.id, user.id, user.loginId, parsed);
  return sendSuccess(res, "Meeting scheduled successfully", meeting, 201);
});

export const getAnalytics = asyncHandler(async (req: Request, res: Response) => {
  const { mentor } = await requireMentorProfile(req);
  const analytics = await getMentorAnalytics(mentor.id);
  return sendSuccess(res, "Mentor analytics retrieved successfully", analytics);
});
