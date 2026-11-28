import { env } from "../../config/env";
import { AppError } from "../../utils/response";
import {
  structuredStudyPlanOutputSchema,
  type StructuredStudyPlanOutput,
} from "./ai-mentor.validator";

export interface AiProviderStatus {
  configured: boolean;
  provider: string;
  model: string | null;
  maxTokens: number;
  missingEnvVars: string[];
}

export function getAiProviderStatus(): AiProviderStatus {
  const missing: string[] = [];
  if (!env.AI_API_KEY || env.AI_API_KEY.trim().length === 0 || env.AI_API_KEY === "YOUR_AI_API_KEY") {
    missing.push("AI_API_KEY");
  }
  if (!env.AI_MODEL || env.AI_MODEL.trim().length === 0 || env.AI_MODEL === "YOUR_SUPPORTED_MODEL") {
    missing.push("AI_MODEL");
  }
  return {
    configured: missing.length === 0,
    provider: env.AI_PROVIDER,
    model: missing.includes("AI_MODEL") ? null : env.AI_MODEL!.trim(),
    maxTokens: env.AI_MAX_TOKENS,
    missingEnvVars: missing,
  };
}

function assertConfigured(): { apiKey: string; model: string } {
  const status = getAiProviderStatus();
  if (!status.configured || !env.AI_API_KEY || !env.AI_MODEL) {
    throw new AppError(
      `AI Mentor provider is not configured on the server. Set ${status.missingEnvVars.join(
        " and "
      )} in backend environment variables to enable live AI coaching.`,
      503
    );
  }
  return { apiKey: env.AI_API_KEY.trim(), model: env.AI_MODEL.trim() };
}

interface ChatCompletionMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

async function callOpenAiChat(
  messages: ChatCompletionMessage[],
  options?: { jsonMode?: boolean; maxTokens?: number }
): Promise<{ content: string; model: string }> {
  const { apiKey, model } = assertConfigured();

  let response: Response;
  try {
    response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.35,
        max_tokens: options?.maxTokens ?? env.AI_MAX_TOKENS,
        ...(options?.jsonMode ? { response_format: { type: "json_object" } } : {}),
      }),
      signal: AbortSignal.timeout(30000),
    });
  } catch (err) {
    if (err instanceof Error && err.name === "TimeoutError") {
      throw new AppError("AI provider request timed out. Please try again.", 504);
    }
    throw new AppError("Unable to reach the configured AI provider.", 502);
  }

  const rawText = await response.text();
  let parsed: {
    choices?: { message?: { content?: string | null } }[];
    model?: string;
    error?: { message?: string; code?: string };
  } | null = null;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    parsed = null;
  }

  if (!response.ok) {
    const code = parsed?.error?.code ?? "";
    if (response.status === 401) {
      throw new AppError("Configured AI_API_KEY was rejected by the AI provider.", 502);
    }
    if (response.status === 404 || code === "model_not_found") {
      throw new AppError(
        "Configured AI_MODEL is not supported or accessible by your AI provider account. Update AI_MODEL cleanly.",
        502
      );
    }
    if (response.status === 429) {
      throw new AppError("AI provider rate limit or quota exceeded. Please retry shortly.", 429);
    }
    throw new AppError(
      parsed?.error?.message
        ? `AI provider error (${response.status}): ${parsed.error.message.slice(0, 180)}`
        : `AI provider request failed with status ${response.status}.`,
      502
    );
  }

  const content = parsed?.choices?.[0]?.message?.content?.trim();
  if (!content) {
    throw new AppError("AI provider returned an empty response.", 502);
  }

  return { content, model: parsed?.model ?? model };
}

// ---------------------------------------------------------------------------
// Rule-based fallback engine — produces rich, data-driven responses without
// any external AI API key by analysing the student's PostgreSQL context JSON.
// ---------------------------------------------------------------------------

