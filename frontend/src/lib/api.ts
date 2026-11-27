export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api/v1";

export type UserRole = "STUDENT" | "MENTOR" | "ADMIN";

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export class ApiError extends Error {
  public readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
      credentials: "include",
    });
  } catch {
    throw new ApiError(
      "Unable to reach the server. Please verify the backend is running.",
      0
    );
  }

  let json: ApiEnvelope<T> | null = null;
  try {
    json = (await response.json()) as ApiEnvelope<T>;
  } catch {
    json = null;
  }

  if (!response.ok || !json?.success) {
    throw new ApiError(
      json?.message || `Request failed with status ${response.status}`,
      response.status
    );
  }

  return json.data;
}

export interface AuthSessionUser {
  id: number;
  loginId: string;
  email: string | null;
  fullName: string;
  role: UserRole;
  profile: Record<string, unknown> | null;
}

export function getDashboardPathForRole(role: UserRole): string {
  switch (role) {
    case "STUDENT":
      return "/student/dashboard";
    case "MENTOR":
      return "/mentor/dashboard";
    case "ADMIN":
      return "/admin/dashboard";
  }
}

export const authApi = {
  login: (loginId: string, password: string) =>
    apiRequest<{ user: AuthSessionUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ loginId, password }),
    }),
  logout: () =>
    apiRequest<null>("/auth/logout", {
      method: "POST",
    }),
  me: () => apiRequest<{ user: AuthSessionUser }>("/auth/me"),
};
