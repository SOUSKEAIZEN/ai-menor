export type UserRole = "STUDENT" | "MENTOR" | "ADMIN";

export interface AuthenticatedUser {
  id: number;
  loginId: string;
  email: string | null;
  fullName: string;
  role: UserRole;
  jti: string;
}

export interface JwtSessionPayload {
  sub: number;
  role: UserRole;
  jti: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}
