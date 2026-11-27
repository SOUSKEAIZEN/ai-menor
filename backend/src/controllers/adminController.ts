import type { Request, Response } from "express";
import {
  getAdminAcademicStructure,
  getAdminActivityLogs,
  getAdminAnalytics,
  getAdminAnnouncements,
  getAdminAttendanceStats,
  getAdminMentors,
  getAdminOverview,
  getAdminStudentById,
  getAdminStudents,
} from "../repositories/adminRepository";
import { parsePagination } from "../utils/pagination";
import { AppError, asyncHandler, sendError, sendSuccess } from "../utils/response";

function parsePositiveId(value: string | string[] | undefined, label: string): number {
  const raw = Array.isArray(value) ? value[0] : value;
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) {
    throw new AppError(`Invalid ${label}`, 400);
  }
  return num;
}

export const getOverview = asyncHandler(async (_req: Request, res: Response) => {
  const overview = await getAdminOverview();
  return sendSuccess(res, "Admin overview retrieved successfully", overview);
});

export const getStudents = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, offset } = parsePagination(req.query as Record<string, unknown>, 20);
  const search = typeof req.query.search === "string" ? req.query.search : undefined;
  const result = await getAdminStudents({ search, limit, offset });
  return sendSuccess(res, "Students retrieved successfully", {
    ...result,
    page,
    limit,
  });
});

export const getStudentById = asyncHandler(async (req: Request, res: Response) => {
  const studentId = parsePositiveId(req.params.studentId, "studentId");
  const detail = await getAdminStudentById(studentId);
  return sendSuccess(res, "Student detail retrieved successfully", detail);
});

export const getMentors = asyncHandler(async (_req: Request, res: Response) => {
  const mentors = await getAdminMentors();
  return sendSuccess(res, "Mentors retrieved successfully", { mentors });
});

export const getAcademic = asyncHandler(async (_req: Request, res: Response) => {
  const academic = await getAdminAcademicStructure();
  return sendSuccess(res, "Academic structure retrieved successfully", academic);
});

export const getAnalytics = asyncHandler(async (_req: Request, res: Response) => {
  const analytics = await getAdminAnalytics();
  return sendSuccess(res, "Institutional analytics retrieved successfully", analytics);
});

export const getAttendance = asyncHandler(async (_req: Request, res: Response) => {
  const attendance = await getAdminAttendanceStats();
  return sendSuccess(res, "Attendance statistics retrieved successfully", attendance);
});

export const getActivityLogs = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, offset } = parsePagination(req.query as Record<string, unknown>, 25);
  const search = typeof req.query.search === "string" ? req.query.search : undefined;
  const action = typeof req.query.action === "string" ? req.query.action : undefined;
  const logs = await getAdminActivityLogs({ search, action, limit, offset });
  return sendSuccess(res, "Activity logs retrieved successfully", {
    ...logs,
    page,
    limit,
  });
});

export const getAnnouncements = asyncHandler(async (_req: Request, res: Response) => {
  const announcements = await getAdminAnnouncements();
  return sendSuccess(res, "Announcements retrieved successfully", { announcements });
});

export const userCreationDisabled = asyncHandler(async (_req: Request, res: Response) => {
  return sendError(
    res,
    "Creating additional users is disabled in demo mode (Coming Soon)",
    403
  );
});
