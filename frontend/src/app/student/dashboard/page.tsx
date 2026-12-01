"use client";

import React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Bell,
  BookOpen,
  Bot,
  Calendar,
  CheckCircle2,
  CheckSquare,
  Clock,
  MessageSquare,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import { useDemoStore } from "@/store/demo-state";
import { LazyStudentProgressBarChart } from "@/components/charts/LazyCharts";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { PageEntrance } from "@/components/ui/MotionPrimitives";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

export default function StudentDashboard() {
  const {
    user,
    subjects,
    tasks,
    goals,
    mentor,
    studySessions,
    notifications,
    loadingStudent,
    studentError,
    hydrateStudentData,
  } = useDemoStore(
    useShallow((s) => ({
      user: s.user,
      subjects: s.subjects,
      tasks: s.tasks,
      goals: s.goals,
      mentor: s.mentor,
      studySessions: s.studySessions,
      notifications: s.notifications,
      loadingStudent: s.loadingStudent,
      studentError: s.studentError,
      hydrateStudentData: s.hydrateStudentData,
    }))
  );

  if (loadingStudent && subjects.length === 0) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <Skeleton className="h-72" />
      </div>
    );
  }

  if (studentError && subjects.length === 0) {
    return (
      <Card className="p-6 border-[#E7C6CF] bg-[#FAEDF0]/60">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold font-display text-[#481629]">
              Unable to load student workspace
            </h2>
            <p className="text-sm text-[#786A70] mt-1">{studentError}</p>
          </div>
          <Button onClick={() => hydrateStudentData()} variant="primary" size="sm">
            Retry
          </Button>
        </div>
      </Card>
    );
  }

  const activeGoals = goals.filter((g) => g.status === "Active").length;
  const pendingTasks = tasks.filter((t) => t.status !== "Completed").length;
  const overdueTasks = tasks.filter((t) => t.status === "Overdue").length;
  const completedTasks = tasks.filter((t) => t.status === "Completed").length;
  const needsAttentionSubjects = subjects.filter((s) => s.status === "Needs Attention");
  const focusSubject = needsAttentionSubjects[0] ?? subjects[0];

  const priorities = [
    ...tasks
      .filter((t) => t.status === "Overdue")
      .map((t) => ({
        title: t.title,
        time: `Overdue • ${t.due}`,
        type: "Task",
        href: `/student/tasks/${t.id}`,
        urgent: true,
      })),
    ...tasks
      .filter((t) => t.status === "Pending" && t.due.toLowerCase().includes("today"))
      .map((t) => ({
        title: t.title,
        time: `Due ${t.due}`,
        type: "Task",
        href: `/student/tasks/${t.id}`,
        urgent: true,
      })),
    ...needsAttentionSubjects.map((s) => ({
      title: `Review ${s.name} concepts`,
      time: "AI Recommended",
      type: "Subject",
      href: `/student/subjects/${s.id}`,
      urgent: false,
    })),
    ...goals
      .filter((g) => g.status === "Active")
      .map((g) => ({
        title: `Goal: ${g.title}`,
        time: `${g.progress}% complete`,
        type: "Goal",
        href: `/student/goals/${g.id}`,
        urgent: false,
      })),
  ].slice(0, 4);

  const chartData = subjects.map((s) => ({
    name: s.code,
    fullName: s.name,
    progress: s.progress,
    attendance: s.attendance,
  }));

  const stats = [
    {
      title: "Academic GPA",
      value: user.gpa,
      subtitle: `${user.subjectsPassed} subjects passed`,
      icon: BookOpen,
      tone: "maroon",
    },
    {
      title: "Attendance",
      value: `${user.overallAttendance}%`,
      subtitle: "Above 85% target",
      icon: Calendar,
      tone: "turquoise",
    },
    {
      title: "Active Goals",
      value: activeGoals.toString(),
      subtitle: `${user.goalsAchieved} achieved total`,
      icon: Target,
      tone: "turquoise",
    },
    {
      title: "Pending Tasks",
      value: pendingTasks.toString(),
      subtitle: overdueTasks > 0 ? `${overdueTasks} overdue` : "All on schedule",
      icon: CheckSquare,
      tone: overdueTasks > 0 ? "maroon" : "turquoise",
    },
  ] as const;

  return (
    <PageEntrance className="space-y-6 pb-8">
      {/* Welcome Banner */}
      <Card variant="blush" className="p-5 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="ai">
                <Sparkles className="w-3 h-3" /> Semester On Track
              </Badge>
              <span className="text-xs font-medium text-[#786A70]">
                Computer Science • {subjects.length} Enrolled Subjects
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-[#481629]">
              Good morning, {user.name.split(" ")[0]}
            </h1>
            <p className="text-sm text-[#30252A]/80 max-w-2xl">
              You have <span className="font-semibold text-[#641E35]">{pendingTasks} pending tasks</span> and{" "}
              <span className="font-semibold text-[#168F91]">{studySessions.filter((s) => s.date === "Today").length} study sessions</span> scheduled today.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Button asChild variant="ai">
              <Link href="/student/ai-mentor">
                <Bot className="w-4 h-4" /> Ask AI Mentor
              </Link>
            </Button>
            <Button asChild>
              <Link href="/student/study-plan">
                <Clock className="w-4 h-4" /> Study Plan
              </Link>
            </Button>
          </div>
        </div>
      </Card>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title} variant="interactive" className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#786A70]">
                {stat.title}
              </span>
              <div
                className={cn(
                  "w-9 h-9 rounded-[11px] flex items-center justify-center border",
                  stat.tone === "turquoise"
                    ? "bg-[#DDF3F0] text-[#168F91] border-[#35B6B0]/35"
                    : "bg-[#FAEDF0] text-[#641E35] border-[#EAC2CE]"
                )}
              >
                <stat.icon className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-extrabold font-display text-[#30252A] tabular-nums">
              {stat.value}
            </p>
            <p className="text-xs text-[#786A70] mt-1.5">{stat.subtitle}</p>
          </Card>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Weekly Review & AI Insight */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Card className="p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-[11px] bg-[#DDF3F0] text-[#168F91] flex items-center justify-center">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <h2 className="text-lg font-bold font-display text-[#30252A]">Weekly Review</h2>
                </div>
                <Badge variant="success">Positive</Badge>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center pb-2.5 border-b border-[#EADFE2]">
                  <span className="text-[#786A70]">Tasks Completed</span>
                  <span className="font-bold text-[#168F91]">{completedTasks}</span>
                </div>
                <div className="flex justify-between items-center pb-2.5 border-b border-[#EADFE2]">
                  <span className="text-[#786A70]">Goals Active</span>
                  <span className="font-bold text-[#30252A]">{activeGoals}</span>
                </div>
                <div>
                  <p className="text-xs text-[#786A70]">Strongest Momentum</p>
                  <p className="font-semibold text-[#30252A] mt-0.5">
                    {subjects.find((s) => s.status === "Strong")?.name || "Overall consistency"}
                  </p>
                </div>
              </div>
            </Card>

            <Card variant="ai" className="p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-[11px] bg-white border border-[#35B6B0]/35 text-[#168F91] flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <h2 className="text-lg font-bold font-display text-[#30252A]">AI Recommendation</h2>
                </div>
                <Badge variant="warning">Focus</Badge>
              </div>
              <p className="text-sm text-[#30252A] leading-relaxed">
                <span className="font-bold text-[#641E35]">{focusSubject?.name}</span> needs focused practice — progress is at{" "}
                <span className="font-semibold">{focusSubject?.progress}%</span> with attendance at{" "}
                <span className="font-semibold">{focusSubject?.attendance}%</span>.
              </p>
              <div className="p-3.5 rounded-[14px] bg-white/85 border border-[#35B6B0]/30">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#168F91]">
                  Next Best Step
                </p>
                <p className="text-xs sm:text-sm font-medium text-[#30252A] mt-1">
                  Review {focusSubject?.topics?.[0]?.name || "core concepts"} during today&apos;s scheduled block.
                </p>
              </div>
            </Card>
          </div>

          {/* Academic Performance Chart */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3 pb-3">
              <div>
                <CardTitle>Course Mastery & Attendance</CardTitle>
                <p className="text-xs text-[#786A70] mt-0.5">
                  Maroon shows topic progress; Turquoise tracks attendance standing.
                </p>
              </div>
              <Link
                href="/student/progress"
                className="text-xs font-semibold text-[#641E35] hover:underline shrink-0"
              >
                Full Progress &rarr;
              </Link>
            </CardHeader>
            <CardContent>
              <div className="h-60 w-full">
                <LazyStudentProgressBarChart data={chartData} />
              </div>
            </CardContent>
          </Card>

          {/* Subject Overview */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold font-display text-[#481629]">Subject Overview</h2>
              <Link href="/student/subjects" className="text-sm font-semibold text-[#641E35] hover:underline">
                View All
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {subjects.map((sub) => (
                <Card key={sub.id} variant="interactive" className="p-5 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <h3 className="font-bold font-display text-base text-[#30252A]">{sub.name}</h3>
                        <p className="text-xs text-[#786A70]">{sub.code} • {sub.credits} Credits</p>
                      </div>
                      <Badge
                        variant={
                          sub.status === "Strong"
                            ? "success"
                            : sub.status === "Average"
                            ? "secondary"
                            : "warning"
                        }
                      >
                        {sub.status}
                      </Badge>
                    </div>
                    <ProgressBar
                      label="Mastery Progress"
                      value={sub.progress}
                      tone={sub.status === "Needs Attention" ? "maroon" : "turquoise"}
                      showLabel
                    />
                  </div>
                  <Button asChild variant="secondary" size="sm" className="w-full">
                    <Link href={`/student/subjects/${sub.id}`}>
                      Open Subject <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </Button>
                </Card>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Today's Priorities */}
          <Card className="p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold font-display text-[#30252A]">Today&apos;s Priorities</h2>
              <Link href="/student/tasks" className="text-xs font-semibold text-[#641E35] hover:underline">
                All Tasks
              </Link>
            </div>
            <div className="space-y-3">
              {priorities.map((rec, i) => (
                <Link
                  key={i}
                  href={rec.href}
                  className={cn(
                    "flex items-start gap-3 p-3.5 rounded-[14px] border transition-all",
                    rec.urgent
                      ? "bg-[#FAEDF0]/70 border-[#EAC2CE] hover:border-[#641E35]"
                      : "bg-[#FBF8F7] border-[#EADFE2] hover:border-[#35B6B0]"
                  )}
                >
                  <div className="mt-0.5 shrink-0">
                    {rec.urgent ? (
                      <AlertCircle className="w-4 h-4 text-[#641E35]" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-[#168F91]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#30252A] truncate">{rec.title}</p>
                    <p className="text-xs text-[#786A70] mt-0.5">
                      {rec.type} • {rec.time}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </Card>

          {/* Learning Goals Snapshot */}
          <Card className="p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold font-display text-[#30252A]">Learning Goals</h2>
              <Link href="/student/goals" className="text-xs font-semibold text-[#641E35] hover:underline">
                Manage
              </Link>
            </div>
            <div className="space-y-4">
              {goals.map((g) => (
                <Link key={g.id} href={`/student/goals/${g.id}`} className="block group">
                  <div className="p-3.5 rounded-[14px] bg-[#FBF8F7] border border-[#EADFE2] group-hover:border-[#35B6B0] transition-colors space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#30252A] group-hover:text-[#641E35] truncate">
                        {g.title}
                      </p>
                      <span className="text-xs font-bold text-[#168F91]">{g.progress}%</span>
                    </div>
                    <ProgressBar value={g.progress} tone="turquoise" size="sm" />
                  </div>
                </Link>
              ))}
            </div>
          </Card>

          {/* Assigned Mentor */}
          <Card className="p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-bold font-display text-[#30252A]">Your Mentor</h2>
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-[14px] bg-gradient-to-br from-[#641E35] to-[#481629] text-white flex items-center justify-center font-bold text-base shrink-0">
                {mentor.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)}
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-sm text-[#30252A] truncate">{mentor.name}</h3>
                <p className="text-xs text-[#786A70] truncate">{mentor.role}</p>
                <p className="text-[11px] text-[#168F91] font-medium">{mentor.department}</p>
              </div>
            </div>

            <div className="p-3.5 rounded-[14px] bg-[#FAEDF0]/70 border border-[#EAC2CE] text-xs space-y-1">
              <p className="font-semibold text-[#641E35]">Next Scheduled Session</p>
              <p className="text-[#30252A] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#641E35]" /> {mentor.nextMeeting}
              </p>
            </div>

            <Button asChild className="w-full">
              <Link href="/student/mentor">
                <MessageSquare className="w-4 h-4" /> Connect with Mentor
              </Link>
            </Button>
          </Card>

          {/* Recent Activity */}
          <Card className="p-5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold font-display text-[#30252A]">Recent Activity</h2>
              <Link href="/student/notifications" className="text-xs font-semibold text-[#641E35] hover:underline">
                View All
              </Link>
            </div>
            <div className="space-y-2.5">
              {notifications.slice(0, 3).map((n) => (
                <div key={n.id} className="flex items-start gap-2.5 text-xs p-2.5 rounded-[12px] bg-[#FBF8F7] border border-[#EADFE2]">
                  <Bell className="w-3.5 h-3.5 text-[#641E35] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="font-semibold text-[#30252A] truncate">{n.title}</p>
                    <p className="text-[#786A70] mt-0.5">{n.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </PageEntrance>
  );
}
