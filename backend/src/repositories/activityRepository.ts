import type { PoolClient } from "pg";
import { query } from "../../database/pool";

export interface ActivityLogInput {
  actorUserId: number | null;
  actorLoginId: string;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  details?: string | null;
  status?: "Success" | "Failed";
}

export async function logActivity(
  input: ActivityLogInput,
  client?: PoolClient
): Promise<void> {
  const sql = `
    INSERT INTO activity_logs (actor_user_id, actor_login_id, action, resource_type, resource_id, details, status)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
  `;
  const params = [
    input.actorUserId,
    input.actorLoginId,
    input.action,
    input.resourceType,
    input.resourceId ?? null,
    input.details ?? null,
    input.status ?? "Success",
  ];
  if (client) {
    await client.query(sql, params);
    return;
  }
  await query(sql, params);
}
