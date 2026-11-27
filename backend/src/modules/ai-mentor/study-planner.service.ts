import { query, withTransaction } from "../../../database/pool";
import { logActivity } from "../../repositories/activityRepository";
import { AppError } from "../../utils/response";
import type { ApprovePlanInput, StructuredStudyPlanOutput } from "./ai-mentor.validator";

export async function createProposedStudyPlan(params: {
  studentId: number;
  conversationId?: number | null;
  dailyHours: number;
  plan: StructuredStudyPlanOutput;
}) {
  const res = await query<{
    id: number;
    summary: string;
    priorities_json: unknown;
    weekly_plan_json: unknown;
    next_actions_json: unknown;
    daily_hours: string;
    status: "Proposed" | "Approved" | "Rejected";
    created_at: Date;
  }>(
    `
    INSERT INTO ai_study_plan_proposals (
      student_id, conversation_id, summary, priorities_json, weekly_plan_json, next_actions_json, daily_hours, status
    )
    VALUES ($1, $2, $3, $4::jsonb, $5::jsonb, $6::jsonb, $7, 'Proposed')
    RETURNING id, summary, priorities_json, weekly_plan_json, next_actions_json, daily_hours, status, created_at
    `,
    [
      params.studentId,
      params.conversationId ?? null,
      params.plan.summary,
      JSON.stringify(params.plan.priorities),
      JSON.stringify(params.plan.weeklyPlan),
      JSON.stringify(params.plan.nextActions),
      params.dailyHours,
    ]
  );

  const row = res.rows[0];
  return {
    id: row.id,
    summary: row.summary,
    priorities: row.priorities_json as StructuredStudyPlanOutput["priorities"],
    weeklyPlan: row.weekly_plan_json as StructuredStudyPlanOutput["weeklyPlan"],
    nextActions: row.next_actions_json as StructuredStudyPlanOutput["nextActions"],
    dailyHours: Number(row.daily_hours),
    status: row.status,
    createdAt: row.created_at,
  };
}

export async function listStudentPlanProposals(studentId: number) {
  const res = await query<{
    id: number;
    summary: string;
    priorities_json: unknown;
    weekly_plan_json: unknown;
    next_actions_json: unknown;
    daily_hours: string;
    status: "Proposed" | "Approved" | "Rejected";
    approved_at: Date | null;
    created_at: Date;
  }>(
    `
    SELECT id, summary, priorities_json, weekly_plan_json, next_actions_json, daily_hours, status, approved_at, created_at
    FROM ai_study_plan_proposals
    WHERE student_id = $1
    ORDER BY created_at DESC, id DESC
    LIMIT 6
    `,
    [studentId]
  );

  return res.rows.map((r) => ({
    id: r.id,
    summary: r.summary,
    priorities: r.priorities_json as StructuredStudyPlanOutput["priorities"],
    weeklyPlan: r.weekly_plan_json as StructuredStudyPlanOutput["weeklyPlan"],
    nextActions: r.next_actions_json as StructuredStudyPlanOutput["nextActions"],
    dailyHours: Number(r.daily_hours),
    status: r.status,
    approvedAt: r.approved_at,
    createdAt: r.created_at,
  }));
}

