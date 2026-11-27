import { query, withTransaction } from "../../../database/pool";
import { logActivity } from "../../repositories/activityRepository";
import { findStudentByUserId } from "../../repositories/studentRepository";
import { AppError } from "../../utils/response";
import {
  generatePersonalizedMentorReply,
  generateStructuredStudyPlanFromAi,
  getAiProviderStatus,
} from "./ai-provider.service";
import type {
  ApprovePlanInput,
  ChatRequestInput,
  StudyPlanRequestInput,
} from "./ai-mentor.validator";
import {
  buildStudentAiContext,
  detectCrossStudentAccessAttempt,
} from "./student-context.service";
import {
  approveProposedStudyPlan,
  createProposedStudyPlan,
  listStudentPlanProposals,
} from "./study-planner.service";

export async function getStudentRecommendationsOverview(userId: number) {
  const ctx = await buildStudentAiContext(userId);
  const providerStatus = getAiProviderStatus();

  return {
    providerStatus,
    studentSummary: ctx.promptContext.studentProfile,
    subjectPriorities: ctx.subjectPriorities,
    recommendations: ctx.recommendations,
    missedSessionsCount: ctx.promptContext.studyPlan.missedSessions.length,
    pendingTasksCount: ctx.promptContext.tasks.pendingCount,
    overdueTasksCount: ctx.promptContext.tasks.overdueCount,
    activeGoalsCount: ctx.promptContext.goals.filter((g) => g.status === "Active").length,
    dataSources: {
      academicMetrics: "PostgreSQL Academic Records",
      studyCoaching: providerStatus.configured
        ? `${providerStatus.provider} (${providerStatus.model})`
        : "Not Configured",
    },
  };
}

export async function getStudentAiHistory(userId: number, conversationId?: number) {
  const student = await findStudentByUserId(userId);
  if (!student) {
    throw new AppError("Authenticated student profile not found", 404);
  }

  const convsRes = await query<{
    id: number;
    title: string;
    mode: string;
    created_at: Date;
    updated_at: Date;
  }>(
    `
    SELECT id, title, mode, created_at, updated_at
    FROM ai_conversations
    WHERE student_id = $1
    ORDER BY updated_at DESC, id DESC
    LIMIT 20
    `,
    [student.id]
  );

  const activeConvId =
    conversationId && convsRes.rows.some((c) => c.id === conversationId)
      ? conversationId
      : conversationId
      ? null
      : convsRes.rows[0]?.id ?? null;

  if (conversationId && activeConvId === null) {
    throw new AppError("Conversation not found for your account", 404);
  }

  let messages: {
    id: number;
    conversationId: number;
    role: "user" | "assistant";
    content: string;
    mode: string;
    modelUsed: string | null;
    createdAt: Date;
  }[] = [];

  if (activeConvId !== null) {
    const msgsRes = await query<{
      id: number;
      conversation_id: number;
      role: "user" | "assistant";
      content: string;
      mode: string;
      model_used: string | null;
      created_at: Date;
    }>(
      `
      SELECT id, conversation_id, role, content, mode, model_used, created_at
      FROM ai_messages
      WHERE conversation_id = $1 AND student_id = $2
      ORDER BY created_at ASC, id ASC
      `,
      [activeConvId, student.id]
    );
    messages = msgsRes.rows.map((m) => ({
      id: m.id,
      conversationId: m.conversation_id,
      role: m.role,
      content: m.content,
      mode: m.mode,
      modelUsed: m.model_used,
      createdAt: m.created_at,
    }));
  }

  const proposals = await listStudentPlanProposals(student.id);

  return {
    providerStatus: getAiProviderStatus(),
    conversations: convsRes.rows.map((c) => ({
      id: c.id,
      title: c.title,
      mode: c.mode,
      createdAt: c.created_at,
      updatedAt: c.updated_at,
    })),
    activeConversationId: activeConvId,
    messages,
    planProposals: proposals,
  };
}

export async function deleteStudentAiConversation(userId: number, conversationId: number) {
  const student = await findStudentByUserId(userId);
  if (!student) {
    throw new AppError("Authenticated student profile not found", 404);
  }

  const deleted = await query<{ id: number }>(
    `DELETE FROM ai_conversations WHERE id = $1 AND student_id = $2 RETURNING id`,
    [conversationId, student.id]
  );

  if ((deleted.rowCount ?? 0) === 0) {
    throw new AppError("Conversation not found for your account", 404);
  }

  return { deletedConversationId: conversationId };
}