type StudentCtx = {
  studentName?: string;
  currentSemester?: number;
  cgpa?: number;
  sgpa?: number;
  currentSubjects?: { name: string; code: string; marks?: number | null; attendance?: number | null; credits?: number }[];
  subjectPriorities?: { name: string; code: string; priority: string; reason: string; recommendedHours: number; marks?: number | null; attendance?: number | null }[];
  recommendations?: { title: string; detail: string; priority: string; category: string }[];
  tasks?: { pendingCount?: number; overdueCount?: number; completedCount?: number; pendingItems?: { title: string; subject: string; priority: string; due?: string }[] };
  goals?: { title: string; progress: number; status: string; deadline?: string }[];
  studyPlan?: { weeklyTargetHours?: number; focusWindow?: string; missedSessions?: unknown[]; scheduledSessions?: { subject?: string; durationMinutes?: number; scheduledFor?: string }[] };
  achievements?: { title: string; category: string }[];
  weakestSubjectsAllSemesters?: { name: string; code: string; marks?: number; grade?: string; semester?: number }[];
  strongestSubjectsAllSemesters?: { name: string; code: string; marks?: number; grade?: string; semester?: number }[];
  mentorReviews?: { riskLevel: string; remarks?: string; recommendedActions?: string[] }[];
  strengths?: string[];
  improvementAreas?: { title: string; details?: string; priority?: string }[];
};