export async function approveProposedStudyPlan(params: {
  studentId: number;
  userId: number;
  loginId: string;
  input: ApprovePlanInput;
}) {
  return withTransaction(async (client) => {
    const proposalRes = await client.query<{
      id: number;
      student_id: number;
      summary: string;
      weekly_plan_json: StructuredStudyPlanOutput["weeklyPlan"];
      next_actions_json: string[];
      daily_hours: string;
      status: string;
    }>(
      `
      SELECT id, student_id, summary, weekly_plan_json, next_actions_json, daily_hours, status
      FROM ai_study_plan_proposals
      WHERE id = $1 AND student_id = $2
      LIMIT 1
      `,
      [params.input.proposalId, params.studentId]
    );

    if ((proposalRes.rowCount ?? 0) === 0) {
      throw new AppError("Study plan proposal not found for your account", 404);
    }

    const proposal = proposalRes.rows[0];
    if (proposal.status === "Approved") {
      throw new AppError("This AI study plan has already been approved and saved.", 409);
    }

    const subjectsRes = await client.query<{ id: number; name: string; code: string }>(
      `
      SELECT s.id, s.name, s.code
      FROM student_subjects ss
      INNER JOIN subjects s ON s.id = ss.subject_id
      WHERE ss.student_id = $1
      `,
      [params.studentId]
    );
    const enrolledSubjects = subjectsRes.rows;

    const findSubjectId = (label: string): number | null => {
      const q = label.toLowerCase();
      const hit = enrolledSubjects.find(
        (sub) =>
          sub.name.toLowerCase() === q ||
          sub.code.toLowerCase() === q ||
          sub.name.toLowerCase().includes(q) ||
          q.includes(sub.name.toLowerCase()) ||
          q.includes(sub.code.toLowerCase())
      );
      return hit?.id ?? null;
    };

    let sessionsSaved = 0;
    let tasksSaved = 0;

    if (params.input.saveSessions) {
      const weeklyTarget = Math.max(5, Math.min(60, Math.round(Number(proposal.daily_hours) * 7)));
      const planRes = await client.query<{ id: number }>(
        `
        INSERT INTO study_plans (student_id, title, weekly_target_hours, focus_window)
        VALUES ($1, 'AI Mentor Approved Weekly Plan', $2, 'Afternoon (2:00 PM - 6:00 PM)')
        ON CONFLICT (student_id) DO UPDATE SET
          weekly_target_hours = EXCLUDED.weekly_target_hours
        RETURNING id
        `,
        [params.studentId, weeklyTarget]
      );
      const studyPlanId = planRes.rows[0].id;

      if (params.input.replaceUpcomingSessions) {
        await client.query(
          `
          DELETE FROM study_sessions
          WHERE student_id = $1 AND status = 'Scheduled'
          `,
          [params.studentId]
        );
      }

      const dayBlocks = proposal.weekly_plan_json ?? [];
      for (let dIdx = 0; dIdx < dayBlocks.length; dIdx++) {
        const dayBlock = dayBlocks[dIdx];
        const bucket: "Today" | "This Week" | "Upcoming" =
          dIdx === 0 ? "Today" : dIdx <= 4 ? "This Week" : "Upcoming";

        for (const task of dayBlock.tasks.slice(0, 3)) {
          if (sessionsSaved >= 14) break;
          const subjectId = findSubjectId(task.subject);
          await client.query(
            `
            INSERT INTO study_sessions (
              study_plan_id, student_id, subject_id, session_time, duration, activity, reason, session_bucket, status
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'Scheduled')
            `,
            [
              studyPlanId,
              params.studentId,
              subjectId,
              `${dayBlock.day} Focus Block`,
              `${task.durationMinutes} mins`,
              task.activity.slice(0, 175),
              `Approved from AI Study Plan #${proposal.id}`,
              bucket,
            ]
          );
          sessionsSaved += 1;
        }
      }
    }

    if (params.input.saveTasks) {
      const actions = (proposal.next_actions_json ?? []).slice(0, 4);
      for (const action of actions) {
        const subjectId = findSubjectId(action);
        await client.query(
          `
          INSERT INTO tasks (
            student_id, subject_id, title, description, due_label, priority, status, progress, effort
          )
          VALUES ($1, $2, $3, $4, 'This Week', 'High', 'Pending', 0, '1 hour')
          `,
          [
            params.studentId,
            subjectId,
            action.slice(0, 175),
            `Created from approved AI Mentor study plan (#${proposal.id}).`,
          ]
        );
        tasksSaved += 1;
      }
    }

    await client.query(
      `
      UPDATE ai_study_plan_proposals
      SET status = 'Approved', approved_at = NOW()
      WHERE id = $1 AND student_id = $2
      `,
      [proposal.id, params.studentId]
    );

    await logActivity(
      {
        actorUserId: params.userId,
        actorLoginId: params.loginId,
        action: "APPROVE_AI_STUDY_PLAN",
        resourceType: "StudyPlanProposal",
        resourceId: String(proposal.id),
        details: `Saved ${sessionsSaved} study session(s) and ${tasksSaved} task(s) to student workspace`,
      },
      client
    );

    return {
      proposalId: proposal.id,
      status: "Approved" as const,
      sessionsSaved,
      tasksSaved,
    };
  });
}
