"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  Bot,
  Calendar,
  CheckCircle2,
  Clock,
  History,
  Info,
  Lightbulb,
  Plus,
  RefreshCw,
  Send,
  Sparkles,
  Target,
  Trash2,
  X,
} from "lucide-react";
import {
  aiMentorApi,
  type AiChatMessageDto,
  type AiConversationDto,
  type AiProviderStatusDto,
  type AiRecommendationDto,
  type AiStudyPlanProposalDto,
  type AiSubjectPriorityDto,
} from "@/lib/portal-api";
import { useDemoStore } from "@/store/demo-state";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { PageEntrance } from "@/components/ui/MotionPrimitives";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

const MODES = [
  "Analyze",
  "Plan",
  "Learn",
  "Practice",
  "Review",
  "Reflect",
  "Mentor Prep",
] as const;

const QUICK_PROMPTS = [
  "Analyze my performance.",
  "Find my weak subjects.",
  "Create my weekly timetable.",
  "Help me improve my CGPA.",
  "Plan my exam preparation.",
  "What should I do today?",
  "Reschedule my missed tasks.",
];

const PRIORITY_BADGE_MAP: Record<
  AiSubjectPriorityDto["priority"],
  "danger" | "warning" | "secondary" | "success"
> = {
  critical: "danger",
  high: "warning",
  medium: "secondary",
  low: "success",
};

function renderFormattedContent(text: string) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1.5 text-sm leading-relaxed break-words">
      {lines.map((raw, idx) => {
        const line = raw.trim();
        if (!line) return <div key={idx} className="h-1" />;
        if (line.startsWith("### ") || line.startsWith("## ") || line.startsWith("# ")) {
          const clean = line.replace(/^#+\s*/, "").replace(/\*\*/g, "");
          return (
            <p key={idx} className="font-bold text-[#481629] pt-1">
              {clean}
            </p>
          );
        }
        if (line.startsWith("- ") || line.startsWith("* ")) {
          return (
            <p key={idx} className="pl-3 relative text-[#30252A]">
              <span className="absolute left-0 text-[#168F91] font-bold">&bull;</span>
              {line.slice(2).replace(/\*\*/g, "")}
            </p>
          );
        }
        return (
          <p key={idx} className="text-[#30252A]">
            {line.replace(/\*\*/g, "")}
          </p>
        );
      })}
    </div>
  );
}