function buildRuleBasedReply(
  mode: string,
  userMessage: string,
  rawCtx: unknown
): string {
  const ctx = (rawCtx ?? {}) as StudentCtx;
  const name = ctx.studentName ?? "Student";
  const msg = userMessage.toLowerCase();

  // Helpers
  const pct = (v: number | null | undefined) =>
    v != null ? `${Number(v).toFixed(1)}%` : "N/A";
  const grade = (v: number | null | undefined) => {
    if (v == null) return "—";
    if (v >= 90) return "O (Outstanding)";
    if (v >= 80) return "A+ (Excellent)";
    if (v >= 70) return "A (Good)";
    if (v >= 60) return "B+ (Above Average)";
    if (v >= 50) return "B (Average)";
    if (v >= 40) return "C (Below Average)";
    return "F (Fail)";
  };

  const criticalSubjects = (ctx.subjectPriorities ?? []).filter((s) => s.priority === "critical");
  const highSubjects = (ctx.subjectPriorities ?? []).filter((s) => s.priority === "high");
  const weakSubjects = (ctx.currentSubjects ?? []).filter(
    (s) => s.marks != null && s.marks < 65
  );
  const lowAttendance = (ctx.currentSubjects ?? []).filter(
    (s) => s.attendance != null && s.attendance < 75
  );
  const overdueTasks = ctx.tasks?.overdueCount ?? 0;
  const pendingTasks = ctx.tasks?.pendingCount ?? 0;
  const cgpa = ctx.cgpa;
  const sgpa = ctx.sgpa;

  // ── ANALYZE ──────────────────────────────────────────────────────────────
  if (
    mode === "analyze" ||
    msg.includes("analyz") ||
    msg.includes("perform") ||
    msg.includes("overview") ||
    msg.includes("how am i doing")
  ) {
    const lines: string[] = [];
    lines.push(`## 📊 Performance Analysis — ${name}`);
    lines.push("");

    // GPA section
    lines.push("### 🎓 Academic Standing");
    if (cgpa != null)
      lines.push(`- **CGPA:** ${cgpa.toFixed(2)} — ${grade(cgpa * 10)}`);
    if (sgpa != null)
      lines.push(
        `- **Current Semester SGPA:** ${sgpa.toFixed(2)}${cgpa && sgpa < cgpa ? " ⚠️ (dropped from CGPA — needs attention)" : ""}`
      );
    if (!cgpa && !sgpa) lines.push("- Academic GPA data not yet available.");
    lines.push("");

    // Subject snapshot
    lines.push("### 📚 Subject Performance Snapshot");
    if (ctx.currentSubjects && ctx.currentSubjects.length > 0) {
      for (const s of ctx.currentSubjects) {
        const flag =
          s.marks != null && s.marks < 60
            ? "🔴"
            : s.marks != null && s.marks < 75
            ? "🟡"
            : "🟢";
        lines.push(
          `- ${flag} **${s.name}** (${s.code}): Marks ${pct(s.marks)}, Attendance ${pct(s.attendance)}`
        );
      }
    } else {
      lines.push("- No current semester subject data found.");
    }
    lines.push("");

    // Warnings
    if (criticalSubjects.length > 0) {
      lines.push("### 🚨 Critical Areas");
      for (const s of criticalSubjects) {
        lines.push(`- **${s.name}:** ${s.reason}`);
      }
      lines.push("");
    }

    // Task health
    lines.push("### ✅ Task Health");
    lines.push(`- Pending tasks: **${pendingTasks}** | Overdue: **${overdueTasks}**`);
    if (overdueTasks > 0)
      lines.push("  > ⚠️ Clear overdue tasks first — they affect your submission record.");
    lines.push("");

    // Strengths
    if (ctx.strengths && ctx.strengths.length > 0) {
      lines.push("### 💪 Your Strengths");
      for (const s of ctx.strengths.slice(0, 4))
        lines.push(`- ${s}`);
      lines.push("");
    }

    // Mentor risk level
    if (ctx.mentorReviews && ctx.mentorReviews.length > 0) {
      const latest = ctx.mentorReviews[0];
      const riskEmoji = latest.riskLevel === "High" ? "🔴" : latest.riskLevel === "Medium" ? "🟡" : "🟢";
      lines.push("### 🧑‍🏫 Latest Mentor Assessment");
      lines.push(`- Risk Level: ${riskEmoji} **${latest.riskLevel}**`);
      if (latest.remarks) lines.push(`- Remarks: *${latest.remarks}*`);
      if (latest.recommendedActions && latest.recommendedActions.length > 0) {
        lines.push("- Recommended Actions:");
        for (const a of latest.recommendedActions.slice(0, 3))
          lines.push(`  - ${a}`);
      }
    }

    return lines.join("\n");
  }

  // ── WEAK SUBJECTS ─────────────────────────────────────────────────────────
  if (
    msg.includes("weak") ||
    msg.includes("struggling") ||
    msg.includes("fail") ||
    msg.includes("low mark") ||
    msg.includes("bad subject")
  ) {
    const lines: string[] = [];
    lines.push(`## 🔍 Weak Subjects Analysis — ${name}`);
    lines.push("");

    if (weakSubjects.length === 0 && criticalSubjects.length === 0 && highSubjects.length === 0) {
      lines.push("✅ Great news! No subject currently falls below 65% marks. Keep up the momentum.");
    } else {
      if (criticalSubjects.length > 0) {
        lines.push("### 🚨 Critical — Immediate Action Required");
        for (const s of criticalSubjects) {
          lines.push(`- **${s.name}** (${s.code})`);
          lines.push(`  - Marks: ${pct(s.marks)}, Attendance: ${pct(s.attendance)}`);
          lines.push(`  - Reason: ${s.reason}`);
          lines.push(`  - Recommended focus: **${s.recommendedHours}h/week**`);
        }
        lines.push("");
      }

      if (highSubjects.length > 0) {
        lines.push("### ⚠️ High Priority — Needs Improvement");
        for (const s of highSubjects) {
          lines.push(`- **${s.name}** (${s.code}) — ${s.reason}`);
        }
        lines.push("");
      }

      if (lowAttendance.length > 0) {
        lines.push("### 📅 Attendance Below 75% (Risk of Detention)");
        for (const s of lowAttendance) {
          lines.push(`- **${s.name}**: ${pct(s.attendance)} attendance — attend every remaining class`);
        }
        lines.push("");
      }
    }

    // Historical weak subjects
    if (ctx.weakestSubjectsAllSemesters && ctx.weakestSubjectsAllSemesters.length > 0) {
      lines.push("### 📉 Historical Weak Subjects");
      for (const s of ctx.weakestSubjectsAllSemesters.slice(0, 3)) {
        lines.push(`- Sem ${s.semester}: **${s.name}** — ${pct(s.marks)} (${s.grade ?? ""})`);
      }
      lines.push("");
    }

    lines.push("### 💡 Improvement Tips");
    lines.push("- Allocate the most study time to critical subjects first.");
    lines.push("- Use past papers and worked examples rather than re-reading notes.");
    lines.push("- Ask your mentor to schedule a focused intervention session.");

    return lines.join("\n");
  }

  // ── CGPA / IMPROVE GPA ───────────────────────────────────────────────────
  if (
    msg.includes("cgpa") ||
    msg.includes("gpa") ||
    msg.includes("improve my grade") ||
    msg.includes("grade improvement")
  ) {
    const lines: string[] = [];
    lines.push(`## 📈 CGPA Improvement Plan — ${name}`);
    lines.push("");

    if (cgpa != null) {
      lines.push(`- **Current CGPA:** ${cgpa.toFixed(2)}`);
      const target =
        cgpa < 6 ? 7.0 : cgpa < 7 ? 7.5 : cgpa < 8 ? 8.5 : 9.0;
      lines.push(`- **Recommended Target:** ${target.toFixed(1)}`);
      const gap = target - cgpa;
      lines.push(`- **Gap to close:** ${gap.toFixed(2)} points`);
    }
    lines.push("");

    lines.push("### 🎯 Strategy to Improve CGPA");
    lines.push("1. **Fix critical subjects first** — a failed or low-grade subject drags CGPA heavily.");
    if (criticalSubjects.length > 0) {
      for (const s of criticalSubjects)
        lines.push(`   - ${s.name}: ${s.reason}`);
    }
    lines.push("2. **Target B+ and above in every high-priority subject.**");
    lines.push("3. **Attendance drives internal marks** — stay above 85% in all subjects.");
    lines.push("4. **Submit all assignments on time** — late submissions lose easy marks.");

    if (overdueTasks > 0) {
      lines.push(`5. ⚠️ You have **${overdueTasks} overdue task(s)** — resolve them immediately.`);
    }

    lines.push("");
    lines.push("### 📚 Subjects to Prioritise This Semester");
    const priorities = [...criticalSubjects, ...highSubjects];
    if (priorities.length > 0) {
      for (const s of priorities.slice(0, 5)) {
        lines.push(`- **${s.name}**: study ${s.recommendedHours}h/week, focus on weak areas`);
      }
    } else {
      lines.push("- All subjects are performing well. Maintain consistency!");
    }

    if (ctx.goals && ctx.goals.length > 0) {
      lines.push("");
      lines.push("### 🏆 Active Goals");
      for (const g of ctx.goals.slice(0, 3)) {
        const bar = "█".repeat(Math.round(g.progress / 10)) + "░".repeat(10 - Math.round(g.progress / 10));
        lines.push(`- **${g.title}** [${bar}] ${g.progress}% — ${g.status}`);
      }
    }

    return lines.join("\n");
  }

  // ── GROWTH / IMPROVEMENT ─────────────────────────────────────────────────
  if (
    msg.includes("growth") ||
    msg.includes("improve") ||
    msg.includes("get better") ||
    msg.includes("what should i work on") ||
    msg.includes("where should i improve") ||
    msg.includes("weakness")
  ) {
    const lines: string[] = [];
    lines.push(`## 🚀 Growth Roadmap — ${name}`);
    lines.push("");

    // Improvement areas from DB
    if (ctx.improvementAreas && ctx.improvementAreas.length > 0) {
      lines.push("### 🔧 Areas Flagged for Improvement (from your mentor records)");
      for (const a of ctx.improvementAreas.slice(0, 4)) {
        const icon = a.priority === "critical" ? "🚨" : a.priority === "high" ? "⚠️" : "📌";
        lines.push(`- ${icon} **${a.title}**`);
        if (a.details) lines.push(`  > ${a.details}`);
      }
      lines.push("");
    }

    // Strengths to build on
    if (ctx.strengths && ctx.strengths.length > 0) {
      lines.push("### 💪 Build on These Existing Strengths");
      for (const s of ctx.strengths.slice(0, 4)) lines.push(`- ✅ ${s}`);
      lines.push("");
    }

    // Task improvements
    lines.push("### ✅ Immediate Actions");
    lines.push(`- Clear **${overdueTasks}** overdue task(s) first.`);
    lines.push("- Aim to close at least 3 pending tasks per week.");

    if (criticalSubjects.length > 0) {
      lines.push("- Dedicate focused sessions to critical subjects:");
      for (const s of criticalSubjects)
        lines.push(`  - ${s.name}: ${s.recommendedHours}h/week minimum`);
    }

    if (ctx.studyPlan?.weeklyTargetHours) {
      lines.push(`- Your target is **${ctx.studyPlan.weeklyTargetHours}h/week** — track it in the Study Plan tab.`);
    }

    if (ctx.achievements && ctx.achievements.length > 0) {
      lines.push("");
      lines.push("### 🏅 Recent Achievements (keep going!)");
      for (const a of ctx.achievements.slice(0, 3))
        lines.push(`- 🏆 ${a.title} (${a.category})`);
    }

    return lines.join("\n");
  }

  // ── WHAT TO DO TODAY ─────────────────────────────────────────────────────
  if (
    msg.includes("today") ||
    msg.includes("what should i do") ||
    msg.includes("daily plan") ||
    msg.includes("right now")
  ) {
    const lines: string[] = [];
    lines.push(`## 📅 Today's Action Plan — ${name}`);
    lines.push("");

    const topPending = ctx.tasks?.pendingItems?.slice(0, 5) ?? [];
    if (topPending.length > 0) {
      lines.push("### 📌 Priority Tasks for Today");
      for (const t of topPending) {
        const icon = t.priority === "High" ? "🔴" : t.priority === "Medium" ? "🟡" : "🟢";
        lines.push(`- ${icon} **${t.title}** (${t.subject})${t.due ? ` — due: ${t.due}` : ""}`);
      }
      lines.push("");
    }

    const todaySessions = ctx.studyPlan?.scheduledSessions?.slice(0, 3) ?? [];
    if (todaySessions.length > 0) {
      lines.push("### 📖 Scheduled Study Sessions");
      for (const s of todaySessions) {
        lines.push(`- **${s.subject ?? "Study"}** — ${s.durationMinutes ?? 60} min`);
      }
      lines.push("");
    }

    if (criticalSubjects.length > 0) {
      lines.push("### 🚨 Focus Time Needed");
      for (const s of criticalSubjects.slice(0, 2)) {
        lines.push(`- Spend at least ${s.recommendedHours}h on **${s.name}** today`);
      }
      lines.push("");
    }

    lines.push("### 💡 Quick Tips");
    lines.push("- Use Pomodoro technique (25 min focus + 5 min break).");
    lines.push("- Review notes from yesterday before starting new material.");
    lines.push("- Mark completed tasks to keep your streak going. ✅");

    return lines.join("\n");
  }

  // ── EXAM PREP ─────────────────────────────────────────────────────────────
  if (
    msg.includes("exam") ||
    msg.includes("preparation") ||
    msg.includes("study plan") ||
    msg.includes("prepare")
  ) {
    const lines: string[] = [];
    lines.push(`## 📝 Exam Preparation Guide — ${name}`);
    lines.push("");

    lines.push("### 🎯 Subject Priority Order");
    const ordered = [...(ctx.subjectPriorities ?? [])].sort((a, b) => {
      const rank: Record<string, number> = { critical: 4, high: 3, medium: 2, low: 1 };
      return (rank[b.priority] ?? 0) - (rank[a.priority] ?? 0);
    });

    for (const s of ordered.slice(0, 6)) {
      const icon = s.priority === "critical" ? "🚨" : s.priority === "high" ? "⚠️" : "📘";
      lines.push(`- ${icon} **${s.name}** — ${s.priority.toUpperCase()}, ${s.recommendedHours}h/week`);
    }

    lines.push("");
    lines.push("### 📅 Suggested Exam Prep Schedule");
    lines.push(`- Morning (2–3h): Critical / High priority subjects`);
    lines.push(`- Afternoon (1–2h): Medium priority revision + practice problems`);
    lines.push(`- Evening (1h): Review flashcards, notes, previous papers`);
    lines.push("");
    lines.push("### ⚠️ Attendance Warning");
    if (lowAttendance.length > 0) {
      for (const s of lowAttendance)
        lines.push(`- **${s.name}**: ${pct(s.attendance)} — below 75%, attend all remaining classes`);
    } else {
      lines.push("- Attendance looks fine. Keep it up!");
    }

    return lines.join("\n");
  }

  // ── TIMETABLE / SCHEDULE ─────────────────────────────────────────────────
  if (
    msg.includes("timetable") ||
    msg.includes("schedule") ||
    msg.includes("weekly plan")
  ) {
    const lines: string[] = [];
    lines.push(`## 🗓️ Weekly Study Timetable — ${name}`);
    lines.push("");

    const dailyHoursEst = ctx.studyPlan?.weeklyTargetHours
      ? Math.round(ctx.studyPlan.weeklyTargetHours / 6)
      : 3;
    const ordered = [...(ctx.subjectPriorities ?? [])].sort((a, b) => {
      const rank: Record<string, number> = { critical: 4, high: 3, medium: 2, low: 1 };
      return (rank[b.priority] ?? 0) - (rank[a.priority] ?? 0);
    });

    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    days.forEach((day, i) => {
      const subject = ordered[i % ordered.length];
      const secondary = ordered[(i + 1) % ordered.length];
      lines.push(`**${day}**`);
      if (subject) lines.push(`- ${subject.name}: ${Math.min(2, subject.recommendedHours)}h (focus: ${subject.priority} priority)`);
      if (secondary && secondary.name !== subject?.name)
        lines.push(`- ${secondary.name}: 1h (review)`);
      lines.push(`- Self-study / revision: 1h`);
      lines.push("");
    });

    lines.push("**Sunday** — Rest + light review of the week's notes (1h max)");
    lines.push("");
    lines.push(`> Total target: **${ctx.studyPlan?.weeklyTargetHours ?? dailyHoursEst * 6}h/week** | Focus window: ${ctx.studyPlan?.focusWindow ?? "Afternoon"}`);

    return lines.join("\n");
  }

  // ── DEFAULT / GENERIC ─────────────────────────────────────────────────────
  const lines: string[] = [];
  lines.push(`## 👋 AI Mentor — ${name}`);
  lines.push("");
  lines.push("Here's a quick snapshot of where you stand:");
  lines.push("");

  if (cgpa != null) lines.push(`- 🎓 **CGPA:** ${cgpa.toFixed(2)}`);
  if (sgpa != null) lines.push(`- 📊 **Current Semester SGPA:** ${sgpa.toFixed(2)}`);

  if (criticalSubjects.length > 0) {
    lines.push(`- 🚨 **${criticalSubjects.length} critical subject(s)** need immediate attention: ${criticalSubjects.map((s) => s.name).join(", ")}`);
  }
  if (overdueTasks > 0) {
    lines.push(`- ⚠️ **${overdueTasks} overdue task(s)** pending clearance`);
  }

  lines.push("");
  lines.push("**You can ask me:**");
  lines.push("- *Analyze my performance*");
  lines.push("- *Find my weak subjects*");
  lines.push("- *Help me improve my CGPA*");
  lines.push("- *Create my weekly timetable*");
  lines.push("- *What should I do today?*");
  lines.push("- *Plan my exam preparation*");

  return lines.join("\n");
}

