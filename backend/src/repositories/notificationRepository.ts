import type { PoolClient } from "pg";
import { query } from "../../database/pool";

export async function getUserNotifications(userId: number) {
  const result = await query<{
    id: number;
    title: string;
    message: string;
    type: "Alert" | "Message" | "Reminder";
    is_read: boolean;
    created_at: Date;
  }>(
    `
    SELECT id, title, message, type, is_read, created_at
    FROM notifications
    WHERE user_id = $1
    ORDER BY created_at DESC, id DESC
    `,
    [userId]
  );
  return result.rows;
}

export async function markNotificationAsRead(
  userId: number,
  notificationId: number
): Promise<boolean> {
  const result = await query(
    `
    UPDATE notifications
    SET is_read = TRUE
    WHERE id = $1 AND user_id = $2
    RETURNING id
    `,
    [notificationId, userId]
  );
  return (result.rowCount ?? 0) > 0;
}

export async function markAllNotificationsAsRead(userId: number): Promise<number> {
  const result = await query(
    `
    UPDATE notifications
    SET is_read = TRUE
    WHERE user_id = $1 AND is_read = FALSE
    `,
    [userId]
  );
  return result.rowCount ?? 0;
}

export async function createNotification(
  input: {
    userId: number;
    title: string;
    message: string;
    type: "Alert" | "Message" | "Reminder";
  },
  client?: PoolClient
): Promise<void> {
  const sql = `
    INSERT INTO notifications (user_id, title, message, type)
    VALUES ($1, $2, $3, $4)
  `;
  const params = [input.userId, input.title, input.message, input.type];
  if (client) {
    await client.query(sql, params);
    return;
  }
  await query(sql, params);
}
