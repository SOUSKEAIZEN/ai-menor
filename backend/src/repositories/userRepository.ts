import { query, withTransaction } from "../../database/pool";
import type { AuthenticatedUser, UserRole } from "../types";

export interface UserCredentialRow {
  id: number;
  login_id: string;
  email: string | null;
  password_hash: string;
  full_name: string;
  role: UserRole;
  is_active: boolean;
}

export async function findUserForAuthByLoginId(
  loginId: string
): Promise<UserCredentialRow | null> {
  const result = await query<UserCredentialRow>(
    `
    SELECT id, login_id, email, password_hash, full_name, role, is_active
    FROM users
    WHERE login_id = $1
    LIMIT 1
    `,
    [loginId]
  );
  return result.rows[0] ?? null;
}

export async function createUserSession(
  userId: number,
  jti: string,
  expiresAt: Date
): Promise<void> {
  await withTransaction(async (client) => {
    await client.query(
      `
      INSERT INTO user_sessions (user_id, jti, expires_at)
      VALUES ($1, $2, $3)
      `,
      [userId, jti, expiresAt]
    );
    await client.query(
      `
      UPDATE users
      SET last_login_at = NOW(), updated_at = NOW()
      WHERE id = $1
      `,
      [userId]
    );
  });
}

export async function findActiveSessionUser(
  jti: string,
  userId: number
): Promise<AuthenticatedUser | null> {
  const result = await query<{
    id: number;
    login_id: string;
    email: string | null;
    full_name: string;
    role: UserRole;
    jti: string;
  }>(
    `
    SELECT u.id, u.login_id, u.email, u.full_name, u.role, s.jti
    FROM user_sessions s
    INNER JOIN users u ON u.id = s.user_id
    WHERE s.jti = $1
      AND s.user_id = $2
      AND s.revoked_at IS NULL
      AND s.expires_at > NOW()
      AND u.is_active = TRUE
    LIMIT 1
    `,
    [jti, userId]
  );

  const row = result.rows[0];
  if (!row) return null;

  return {
    id: row.id,
    loginId: row.login_id,
    email: row.email,
    fullName: row.full_name,
    role: row.role,
    jti: row.jti,
  };
}

export async function revokeUserSession(jti: string): Promise<void> {
  await query(
    `
    UPDATE user_sessions
    SET revoked_at = NOW()
    WHERE jti = $1 AND revoked_at IS NULL
    `,
    [jti]
  );
}

export async function getUserProfileContext(userId: number, role: UserRole) {
  if (role === "STUDENT") {
    const res = await query(
      `
      SELECT sp.id AS student_profile_id, sp.student_code, sp.course, sp.branch,
             sp.current_semester, sp.academic_year, sp.enrollment_status,
             sp.overall_cgpa, sp.overall_attendance
      FROM student_profiles sp
      WHERE sp.user_id = $1
      LIMIT 1
      `,
      [userId]
    );
    return res.rows[0] ?? null;
  }

  if (role === "MENTOR") {
    const res = await query(
      `
      SELECT mp.id AS mentor_profile_id, mp.employee_code, mp.title, mp.department,
             mp.expertise, mp.availability, mp.office_location, mp.rating
      FROM mentor_profiles mp
      WHERE mp.user_id = $1
      LIMIT 1
      `,
      [userId]
    );
    return res.rows[0] ?? null;
  }

  const res = await query(
    `
    SELECT ap.id AS admin_profile_id, ap.employee_code, ap.title, ap.department
    FROM admin_profiles ap
    WHERE ap.user_id = $1
    LIMIT 1
    `,
    [userId]
  );
  return res.rows[0] ?? null;
}
