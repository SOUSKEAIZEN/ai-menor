"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  Brain,
  Calendar,
  Check,
  CheckCircle2,
  CheckSquare,
  FileText,
  MessageSquare,
  Phone,
  Plus,
  Presentation,
  TrendingDown,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import { useDemoStore } from "@/store/demo-state";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageEntrance } from "@/components/ui/MotionPrimitives";
import { cn } from "@/lib/utils";

export default function MentorDashboard() {
  const {
    mentor,
    mentees,
    mentoringPriorities,
    mentorMeetings,
    mentorFollowUps,
    interventionOutcomes,
    dismissPriority,
    actionPriority,
    completeFollowUp,
  } = useDemoStore(
    useShallow((s) => ({
      mentor: s.mentor,
      mentees: s.mentees,
      mentoringPriorities: s.mentoringPriorities,
      mentorMeetings: s.mentorMeetings,
      mentorFollowUps: s.mentorFollowUps,
      interventionOutcomes: s.interventionOutcomes,
      dismissPriority: s.dismissPriority,
      actionPriority: s.actionPriority,
      completeFollowUp: s.completeFollowUp,
    }))
  );

  const [activeTab, setActiveTab] = useState<"priorities" | "followups" | "outcomes">("priorities");

  const pendingPriorities = mentoringPriorities.filter((p) => p.status === "Pending");
  const pendingFollowUps = mentorFollowUps.filter((f) => f.status !== "Completed");
  const todaysMeetings = mentorMeetings.filter(
    (m) => m.date === "Today" && m.status === "Scheduled"
  );
  const atRiskStudents = mentees.filter(
    (m) => m.status === "At Risk" || m.status === "Needs Attention"
  );

  return (
    <PageEntrance className="space-y-6 pb-8">
      {/* Header Banner */}
      <Card variant="blush" className="p-5 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <Badge variant="ai">AI Co-pilot Brief Ready</Badge>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-[#481629]">
              Good morning, {mentor.name.split(" ")[0]}
            </h1>
            <p className="text-sm text-[#30252A]/80">
              {pendingPriorities.length} student priorities require your review and{" "}
              <span className="font-semibold text-[#641E35]">{atRiskStudents.length} mentees</span> are flagged on the watchlist.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Button asChild variant="outline">
              <Link href="/mentor/students">
                <Users className="w-4 h-4" /> View Roster
              </Link>
            </Button>
            <Button asChild>
              <Link href="/mentor/meetings">
                <Calendar className="w-4 h-4" /> Meetings
              </Link>
            </Button>
          </div>
        </div>
      </Card>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#786A70]">
              Total Assigned
            </span>
            <div className="w-9 h-9 rounded-[11px] bg-[#DDF3F0] text-[#168F91] border border-[#35B6B0]/35 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold font-display text-[#30252A]">{mentees.length}</p>
          <p className="text-xs text-[#786A70] mt-1">Active mentees</p>
        </Card>

        <Card variant="blush" className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#641E35]">
              Need Attention
            </span>
            <div className="w-9 h-9 rounded-[11px] bg-white border border-[#EAC2CE] text-[#641E35] flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold font-display text-[#481629]">{atRiskStudents.length}</p>
          <p className="text-xs text-[#641E35]/80 mt-1">At risk or falling behind</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#786A70]">
              Today&apos;s Meetings
            </span>
            <div className="w-9 h-9 rounded-[11px] bg-[#FAEDF0] text-[#641E35] border border-[#EAC2CE] flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold font-display text-[#30252A]">{todaysMeetings.length}</p>
          <p className="text-xs text-[#786A70] mt-1">Scheduled today</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#786A70]">
              Pending Follow-ups
            </span>
            <div className="w-9 h-9 rounded-[11px] bg-[#FAEDF0] text-[#641E35] border border-[#EAC2CE] flex items-center justify-center">
              <CheckSquare className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold font-display text-[#30252A]">{pendingFollowUps.length}</p>
          <p className="text-xs text-[#641E35] font-medium mt-1">
            {pendingFollowUps.filter((f) => f.status === "Overdue").length} overdue
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Workflow Tabs */}
          <div className="flex gap-1.5 p-1.5 bg-[#FAEDF0]/90 border border-[#EADFE2] rounded-[16px] overflow-x-auto custom-scrollbar">
            <button
              type="button"
              onClick={() => setActiveTab("priorities")}
              className={cn(
                "flex-1 min-w-[125px] py-2 px-3.5 rounded-[12px] text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center justify-center gap-2",
                activeTab === "priorities"
                  ? "bg-white text-[#641E35] shadow-xs border border-[#EADFE2]"
                  : "text-[#786A70] hover:text-[#30252A]"
              )}
            >
              AI Priorities
              {pendingPriorities.length > 0 && (
                <span className="px-2 py-0.5 rounded-[7px] bg-[#641E35] text-white text-[11px]">
                  {pendingPriorities.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("followups")}
              className={cn(
                "flex-1 min-w-[125px] py-2 px-3.5 rounded-[12px] text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center justify-center gap-2",
                activeTab === "followups"
                  ? "bg-white text-[#641E35] shadow-xs border border-[#EADFE2]"
                  : "text-[#786A70] hover:text-[#30252A]"
              )}
            >
              Follow-ups
              {pendingFollowUps.length > 0 && (
                <span className="px-2 py-0.5 rounded-[7px] bg-[#DDF3F0] text-[#168F91] text-[11px]">
                  {pendingFollowUps.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("outcomes")}
              className={cn(
                "flex-1 min-w-[125px] py-2 px-3.5 rounded-[12px] text-xs sm:text-sm font-semibold transition-all cursor-pointer",
                activeTab === "outcomes"
                  ? "bg-white text-[#641E35] shadow-xs border border-[#EADFE2]"
                  : "text-[#786A70] hover:text-[#30252A]"
              )}
            >
              Outcomes
            </button>
          </div>

          {activeTab === "priorities" && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold font-display text-[#30252A] flex items-center gap-2">
                  <Brain className="w-5 h-5 text-[#168F91]" />
                  Mentoring Priorities
                </h2>
                <span className="text-xs font-medium text-[#786A70]">AI-generated evidence</span>
              </div>

              {pendingPriorities.length === 0 ? (
                <EmptyState
                  icon={<CheckCircle2 className="w-5 h-5 text-[#168F91]" />}
                  title="All caught up!"
                  description="No pending AI priorities require your attention right now."
                />
              ) : (
                <div className="space-y-4">
                  {pendingPriorities.map((priority) => {
                    const mentee = mentees.find((m) => m.id === priority.menteeId);
                    return (
                      <Card key={priority.id} className="p-5 sm:p-6 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-[#641E35] to-[#35B6B0]" />
                        <div className="flex flex-col md:flex-row gap-5 pl-2">
                          <div className="md:w-1/3 space-y-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-[12px] bg-[#FAEDF0] border border-[#EAC2CE] flex items-center justify-center font-bold text-[#641E35] shrink-0">
                                {priority.menteeName.charAt(0)}
                              </div>
                              <div>
                                <Link
                                  href={`/mentor/students/${priority.menteeId}`}
                                  className="font-bold text-sm text-[#30252A] hover:text-[#641E35] transition-colors"
                                >
                                  {priority.menteeName}
                                </Link>
                                <div className="flex gap-2 text-xs mt-0.5 text-[#786A70]">
                                  <span>GPA: {mentee?.gpa}</span>
                                  <span
                                    className={
                                      mentee?.trend === "down"
                                        ? "text-[#641E35] font-semibold"
                                        : "text-[#168F91] font-semibold"
                                    }
                                  >
                                    Att: {mentee?.attendance}%
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="text-xs text-[#30252A] bg-[#DDF3F0]/55 p-3 rounded-[12px] border border-[#35B6B0]/30">
                              <span className="font-bold text-[#168F91] block mb-1">AI Brief</span>
                              {mentee?.aiBrief}
                            </div>
                          </div>

                          <div className="flex-1 flex flex-col justify-between gap-4">
                            <div>
                              <Badge variant={priority.type === "General" ? "ai" : "warning"} className="mb-2">
                                {priority.type} Alert
                              </Badge>
                              <h3 className="text-base sm:text-lg font-bold font-display text-[#30252A] mb-2">
                                {priority.suggestion}
                              </h3>
                              <p className="text-xs sm:text-sm text-[#786A70] bg-[#FBF8F7] p-3 rounded-[12px] border border-[#EADFE2] flex items-start gap-2">
                                <FileText className="w-4 h-4 text-[#641E35] shrink-0 mt-0.5" />
                                <span>{priority.evidence}</span>
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <Button
                                size="sm"
                                onClick={() => actionPriority(priority.id, "Schedule 1:1 Review")}
                              >
                                Schedule 1:1
                              </Button>
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => actionPriority(priority.id, "Assign Support")}
                              >
                                Assign Support
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => dismissPriority(priority.id)}
                                className="ml-auto text-[#786A70]"
                              >
                                <X className="w-4 h-4" /> Dismiss
                              </Button>
                            </div>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {activeTab === "followups" && (
            <section className="space-y-4">
              <h2 className="text-lg font-bold font-display text-[#30252A]">Pending Follow-ups</h2>
              {pendingFollowUps.length === 0 ? (
                <EmptyState
                  icon={<CheckCircle2 className="w-5 h-5 text-[#168F91]" />}
                  title="No pending follow-ups"
                  description="All assigned mentor follow-up items are complete."
                />
              ) : (
                <div className="space-y-3">
                  {pendingFollowUps.map((f) => (
                    <Card key={f.id} className="p-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <button
                          type="button"
                          onClick={() => completeFollowUp(f.id)}
                          aria-label={`Complete follow-up for ${f.menteeName}`}
                          className="w-6 h-6 rounded-[8px] border-2 border-[#EAC2CE] flex items-center justify-center text-transparent hover:border-[#168F91] hover:text-[#168F91] transition-colors shrink-0 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <div>
                          <p className="font-semibold text-sm text-[#30252A]">{f.task}</p>
                          <p className="text-xs mt-0.5 text-[#786A70]">
                            <span className="font-semibold text-[#641E35]">{f.menteeName}</span> •{" "}
                            <span className={f.status === "Overdue" ? "text-[#641E35] font-semibold" : ""}>
                              Due: {f.dueDate}
                            </span>
                          </p>
                        </div>
                      </div>
                      <Badge variant={f.status === "Overdue" ? "danger" : "warning"}>
                        {f.status}
                      </Badge>
                    </Card>
                  ))}
                </div>
              )}
            </section>
          )}

          {activeTab === "outcomes" && (
            <section className="space-y-4">
              <h2 className="text-lg font-bold font-display text-[#30252A]">
                Intervention Outcomes
              </h2>
              <div className="space-y-3">
                {interventionOutcomes.map((outcome) => (
                  <Card
                    key={outcome.id}
                    className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-sm text-[#30252A]">
                          {outcome.menteeName}
                        </span>
                        <span className="text-xs text-[#786A70]">{outcome.date}</span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#786A70]">
                        Action: {outcome.intervention}
                      </p>
                    </div>
                    <Badge
                      variant={
                        outcome.status === "Positive"
                          ? "success"
                          : outcome.status === "Negative"
                          ? "danger"
                          : "outline"
                      }
                      className="w-fit py-1.5 px-3"
                    >
                      {outcome.status === "Positive" && <TrendingUp className="w-3.5 h-3.5" />}
                      {outcome.status === "Negative" && <TrendingDown className="w-3.5 h-3.5" />}
                      {outcome.status === "Neutral" && <Activity className="w-3.5 h-3.5" />}
                      {outcome.outcome}
                    </Badge>
                  </Card>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          <Card className="p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-bold font-display text-[#30252A] flex items-center gap-2">
              <Presentation className="w-5 h-5 text-[#641E35]" /> Today&apos;s Meetings
            </h2>
            <div className="space-y-3">
              {todaysMeetings.length === 0 ? (
                <p className="text-sm text-[#786A70]">No meetings scheduled for today.</p>
              ) : (
                todaysMeetings.map((mtg) => (
                  <div
                    key={mtg.id}
                    className="p-4 rounded-[16px] bg-[#FBF8F7] border border-[#EADFE2] space-y-2 relative overflow-hidden"
                  >
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#641E35]" />
                    <div className="flex justify-between items-start gap-2 pl-2">
                      <h4 className="font-bold text-sm text-[#30252A]">{mtg.menteeName}</h4>
                      <Badge variant="secondary">{mtg.time}</Badge>
                    </div>
                    <p className="text-xs text-[#786A70] pl-2">{mtg.purpose}</p>
                    <div className="pl-2 pt-1">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[9px] bg-white border border-[#EADFE2] text-xs font-medium text-[#30252A]">
                        {mtg.type === "Online" ? (
                          <Phone className="w-3 h-3 text-[#168F91]" />
                        ) : (
                          <Users className="w-3 h-3 text-[#641E35]" />
                        )}
                        {mtg.location}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
            <Button asChild variant="outline" className="w-full">
              <Link href="/mentor/meetings">
                <Plus className="w-4 h-4" /> Manage Meetings
              </Link>
            </Button>
          </Card>

          <Card className="p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold font-display text-[#30252A] flex items-center gap-2">
                <Users className="w-5 h-5 text-[#641E35]" /> Priority Watchlist
              </h2>
              <Link href="/mentor/students" className="text-xs font-semibold text-[#641E35] hover:underline">
                View All
              </Link>
            </div>
            <div className="space-y-2.5">
              {atRiskStudents.map((student) => (
                <div
                  key={student.id}
                  className="flex items-center justify-between p-3 rounded-[14px] bg-[#FAEDF0]/65 border border-[#EAC2CE]/70"
                >
                  <Link href={`/mentor/students/${student.id}`} className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-[11px] bg-white border border-[#EADFE2] flex items-center justify-center font-bold text-[#641E35] text-sm shrink-0">
                      {student.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-[#30252A] truncate">{student.name}</p>
                      <p className="text-xs font-semibold text-[#641E35]">{student.status}</p>
                    </div>
                  </Link>
                  <Link
                    href="/mentor/messages"
                    aria-label={`Message ${student.name}`}
                    className="p-2 rounded-[10px] bg-white border border-[#EADFE2] text-[#641E35] hover:bg-[#641E35] hover:text-white transition-colors shrink-0"
                  >
                    <MessageSquare className="w-4 h-4" />
                  </Link>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </PageEntrance>
  );
}
