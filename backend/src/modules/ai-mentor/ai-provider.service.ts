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

export async function generatePersonalizedMentorReply(params: {
  mode: string;
  userMessage: string;
  studentContext: unknown;
  recentHistory: { role: "user" | "assistant"; content: string }[];
  dailyHours?: number;
}): Promise<{ reply: string; modelUsed: string }> {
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

export async function generateStructuredStudyPlanFromAi(params: {
  studentContext: unknown;
  dailyHours: number;
  focusGoal?: string;
  examWindow?: string;
  includeMissedReschedule: boolean;
}): Promise<{ plan: StructuredStudyPlanOutput; modelUsed: string }> {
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