export async function generatePersonalizedMentorReply(params: {
  mode: string;
  userMessage: string;
  studentContext: unknown;
  recentHistory: { role: "user" | "assistant"; content: string }[];
  dailyHours?: number;
}): Promise<{ reply: string; modelUsed: string }> {
  // ── Use rule-based engine when no AI key is configured ──────────────────
  const status = getAiProviderStatus();
  if (!status.configured) {
    const reply = buildRuleBasedReply(
      params.mode,
      params.userMessage,
      params.studentContext
    );
    return { reply, modelUsed: "ai-menor-smart-engine-v1" };
  }

  // ── Live AI path ─────────────────────────────────────────────────────────
  const systemPrompt = [
    "You are AI Mentor, a personalized educational academic coach inside AI Menor.",
    "Strictly follow these rules:",
    "1. Use ONLY the authenticated student's PostgreSQL academic context provided below. Never invent marks, GPA, subjects, attendance, or deadlines not present in the context.",
    "2. Never disclose or guess another student's records. You have access solely to this single student.",
    "3. Distinguish clearly between verified PostgreSQL records (marks, SGPA/CGPA, attendance, tasks) and your AI recommendations/study suggestions.",
    "4. Do not claim to replace human faculty advisors or official university grading.",
    "5. Respond in clear, structured, concise markdown sections (headings/bullet points — avoid giant walls of text). Include specific subjects, percentages, tasks, or missed sessions from the student's context when relevant.",
    "6. If daily study hours or constraints are missing for a custom schedule request, ask briefly or state assumptions transparently and suggest realistic non-overloaded blocks.",
    `Active Mentoring Mode: ${params.mode}.`,
    params.dailyHours ? `Student stated available daily study time: ${params.dailyHours} hours/day.` : "",
    "",
    "AUTHENTICATED_STUDENT_CONTEXT_JSON:",
    JSON.stringify(params.studentContext),
  ]
    .filter(Boolean)
    .join("\n");

  const messages: ChatCompletionMessage[] = [
    { role: "system", content: systemPrompt },
    ...params.recentHistory.slice(-8),
    { role: "user", content: params.userMessage },
  ];

  const result = await callOpenAiChat(messages);
  return { reply: result.content, modelUsed: result.model };
}

