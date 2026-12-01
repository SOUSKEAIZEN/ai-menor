"use client";

import React from "react";
import { Award, Book, Clock, Sparkles, Trophy, TrendingUp } from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import { useDemoStore } from "@/store/demo-state";
import { LazySgpaAreaChart } from "@/components/charts/LazyCharts";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageEntrance } from "@/components/ui/MotionPrimitives";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

export default function Progress() {
  const { user, subjects, semesters, results, achievements, feedback, loadingStudent } =
    useDemoStore(
      useShallow((s) => ({
        user: s.user,
        subjects: s.subjects,
        semesters: s.semesters,
        results: s.results,
        achievements: s.achievements,
        feedback: s.feedback,
        loadingStudent: s.loadingStudent,
      }))
    );

  const sortedSubjects = [...subjects].sort((a, b) => b.progress - a.progress);
  const strongest = sortedSubjects[0];
  const weakest = sortedSubjects[sortedSubjects.length - 1];

  const chartData = semesters.map((sem) => ({
    name: `Sem ${sem.semesterNumber}`,
    sgpa: sem.sgpa,
    avgMarks: sem.averageMarks,
  }));

  if (loadingStudent && subjects.length === 0) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <PageEntrance className="space-y-6 pb-8">
      <PageHeader
        eyebrow="Six-Semester Academic Analytics"
        title="My Progress"
        description="Track your cumulative CGPA, semester SGPA trajectory, subject marks, and earned achievements."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: "Cumulative CGPA", value: user.gpa, icon: Award, trend: "Scale of 10.0", tone: "maroon" },
          { title: "Sem 6 Attendance", value: `${user.overallAttendance}%`, icon: Clock, trend: "Target: 85%", tone: "turquoise" },
          { title: "Subjects Passed", value: user.subjectsPassed.toString(), icon: Book, trend: `${results.length} total courses`, tone: "maroon" },
          { title: "Achievements", value: achievements.length.toString(), icon: Trophy, trend: `${user.goalsAchieved} goals done`, tone: "turquoise" },
        ].map((stat) => (
          <Card key={stat.title} className="p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#786A70]">
                {stat.title}
              </h3>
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
            <p className="text-3xl font-extrabold font-display text-[#30252A]">{stat.value}</p>
            <p className="text-xs text-[#786A70] mt-1">{stat.trend}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>6-Semester SGPA Trajectory</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-60 w-full">
                <LazySgpaAreaChart
                  data={chartData}
                  xKey="name"
                  yKey="sgpa"
                  seriesName="Semester SGPA"
                  gradientId="turquoiseFill"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="p-6 space-y-4">
            <h2 className="text-lg font-bold font-display text-[#30252A]">Semester-Wise Results</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {semesters.map((sem) => (
                <div key={sem.semesterId} className="p-4 rounded-[14px] bg-[#FBF8F7] border border-[#EADFE2] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[#481629]">{sem.name}</span>
                    <Badge variant={sem.isCurrent ? "ai" : "outline"}>{sem.academicTerm}</Badge>
                  </div>
                  <p className="text-2xl font-extrabold font-display text-[#168F91]">
                    {sem.sgpa.toFixed(2)} <span className="text-xs font-medium text-[#786A70]">SGPA</span>
                  </p>
                  <p className="text-xs text-[#786A70]">
                    Avg Marks: {sem.averageMarks}% • Credits: {sem.creditsEarned}/{sem.creditsTotal}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6 space-y-5">
            <h2 className="text-lg font-bold font-display text-[#30252A]">
              Semester 6 Subject Performance
            </h2>
            <div className="space-y-4">
              {subjects.map((sub) => (
                <div key={sub.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-[#30252A]">
                      {sub.name} ({sub.code})
                    </span>
                    <div className="flex items-center gap-2">
                      {sub.gradeLetter && <Badge variant="outline">Grade {sub.gradeLetter}</Badge>}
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
                      <span className="text-xs font-bold text-[#30252A] tabular-nums w-9 text-right">
                        {sub.progress}%
                      </span>
                    </div>
                  </div>
                  <ProgressBar
                    value={sub.progress}
                    tone={sub.status === "Needs Attention" ? "maroon" : "turquoise"}
                  />
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card variant="ai" className="p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#168F91]" />
              <h2 className="text-lg font-bold font-display text-[#30252A]">Growth Summary</h2>
            </div>
            <p className="text-sm text-[#30252A] leading-relaxed">
              {feedback?.reviews[0]?.overallRemarks ||
                "Your cumulative progress and subject mastery are continuously tracked across all six semesters."}
            </p>
            {strongest && weakest && (
              <div className="space-y-2.5 pt-2">
                <div className="p-3.5 rounded-[12px] bg-white/90 border border-[#35B6B0]/30">
                  <p className="text-[11px] font-bold uppercase text-[#168F91]">Strongest</p>
                  <p className="text-sm font-bold text-[#30252A]">{strongest.name}</p>
                </div>
                <div className="p-3.5 rounded-[12px] bg-[#FAEDF0] border border-[#EAC2CE]">
                  <p className="text-[11px] font-bold uppercase text-[#641E35]">Focus Area</p>
                  <p className="text-sm font-bold text-[#481629]">{weakest.name}</p>
                </div>
              </div>
            )}
          </Card>

          <Card className="p-6 space-y-3">
            <h2 className="text-lg font-bold font-display text-[#30252A] flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#641E35]" /> Achievements
            </h2>
            {achievements.map((ach) => (
              <div key={ach.id} className="p-3.5 rounded-[12px] bg-[#FBF8F7] border border-[#EADFE2]">
                <p className="font-bold text-sm text-[#481629]">{ach.title}</p>
                <p className="text-xs text-[#168F91] font-semibold mt-0.5">{ach.category}</p>
                {ach.description && <p className="text-xs text-[#786A70] mt-1">{ach.description}</p>}
              </div>
            ))}
          </Card>
        </div>
      </div>
    </PageEntrance>
  );
}