export default function AIMentorPage() {
  const hydrateStudentData = useDemoStore((s) => s.hydrateStudentData);

  const [activeMode, setActiveMode] = useState<(typeof MODES)[number]>("Analyze");
  const [input, setInput] = useState("");
  const [mobilePanel, setMobilePanel] = useState<"none" | "history" | "context">("none");

  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [approvingPlanId, setApprovingPlanId] = useState<number | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  const [providerStatus, setProviderStatus] = useState<AiProviderStatusDto | null>(null);
  const [summary, setSummary] = useState<{
    name: string;
    course: string;
    branch: string;
    currentSemester: number;
    overallCgpa: number;
    overallAttendance: number;
    sgpaDeltaLatest: number | null;
  } | null>(null);
  const [priorities, setPriorities] = useState<AiSubjectPriorityDto[]>([]);
  const [recommendations, setRecommendations] = useState<AiRecommendationDto[]>([]);
  const [counts, setCounts] = useState({
    missedSessionsCount: 0,
    pendingTasksCount: 0,
    overdueTasksCount: 0,
    activeGoalsCount: 0,
  });

  const [conversations, setConversations] = useState<AiConversationDto[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<number | null>(null);
  const [messages, setMessages] = useState<AiChatMessageDto[]>([]);
  const [proposals, setProposals] = useState<AiStudyPlanProposalDto[]>([]);

  const [plannerOpen, setPlannerOpen] = useState(false);
  const [dailyHours, setDailyHours] = useState("3");
  const [focusGoal, setFocusGoal] = useState("");
  const [examWindow, setExamWindow] = useState("Next 14 days");
  const [rescheduleMissed, setRescheduleMissed] = useState(true);
  const [replaceUpcoming, setReplaceUpcoming] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([aiMentorApi.getRecommendations(), aiMentorApi.getHistory()])
      .then(([recData, histData]) => {
        if (!active) return;
        setErrorBanner(null);
        setProviderStatus(recData.providerStatus);
        setSummary(recData.studentSummary);
        setPriorities(recData.subjectPriorities);
        setRecommendations(recData.recommendations);
        setCounts({
          missedSessionsCount: recData.missedSessionsCount,
          pendingTasksCount: recData.pendingTasksCount,
          overdueTasksCount: recData.overdueTasksCount,
          activeGoalsCount: recData.activeGoalsCount,
        });
        setConversations(histData.conversations);
        setActiveConversationId(histData.activeConversationId);
        setMessages(histData.messages);
        setProposals(histData.planProposals);
      })
      .catch((err) => {
        if (active) {
          setErrorBanner(
            err instanceof Error ? err.message : "Unable to load AI Mentor context."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshTick]);

  const loadConversation = async (conversationId: number) => {
    setErrorBanner(null);
    try {
      const hist = await aiMentorApi.getHistory(conversationId);
      setActiveConversationId(hist.activeConversationId);
      setMessages(hist.messages);
      setMobilePanel("none");
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : "Unable to open conversation.");
    }
  };

  const handleDeleteConversation = async (id: number) => {
    try {
      await aiMentorApi.deleteConversation(id);
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeConversationId === id) {
        setActiveConversationId(null);
        setMessages([]);
      }
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : "Failed to delete conversation.");
    }
  };

  const handleSendMessage = async (promptOverride?: string) => {
    const text = (promptOverride ?? input).trim();
    if (!text || sending) return;

    setSending(true);
    setErrorBanner(null);
    setSuccessBanner(null);

    try {
      const res = await aiMentorApi.chat({
        message: text,
        mode: activeMode,
        conversationId: activeConversationId ?? undefined,
      });

      setActiveConversationId(res.conversationId);
      setMessages((prev) => [...prev, res.userMessage, res.assistantMessage]);
      if (!promptOverride) setInput("");

      setConversations((prev) => {
        const exists = prev.some((c) => c.id === res.conversationId);
        if (exists) {
          return prev.map((c) =>
            c.id === res.conversationId
              ? { ...c, mode: activeMode, updatedAt: new Date().toISOString() }
              : c
          );
        }
        return [
          {
            id: res.conversationId,
            title: text.length > 64 ? `${text.slice(0, 61)}...` : text,
            mode: activeMode,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          ...prev,
        ];
      });
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : "AI Mentor request could not be completed."
      );
    } finally {
      setSending(false);
    }
  };

  const handleGenerateStudyPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (generatingPlan) return;
    setGeneratingPlan(true);
    setErrorBanner(null);
    setSuccessBanner(null);
    try {
      const res = await aiMentorApi.generateStudyPlan({
        dailyHours: Number(dailyHours) || 3,
        focusGoal: focusGoal.trim() || undefined,
        examWindow: examWindow.trim() || undefined,
        includeMissedReschedule: rescheduleMissed,
        conversationId: activeConversationId ?? undefined,
      });
      setProposals((prev) => [res.proposal, ...prev]);
      setSuccessBanner(
        `AI study plan proposal #${res.proposal.id} generated (${res.modelUsed}). Review the weekly schedule below before saving it.`
      );
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : "Could not generate AI study plan."
      );
    } finally {
      setGeneratingPlan(false);
    }
  };

  const handleApproveProposal = async (proposalId: number) => {
    setApprovingPlanId(proposalId);
    setErrorBanner(null);
    setSuccessBanner(null);
    try {
      const saved = await aiMentorApi.approveStudyPlan({
        proposalId,
        saveSessions: true,
        saveTasks: true,
        replaceUpcomingSessions: replaceUpcoming,
      });
      setProposals((prev) =>
        prev.map((p) => (p.id === proposalId ? { ...p, status: "Approved" } : p))
      );
      setSuccessBanner(
        `Approved and saved ${saved.sessionsSaved} study sessions and ${saved.tasksSaved} tasks to your Study Plan and Tasks.`
      );
      await hydrateStudentData(true);
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : "Could not save approved study plan."
      );
    } finally {
      setApprovingPlanId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-full max-w-[260px]" />
        <Skeleton className="h-[520px] w-full rounded-[20px]" />
      </div>
    );
  }

  const latestProposal = proposals[0] ?? null;

  const renderContextSidebarBody = () => (
    <div className="space-y-3">
      <div className="p-3.5 rounded-[14px] bg-[#FBF8F7] border border-[#EADFE2]">
        <div className="flex items-center justify-between mb-1">
          <span className="flex items-center gap-1.5 font-semibold text-xs text-[#30252A]">
            <BookOpen className="w-4 h-4 text-[#641E35]" /> Academic Standing
          </span>
          <Badge variant="outline">PostgreSQL</Badge>
        </div>
        <p className="text-xs text-[#786A70]">
          CGPA: <span className="font-bold text-[#481629]">{summary?.overallCgpa.toFixed(2) ?? "—"}</span>{" "}
          &bull; Sem {summary?.currentSemester ?? 6}
          {summary?.sgpaDeltaLatest !== null && summary?.sgpaDeltaLatest !== undefined
            ? ` (${summary.sgpaDeltaLatest >= 0 ? "+" : ""}${summary.sgpaDeltaLatest} vs prev sem)`
            : ""}
        </p>
      </div>

      <div className="p-3.5 rounded-[14px] bg-[#DDF3F0]/55 border border-[#35B6B0]/30">
        <div className="flex items-center gap-2 mb-1">
          <Clock className="w-4 h-4 text-[#168F91]" />
          <h3 className="font-semibold text-xs text-[#30252A]">Attendance &amp; Workload</h3>
        </div>
        <p className="text-xs text-[#168F91] font-semibold">
          Overall: {summary?.overallAttendance ?? 0}% &bull; {counts.pendingTasksCount} pending tasks
        </p>
        {(counts.overdueTasksCount > 0 || counts.missedSessionsCount > 0) && (
          <p className="text-[11px] text-[#641E35] mt-1 font-medium">
            {counts.overdueTasksCount} overdue &bull; {counts.missedSessionsCount} missed study blocks
          </p>
        )}
      </div>

      <div className="p-3.5 rounded-[14px] bg-white border border-[#EADFE2] space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-xs text-[#481629] flex items-center gap-1.5">
            <Target className="w-4 h-4 text-[#641E35]" /> Subject Priorities
          </h3>
          <span className="text-[10px] text-[#786A70]">Live DB Order</span>
        </div>
        <div className="space-y-2">
          {priorities.slice(0, 5).map((item) => (
            <div
              key={item.code}
              className="p-2.5 rounded-[11px] bg-[#FBF8F7] border border-[#EADFE2] space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#30252A] truncate">
                  {item.code}: {item.name}
                </span>
                <Badge variant={PRIORITY_BADGE_MAP[item.priority]} className="uppercase text-[10px]">
                  {item.priority}
                </Badge>
              </div>
              <p className="text-[11px] text-[#786A70] leading-snug">{item.reason}</p>
            </div>
          ))}
        </div>
      </div>

      {recommendations.length > 0 && (
        <div className="p-3.5 rounded-[14px] bg-[#FAEDF0]/70 border border-[#EAC2CE] space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-xs text-[#481629] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#168F91]" /> DB Recommendations
            </h3>
          </div>
          <div className="space-y-1.5">
            {recommendations.slice(0, 3).map((rec) => (
              <div key={rec.id} className="text-[11px] text-[#30252A]">
                <p className="font-semibold text-[#641E35]">{rec.title}</p>
                <p className="text-[#786A70]">{rec.detail}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <PageEntrance className="flex flex-col lg:flex-row lg:h-[calc(100dvh-8.5rem)] gap-4 min-h-0">
      {/* Mobile Quick Drawers Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 lg:hidden">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setMobilePanel(mobilePanel === "history" ? "none" : "history")}
        >
          <History className="w-4 h-4" /> History ({conversations.length})
        </Button>
        <Button type="button" variant="ai" size="sm" onClick={() => setPlannerOpen(true)}>
          <Calendar className="w-4 h-4" /> Study Planner
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setMobilePanel(mobilePanel === "context" ? "none" : "context")}
        >
          <Info className="w-4 h-4" /> Priorities
        </Button>
      </div>

      {/* Mobile Drawer Content */}
      {mobilePanel !== "none" && (
        <div className="lg:hidden rounded-[18px] bg-white border border-[#EADFE2] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[#481629]">
              {mobilePanel === "history" ? "Saved Conversations" : "Academic Context & Priorities"}
            </span>
            <button
              type="button"
              onClick={() => setMobilePanel("none")}
              aria-label="Close panel"
              className="p-1.5 rounded-[10px] bg-[#FAEDF0] text-[#641E35] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {mobilePanel === "history" ? (
            <div className="space-y-1.5 text-sm">
              <Button
                variant="secondary"
                size="sm"
                className="w-full mb-2"
                onClick={() => {
                  setActiveConversationId(null);
                  setMessages([]);
                  setMobilePanel("none");
                }}
              >
                <Plus className="w-4 h-4" /> New Conversation
              </Button>
              {conversations.length === 0 ? (
                <p className="text-xs text-[#786A70] py-2">No saved conversations yet.</p>
              ) : (
                conversations.map((conv) => (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => void loadConversation(conv.id)}
                    className={cn(
                      "w-full text-left px-3 py-2 rounded-[11px] text-xs font-medium truncate cursor-pointer",
                      activeConversationId === conv.id
                        ? "bg-[#FAEDF0] text-[#641E35] border border-[#EAC2CE]"
                        : "bg-[#FBF8F7] text-[#30252A]"
                    )}
                  >
                    {conv.title}
                  </button>
                ))
              )}
            </div>
          ) : (
            renderContextSidebarBody()
          )}
        </div>
      )}

      {/* Left Panel: Conversation History */}
      <aside className="hidden lg:flex w-64 shrink-0 rounded-[20px] bg-white/90 border border-[#EADFE2] flex-col overflow-hidden">
        <div className="p-4 border-b border-[#EADFE2] flex items-center justify-between gap-2">
          <h2 className="font-bold font-display text-sm text-[#481629]">Conversations</h2>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setActiveConversationId(null);
              setMessages([]);
              setErrorBanner(null);
            }}
          >
            <Plus className="w-3.5 h-3.5" /> New
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-1.5 custom-scrollbar">
          {conversations.length === 0 ? (
            <p className="text-xs text-[#786A70] px-2 py-4">
              Your AI Mentor coaching threads are persisted privately to your student profile.
            </p>
          ) : (
            conversations.map((conv) => (
              <div
                key={conv.id}
                className={cn(
                  "group flex items-center justify-between gap-1 px-2.5 py-2 rounded-[11px] border transition-colors",
                  activeConversationId === conv.id
                    ? "bg-[#FAEDF0] border-[#EAC2CE] text-[#641E35]"
                    : "border-transparent hover:bg-[#FBF8F7] text-[#30252A]"
                )}
              >
                <button
                  type="button"
                  onClick={() => void loadConversation(conv.id)}
                  className="flex-1 min-w-0 text-left text-xs font-semibold truncate cursor-pointer"
                >
                  {conv.title}
                </button>
                <button
                  type="button"
                  aria-label="Delete conversation"
                  onClick={() => void handleDeleteConversation(conv.id)}
                  className="opacity-70 hover:opacity-100 p-1 text-[#786A70] hover:text-[#641E35] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
        <div className="p-3 border-t border-[#EADFE2] bg-[#FAEDF0]/40">
          <Button
            variant="ai"
            size="sm"
            className="w-full"
            onClick={() => setPlannerOpen(true)}
          >
            <Calendar className="w-4 h-4" /> AI Study Planner
          </Button>
        </div>
      </aside>

      {/* Center Panel: Chat Workspace */}
      <section className="flex-1 min-w-0 rounded-[20px] bg-white/95 border border-[#EADFE2] flex flex-col overflow-hidden min-h-[400px] lg:min-h-0">
        <div className="p-3.5 sm:p-4 border-b border-[#EADFE2] flex flex-wrap items-center justify-between gap-3 bg-white/80">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-[12px] bg-[#DDF3F0] border border-[#35B6B0]/35 text-[#168F91] flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold font-display text-base text-[#30252A] truncate">
                Personalized AI Mentor
              </h1>
              <p className="text-xs font-medium flex items-center gap-1.5 text-[#168F91]">
                <span
                  className={cn(
                    "w-2 h-2 rounded-full",
                    providerStatus?.configured ? "bg-[#35B6B0]" : "bg-[#641E35]"
                  )}
                />
                {providerStatus?.configured
                  ? `Connected (${providerStatus.provider} • ${providerStatus.model})`
                  : "PostgreSQL Context Synced • AI Provider Key Needed"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="hidden sm:inline-flex"
              onClick={() => setPlannerOpen(true)}
            >
              <Calendar className="w-4 h-4" /> Generate Weekly Plan
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setLoading(true);
                setRefreshTick((n) => n + 1);
              }}
              aria-label="Refresh AI Mentor context"
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Provider Status / Error / Success Alerts */}
        {providerStatus && !providerStatus.configured && (
          <div className="mx-3.5 mt-3 p-3.5 rounded-[14px] border border-[#EAC2CE] bg-[#FAEDF0] text-xs text-[#481629] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-[#641E35] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">AI Provider Not Configured ({providerStatus.provider})</p>
                <p className="text-[#30252A]/85 mt-0.5">
                  Configure <code className="font-semibold">{providerStatus.missingEnvVars.join(", ")}</code> in{" "}
                  <code>backend/.env</code> (or Render environment settings) to enable live generative AI responses. Your PostgreSQL priorities and recommendations are still active.
                </p>
              </div>
            </div>
          </div>
        )}

        {errorBanner && (
          <div className="mx-3.5 mt-3 p-3 rounded-[12px] border border-[#641E35]/30 bg-[#F4DCE2]/75 text-xs text-[#481629] flex items-center justify-between gap-2">
            <span>{errorBanner}</span>
            <button
              type="button"
              onClick={() => setErrorBanner(null)}
              className="p-1 rounded hover:bg-white/60 cursor-pointer"
              aria-label="Dismiss error"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {successBanner && (
          <div className="mx-3.5 mt-3 p-3 rounded-[12px] border border-[#35B6B0]/40 bg-[#DDF3F0]/80 text-xs text-[#168F91] font-medium flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" /> {successBanner}
            </span>
            <button
              type="button"
              onClick={() => setSuccessBanner(null)}
              className="p-1 rounded hover:bg-white/60 cursor-pointer"
              aria-label="Dismiss notice"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Conversation Area */}
        <div className="flex-1 p-3.5 sm:p-5 overflow-y-auto custom-scrollbar flex flex-col">
          {messages.length === 0 ? (
            <div className="my-auto flex flex-col items-center text-center max-w-2xl mx-auto py-3">
              <div className="w-12 h-12 rounded-[16px] bg-[#DDF3F0] border border-[#35B6B0]/35 text-[#168F91] flex items-center justify-center mb-3">
                <Lightbulb className="w-6 h-6" />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold font-display text-[#481629] mb-1.5">
                How can I guide your academics today?
              </h2>
              <p className="text-xs sm:text-sm text-[#786A70] max-w-lg mb-5">
                Grounded strictly in your authenticated PostgreSQL grades, attendance, tasks, and mentor feedback across 6 semesters.
              </p>

              {/* Mode Chips */}
              <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2 mb-5">
                {MODES.map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setActiveMode(mode)}
                    className={cn(
                      "px-3 py-1.5 rounded-[11px] text-xs font-semibold transition-all cursor-pointer",
                      activeMode === mode
                        ? "bg-[#168F91] text-white shadow-xs"
                        : "bg-[#FAEDF0] text-[#641E35] border border-[#EAC2CE]/70 hover:bg-[#F4DCE2]"
                    )}
                  >
                    {mode}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={sending}
                    onClick={() => void handleSendMessage(prompt)}
                    className="p-3 rounded-[14px] border border-[#EADFE2] bg-[#FBF8F7] hover:border-[#35B6B0] hover:bg-[#DDF3F0]/35 text-xs sm:text-sm font-medium text-[#30252A] text-left transition-all cursor-pointer disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5 pb-2 border-b border-[#EADFE2]">
                {MODES.map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setActiveMode(mode)}
                    className={cn(
                      "px-2.5 py-1 rounded-[9px] text-xs font-semibold transition-all cursor-pointer",
                      activeMode === mode
                        ? "bg-[#168F91] text-white"
                        : "bg-[#FAEDF0] text-[#641E35] hover:bg-[#F4DCE2]"
                    )}
                  >
                    {mode}
                  </button>
                ))}
              </div>

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    "max-w-[92%] sm:max-w-[85%] rounded-[16px] p-3.5 sm:p-4",
                    msg.role === "user"
                      ? "ml-auto bg-[#641E35] text-white rounded-tr-[4px] text-sm"
                      : "bg-[#DDF3F0]/60 border border-[#35B6B0]/35 text-[#30252A] rounded-tl-[4px]"
                  )}
                >
                  {msg.role === "assistant" ? (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-[#168F91] uppercase tracking-wider mb-1.5">
                        <span className="flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5" /> AI Mentor &bull; {msg.mode}
                        </span>
                        {msg.modelUsed && (
                          <span className="text-[10px] font-medium text-[#786A70] normal-case">
                            {msg.modelUsed}
                          </span>
                        )}
                      </div>
                      {renderFormattedContent(msg.content)}
                    </>
                  ) : (
                    msg.content
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Latest Proposed Study Plan Quick Bar */}
        {latestProposal && (
          <div className="mx-3.5 mb-2 p-2.5 rounded-[12px] bg-[#FAEDF0]/70 border border-[#EAC2CE] flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-[#481629] truncate">
              Study Plan #{latestProposal.id}: {latestProposal.summary}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <Badge variant={latestProposal.status === "Approved" ? "success" : "warning"}>
                {latestProposal.status}
              </Badge>
              <Button size="sm" variant="outline" onClick={() => setPlannerOpen(true)}>
                Review Plan
              </Button>
            </div>
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSendMessage();
          }}
          className="p-3 sm:p-4 border-t border-[#EADFE2] bg-[#FBF8F7]"
        >
          <div className="flex items-end gap-2 bg-white p-2 rounded-[16px] border border-[#EADFE2] focus-within:border-[#641E35] focus-within:ring-2 focus-within:ring-[#641E35]/15 transition-all">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void handleSendMessage();
                }
              }}
              placeholder={`Ask AI Mentor in ${activeMode} mode...`}
              disabled={sending}
              className="flex-1 max-h-28 min-h-[40px] bg-transparent border-none focus:ring-0 resize-none py-2 px-2 text-sm text-[#30252A] placeholder:text-[#786A70]/75 outline-none"
              rows={1}
            />
            <Button type="submit" size="icon" aria-label="Send message" disabled={sending || !input.trim()}>
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </form>
      </section>

      {/* Right Panel: Student Context & Subject Priorities */}
      <aside className="hidden xl:flex w-80 shrink-0 rounded-[20px] bg-white/90 border border-[#EADFE2] flex-col overflow-hidden">
        <div className="p-4 border-b border-[#EADFE2] flex items-center justify-between">
          <h2 className="font-bold font-display text-sm text-[#481629]">Student Context</h2>
          <Badge variant="ai">Personalized</Badge>
        </div>
        <div className="flex-1 overflow-y-auto p-3.5 custom-scrollbar">
          {renderContextSidebarBody()}
        </div>
      </aside>

      {/* AI Study Plan Generator & Review/Approval Modal */}
      <Modal
        open={plannerOpen}
        onClose={() => setPlannerOpen(false)}
        title="Personalized AI Study Planner"
        description="Generate a structured weekly timetable grounded in your marks, attendance, tasks, and deadlines. Review before saving to PostgreSQL."
        className="max-w-2xl"
      >
        <div className="space-y-5">
          <form onSubmit={handleGenerateStudyPlan} className="space-y-3.5 p-4 rounded-[16px] bg-[#FBF8F7] border border-[#EADFE2]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#30252A] mb-1">
                  Daily Study Hours (0.5 – 12)
                </label>
                <Input
                  type="number"
                  min={0.5}
                  max={12}
                  step={0.5}
                  value={dailyHours}
                  onChange={(e) => setDailyHours(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#30252A] mb-1">
                  Exam / Target Window
                </label>
                <Input
                  value={examWindow}
                  onChange={(e) => setExamWindow(e.target.value)}
                  placeholder="e.g., Next 14 days / Finals"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#30252A] mb-1">
                Specific Goal or Constraints (Optional)
              </label>
              <Input
                value={focusGoal}
                onChange={(e) => setFocusGoal(e.target.value)}
                placeholder="e.g., Improve Distributed Systems & finish Cloud Lab"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-[#30252A] cursor-pointer">
              <input
                type="checkbox"
                checked={rescheduleMissed}
                onChange={(e) => setRescheduleMissed(e.target.checked)}
                className="accent-[#641E35] w-4 h-4"
              />
              Reschedule any missed study sessions into this week&apos;s plan
            </label>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-[#786A70]">
                Data source: PostgreSQL records &bull; AI proposal requires approval
              </span>
              <Button type="submit" size="sm" disabled={generatingPlan}>
                <Sparkles className="w-3.5 h-3.5" />
                {generatingPlan ? "Generating Plan..." : "Generate Proposed Plan"}
              </Button>
            </div>
          </form>

          {proposals.length === 0 ? (
            <p className="text-xs text-[#786A70] text-center py-4">
              No AI study plan proposals yet. Configure parameters above and click Generate Proposed Plan.
            </p>
          ) : (
            <div className="space-y-4">
              {proposals.map((prop) => (
                <div
                  key={prop.id}
                  className="p-4 rounded-[16px] border border-[#EADFE2] bg-white space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#481629]">
                        Proposal #{prop.id} &bull; {prop.dailyHours} hrs/day
                      </p>
                      <p className="text-xs text-[#30252A] mt-0.5">{prop.summary}</p>
                    </div>
                    <Badge variant={prop.status === "Approved" ? "success" : "warning"}>
                      {prop.status}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {prop.priorities.map((pr, i) => (
                      <Badge key={i} variant={PRIORITY_BADGE_MAP[pr.priority]}>
                        {pr.subject} ({pr.priority} &bull; {pr.recommendedHours}h)
                      </Badge>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto custom-scrollbar pr-1">
                    {prop.weeklyPlan.map((d, dIdx) => (
                      <div
                        key={dIdx}
                        className="p-2.5 rounded-[12px] bg-[#FBF8F7] border border-[#EADFE2] text-xs space-y-1"
                      >
                        <p className="font-bold text-[#641E35]">{d.day}</p>
                        {d.tasks.map((t, tIdx) => (
                          <p key={tIdx} className="text-[#30252A]">
                            <span className="font-semibold">{t.subject}</span> ({t.durationMinutes}m):{" "}
                            {t.activity}
                          </p>
                        ))}
                      </div>
                    ))}
                  </div>

                  {prop.status === "Proposed" && (
                    <div className="pt-2 border-t border-[#EADFE2] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <label className="flex items-center gap-2 text-xs text-[#786A70] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={replaceUpcoming}
                          onChange={(e) => setReplaceUpcoming(e.target.checked)}
                          className="accent-[#641E35]"
                        />
                        Replace currently scheduled study blocks
                      </label>
                      <Button
                        variant="accent"
                        size="sm"
                        disabled={approvingPlanId === prop.id}
                        onClick={() => void handleApproveProposal(prop.id)}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {approvingPlanId === prop.id
                          ? "Saving..."
                          : "Approve & Save to Study Plan"}
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>
    </PageEntrance>
  );
}
