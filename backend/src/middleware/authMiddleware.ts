import type { NextFunction, Request, Response } from "express";
import { findActiveSessionUser } from "../repositories/userRepository";
import type { UserRole } from "../types";
import { AUTH_COOKIE_NAME, verifyAuthToken } from "../utils/jwt";
import { sendError } from "../utils/response";

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = req.cookies?.[AUTH_COOKIE_NAME];
    if (!token || typeof token !== "string") {
      sendError(res, "Unauthorized access", 401);
      return;
    }

    const payload = verifyAuthToken(token);
    const sessionUser = await findActiveSessionUser(payload.jti, payload.sub);
    if (!sessionUser) {
      sendError(res, "Session expired or invalid", 401);
      return;
    }

    req.user = sessionUser;
    next();
  } catch {
    sendError(res, "Unauthorized access", 401);
  }
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendError(res, "Unauthorized access", 401);
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      sendError(res, "Forbidden: insufficient permissions", 403);
      return;
    }
    next();
  };
}