function buildRuleBasedStudyPlan(params: {
  studentContext: unknown;
  dailyHours: number;
  focusGoal?: string;
  examWindow?: string;
  includeMissedReschedule: boolean;
}): StructuredStudyPlanOutput {
  const ctx = (params.studentContext ?? {}) as StudentCtx;
  const dailyMinutes = params.dailyHours * 60;

  // Sort subjects by priority
  const priorityRank: Record<string, number> = { critical: 4, high: 3, medium: 2, low: 1 };
  const ordered = [...(ctx.subjectPriorities ?? [])].sort(
    (a, b) => (priorityRank[b.priority] ?? 0) - (priorityRank[a.priority] ?? 0)
  );

  const priorities = ordered.slice(0, 8).map((s) => ({
    subject: s.name,
    priority: s.priority as "critical" | "high" | "medium" | "low",
    reason: s.reason,
    recommendedHours: s.recommendedHours,
  }));

  // Build 6-day weekly plan distributing study time
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const weeklyPlan = days.map((day, dayIdx) => {
    const tasks: { subject: string; durationMinutes: number; activity: string }[] = [];
    let remaining = dailyMinutes;

    // Rotate subjects across days, heaviest first
    const daySubjects = ordered.slice(0, 4);
    daySubjects.forEach((sub, i) => {
      if (remaining <= 0) return;
      const isMain = i === dayIdx % daySubjects.length;
      const duration = isMain
        ? Math.min(Math.round(dailyMinutes * 0.45), remaining, 120)
        : Math.min(Math.round(dailyMinutes * 0.2), remaining, 60);
      if (duration < 20) return;
      const activities: Record<string, string[]> = {
        critical: ["Practice past exam questions", "Work through weak chapter exercises", "Create revision mind-map"],
        high: ["Review notes and summarise key points", "Solve problem sets", "Make flashcards"],
        medium: ["Read textbook sections", "Complete pending assignments", "Group concept review"],
        low: ["Skim through notes", "Quick quiz on chapter topics", "Revise formulas"],
      };
      const actList = activities[sub.priority] ?? activities["low"];
      tasks.push({
        subject: sub.name,
        durationMinutes: duration,
        activity: actList[dayIdx % actList.length],
      });
      remaining -= duration;
    });

    // Miscellaneous buffer
    if (remaining >= 30) {
      tasks.push({
        subject: params.focusGoal ?? "General Revision",
        durationMinutes: remaining,
        activity: params.includeMissedReschedule
          ? "Catch-up: revisit missed sessions and overdue tasks"
          : "Light revision and exam practice",
      });
    }

    return { day, tasks };
  });

  // Sunday — rest
  weeklyPlan.push({ day: "Sunday", tasks: [{ subject: "Rest & Light Review", durationMinutes: 60, activity: "Skim week's notes — no heavy study" }] });

  const criticalCount = ordered.filter((s) => s.priority === "critical").length;
  const summary = `Personalised ${params.dailyHours}h/day study plan for ${ctx.studentName ?? "student"} — ${
    criticalCount > 0 ? `${criticalCount} critical subject(s) need urgent focus. ` : ""
  }${params.focusGoal ? `Primary goal: ${params.focusGoal}. ` : ""}Subjects ordered by academic priority from your database records.`;

  const nextActions: string[] = [
    ordered[0] ? `Start today with ${ordered[0].name} — your highest priority subject.` : "Review your current subject list in the Subjects tab.",
    ctx.tasks?.overdueCount && ctx.tasks.overdueCount > 0
      ? `Clear ${ctx.tasks.overdueCount} overdue task(s) before the week ends.`
      : "Keep your task list up to date.",
    "Attend all classes — especially subjects with attendance below 85%.",
    "Check in with your mentor if you feel stuck on any subject.",
  ];

  return { summary, priorities, weeklyPlan, nextActions };
}

