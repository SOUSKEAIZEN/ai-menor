import type { Request, Response } from "express";
import {
  getAuthenticatedUserDetails,
  loginWithCredentials,
  logoutAuthenticatedUser,
} from "../services/authService";
import { AUTH_COOKIE_NAME, getAuthCookieOptions, getClearCookieOptions } from "../utils/jwt";
import { asyncHandler, sendError, sendSuccess } from "../utils/response";
import { loginSchema } from "../validators/authValidator";

export const login = asyncHandler(async (req: Request, res: Response) => {
  const parsed = loginSchema.parse(req.body);
  const { token, user } = await loginWithCredentials(parsed.loginId, parsed.password);

  res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());
  return sendSuccess(res, "Login successful", { user });
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  if (req.user) {
    await logoutAuthenticatedUser(req.user);
  }
  res.clearCookie(AUTH_COOKIE_NAME, getClearCookieOptions());
  return sendSuccess(res, "Logged out successfully", null);
});

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    return sendError(res, "Unauthorized access", 401);
  }
  const user = await getAuthenticatedUserDetails(req.user);
  return sendSuccess(res, "Authenticated user retrieved", { user });
});

export const registrationDisabled = asyncHandler(async (_req: Request, res: Response) => {
  return sendError(res, "User registration is disabled in this version (Coming Soon)", 403);
});
