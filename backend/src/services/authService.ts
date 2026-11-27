import bcrypt from "bcrypt";
import { logActivity } from "../repositories/activityRepository";
import {
  createUserSession,
  findUserForAuthByLoginId,
  getUserProfileContext,
  revokeUserSession,
} from "../repositories/userRepository";
import type { AuthenticatedUser } from "../types";
import { generateTokenId, parseDurationToMs, signAuthToken } from "../utils/jwt";
import { AppError } from "../utils/response";
import { env } from "../config/env";

export async function loginWithCredentials(loginId: string, password: string) {
  const user = await findUserForAuthByLoginId(loginId);

  if (!user || !user.is_active) {
    throw new AppError("Invalid login ID or password", 401);
  }

  const passwordMatches = await bcrypt.compare(password, user.password_hash);
  if (!passwordMatches) {
    await logActivity({
      actorUserId: user.id,
      actorLoginId: user.login_id,
      action: "LOGIN",
      resourceType: "Session",
      details: "Failed login attempt",
      status: "Failed",
    });
    throw new AppError("Invalid login ID or password", 401);
  }

  const jti = generateTokenId();
  const expiresAt = new Date(Date.now() + parseDurationToMs(env.JWT_EXPIRES_IN));

  await createUserSession(user.id, jti, expiresAt);

  const token = signAuthToken({
    sub: user.id,
    role: user.role,
    jti,
  });

  await logActivity({
    actorUserId: user.id,
    actorLoginId: user.login_id,
    action: "LOGIN",
    resourceType: "Session",
    details: `${user.role} signed in`,
    status: "Success",
  });

  const profile = await getUserProfileContext(user.id, user.role);

  return {
    token,
    user: {
      id: user.id,
      loginId: user.login_id,
      email: user.email,
      fullName: user.full_name,
      role: user.role,
      profile,
    },
  };
}

export async function logoutAuthenticatedUser(user: AuthenticatedUser) {
  await revokeUserSession(user.jti);
  await logActivity({
    actorUserId: user.id,
    actorLoginId: user.loginId,
    action: "LOGOUT",
    resourceType: "Session",
    details: "User logged out",
    status: "Success",
  });
}

export async function getAuthenticatedUserDetails(user: AuthenticatedUser) {
  const profile = await getUserProfileContext(user.id, user.role);
  return {
    id: user.id,
    loginId: user.loginId,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    profile,
  };
}