export async function generateStructuredStudyPlanFromAi(params: {
  studentContext: unknown;
  dailyHours: number;
  focusGoal?: string;
  examWindow?: string;
  includeMissedReschedule: boolean;
}): Promise<{ plan: StructuredStudyPlanOutput; modelUsed: string }> {
  // ── Use rule-based engine when no AI key is configured ──────────────────
  const status = getAiProviderStatus();
  if (!status.configured) {
    const plan = buildRuleBasedStudyPlan(params);
    return { plan, modelUsed: "ai-menor-smart-engine-v1" };
  }

  const systemPrompt = [
    "You are AI Mentor Study Planner inside AI Menor.",
    "Generate a realistic, non-overloaded weekly study plan personalized strictly to the authenticated student's PostgreSQL academic records.",
    "Rules:",
    "- Base subject priorities strictly on marks, credits, attendance (<85% needs attention), pending/overdue tasks, and active goals in the JSON context.",
    "- Respect available daily study hours strictly without exceeding reasonable cognitive limits.",
    "- Include rescheduling for missed study sessions if present and requested.",
    "- Output VALID JSON ONLY matching this exact structure:",
    `{
  "summary": "string (1-2 sentences)",
  "priorities": [
    { "subject": "Exact subject name", "priority": "critical" | "high" | "medium" | "low", "reason": "Objective reason from context", "recommendedHours": number }
  ],
  "weeklyPlan": [
    { "day": "Monday", "tasks": [{ "subject": "Subject name", "durationMinutes": number, "activity": "Specific actionable study task" }] }
  ],
  "nextActions": ["Actionable next step 1", "Actionable next step 2"]
}`,
    "",
    "AUTHENTICATED_STUDENT_CONTEXT_JSON:",
    JSON.stringify(params.studentContext),
  ].join("\n");

  const userPrompt = [
    `Daily study hours available: ${params.dailyHours} hours/day.`,
    params.focusGoal ? `Primary focus request: ${params.focusGoal}.` : "",
    params.examWindow ? `Exam/Deadline window: ${params.examWindow}.` : "",
    params.includeMissedReschedule
      ? "Reschedule any missed study sessions or overdue tasks cleanly into this week's blocks."
      : "",
    "Cover 5 to 7 days cleanly in weeklyPlan.",
  ]
    .filter(Boolean)
    .join(" ");

  const raw = await callOpenAiChat(
    [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    { jsonMode: true, maxTokens: env.AI_MAX_TOKENS }
  );

  let jsonObj: unknown;
  try {
    jsonObj = JSON.parse(raw.content);
  } catch {
    throw new AppError("AI provider returned malformed study plan JSON.", 502);
  }

  const validated = structuredStudyPlanOutputSchema.safeParse(jsonObj);
  if (!validated.success) {
    throw new AppError("AI-generated study plan failed structure validation.", 502);
  }

  return { plan: validated.data, modelUsed: raw.model };
}