export async function sendAiMentorChat(userId: number, input: ChatRequestInput) {
  const ctx = await buildStudentAiContext(userId);

  if (detectCrossStudentAccessAttempt(input.message, ctx.loginId)) {
    await logActivity({
      actorUserId: ctx.userId,
      actorLoginId: ctx.loginId,
      action: "AI_PRIVACY_BLOCK",
      resourceType: "AIMentor",
      details: "Blocked request attempting to access another student's private academic records",
      status: "Failed",
    });
    throw new AppError(
      "Privacy guard: AI Mentor can only access your own authenticated academic records. Viewing or comparing another student's private data is strictly prohibited.",
      403
    );
  }

  let recentHistory: { role: "user" | "assistant"; content: string }[] = [];
  if (input.conversationId) {
    const ownedRes = await query<{ id: number }>(
      `SELECT id FROM ai_conversations WHERE id = $1 AND student_id = $2 LIMIT 1`,
      [input.conversationId, ctx.studentId]
    );
    if ((ownedRes.rowCount ?? 0) === 0) {
      throw new AppError("Conversation not found for your account", 404);
    }

    const histRes = await query<{ role: "user" | "assistant"; content: string }>(
      `
      SELECT role, content
      FROM ai_messages
      WHERE conversation_id = $1 AND student_id = $2
      ORDER BY created_at DESC, id DESC
      LIMIT 8
      `,
      [input.conversationId, ctx.studentId]
    );
    recentHistory = histRes.rows.reverse();
  }

  const { reply, modelUsed } = await generatePersonalizedMentorReply({
    mode: input.mode,
    userMessage: input.message,
    studentContext: ctx.promptContext,
    recentHistory,
    dailyHours: input.dailyHours,
  });

  const saved = await withTransaction(async (client) => {
    let convId = input.conversationId ?? null;
    if (convId === null) {
      const title =
        input.message.length > 64 ? `${input.message.slice(0, 61)}...` : input.message;
      const convRes = await client.query<{ id: number }>(
        `
        INSERT INTO ai_conversations (student_id, title, mode)
        VALUES ($1, $2, $3)
        RETURNING id
        `,
        [ctx.studentId, title, input.mode]
      );
      convId = convRes.rows[0].id;
    } else {
      await client.query(
        `UPDATE ai_conversations SET mode = $1, updated_at = NOW() WHERE id = $2 AND student_id = $3`,
        [input.mode, convId, ctx.studentId]
      );
    }

    const userMsgRes = await client.query<{ id: number; created_at: Date }>(
      `
      INSERT INTO ai_messages (conversation_id, student_id, role, content, mode)
      VALUES ($1, $2, 'user', $3, $4)
      RETURNING id, created_at
      `,
      [convId, ctx.studentId, input.message, input.mode]
    );

    const aiMsgRes = await client.query<{ id: number; created_at: Date }>(
      `
      INSERT INTO ai_messages (conversation_id, student_id, role, content, mode, model_used)
      VALUES ($1, $2, 'assistant', $3, $4, $5)
      RETURNING id, created_at
      `,
      [convId, ctx.studentId, reply, input.mode, modelUsed]
    );

    await logActivity(
      {
        actorUserId: ctx.userId,
        actorLoginId: ctx.loginId,
        action: "AI_MENTOR_CHAT",
        resourceType: "AIConversation",
        resourceId: String(convId),
        details: `Mode: ${input.mode} via ${modelUsed}`,
      },
      client
    );

    return {
      conversationId: convId,
      userMessage: {
        id: userMsgRes.rows[0].id,
        conversationId: convId,
        role: "user" as const,
        content: input.message,
        mode: input.mode,
        modelUsed: null,
        createdAt: userMsgRes.rows[0].created_at,
      },
      assistantMessage: {
        id: aiMsgRes.rows[0].id,
        conversationId: convId,
        role: "assistant" as const,
        content: reply,
        mode: input.mode,
        modelUsed,
        createdAt: aiMsgRes.rows[0].created_at,
      },
    };
  });

  return {
    ...saved,
    dataSources: {
      studentContext: "PostgreSQL Academic Records",
      aiResponse: `AI Generated (${modelUsed})`,
    },
  };
}

export async function generateAiStudyPlanProposal(
  userId: number,
  input: StudyPlanRequestInput
) {
  const ctx = await buildStudentAiContext(userId);

  if (
    input.focusGoal &&
    detectCrossStudentAccessAttempt(input.focusGoal, ctx.loginId)
  ) {
    throw new AppError(
      "Privacy guard: Study planning only uses your own authenticated academic records.",
      403
    );
  }

  if (input.conversationId) {
    const ownedRes = await query<{ id: number }>(
      `SELECT id FROM ai_conversations WHERE id = $1 AND student_id = $2 LIMIT 1`,
      [input.conversationId, ctx.studentId]
    );
    if ((ownedRes.rowCount ?? 0) === 0) {
      throw new AppError("Conversation not found for your account", 404);
    }
  }

  const { plan, modelUsed } = await generateStructuredStudyPlanFromAi({
    studentContext: ctx.promptContext,
    dailyHours: input.dailyHours,
    focusGoal: input.focusGoal,
    examWindow: input.examWindow,
    includeMissedReschedule: input.includeMissedReschedule,
  });

  const proposal = await createProposedStudyPlan({
    studentId: ctx.studentId,
    conversationId: input.conversationId ?? null,
    dailyHours: input.dailyHours,
    plan,
  });

  await logActivity({
    actorUserId: ctx.userId,
    actorLoginId: ctx.loginId,
    action: "GENERATE_AI_STUDY_PLAN",
    resourceType: "StudyPlanProposal",
    resourceId: String(proposal.id),
    details: `Proposed ${plan.weeklyPlan.length}-day plan (${input.dailyHours}h/day) via ${modelUsed}`,
  });

  return {
    proposal,
    modelUsed,
    sourceLabel: "AI Generated Proposal (Review before saving to PostgreSQL)",
  };
}

export async function approveAiStudyPlan(userId: number, input: ApprovePlanInput) {
  const student = await findStudentByUserId(userId);
  if (!student) {
    throw new AppError("Authenticated student profile not found", 404);
  }

  return approveProposedStudyPlan({
    studentId: student.id,
    userId: student.user_id,
    loginId: student.login_id,
    input,
  });
}
