"use client";

import React from "react";
import { AlertCircle, Calendar, CheckCircle2, XCircle } from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import { useDemoStore } from "@/store/demo-state";
import { LazyAttendanceTargetBarChart } from "@/components/charts/LazyCharts";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageEntrance } from "@/components/ui/MotionPrimitives";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export default function Attendance() {
  const { user, subjects, studySessions, loadingStudent, studentError, hydrateStudentData } =
    useDemoStore(
      useShallow((s) => ({
        user: s.user,
        subjects: s.subjects,
        studySessions: s.studySessions,
        loadingStudent: s.loadingStudent,
        studentError: s.studentError,
        hydrateStudentData: s.hydrateStudentData,
      }))
    );

  if (loadingStudent && subjects.length === 0) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
              Unable to load attendance analytics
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

  const TOTAL_CLASSES_PER_SUBJECT = 45;
  const TARGET_ATTENDANCE = 85;
  const totalOverallClasses = subjects.length * TOTAL_CLASSES_PER_SUBJECT;

  const subjectAttendanceData = subjects.map((sub) => {
    const attended = Math.round(TOTAL_CLASSES_PER_SUBJECT * (sub.attendance / 100));
    const missed = TOTAL_CLASSES_PER_SUBJECT - attended;

    let targetStatus = "Safe";
    let needed = 0;
    if (sub.attendance < TARGET_ATTENDANCE) {
      targetStatus = "Warning";
      needed = Math.ceil(
        ((TARGET_ATTENDANCE / 100) * TOTAL_CLASSES_PER_SUBJECT - attended) /
          (1 - TARGET_ATTENDANCE / 100)
      );
    } else if (sub.attendance >= 95) {
      targetStatus = "Excellent";
    } else {
      targetStatus = "Good";
    }

    return { ...sub, attended, missed, targetStatus, needed };
  });

  const totalAttended = subjectAttendanceData.reduce((acc, curr) => acc + curr.attended, 0);
  const totalMissed = subjectAttendanceData.reduce((acc, curr) => acc + curr.missed, 0);
  const overallCurrent =
    totalOverallClasses > 0 ? Math.round((totalAttended / totalOverallClasses) * 100) : 0;
  const isSafe = overallCurrent >= TARGET_ATTENDANCE;

  return (
    <PageEntrance className="space-y-6 pb-8">
      <PageHeader
        eyebrow="Attendance Guardrail"
        title="Attendance Tracker"
        description={`Monitor class presence across courses against the ${TARGET_ATTENDANCE}% minimum threshold.`}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: "Overall Attendance",
            val: `${user.overallAttendance}%`,
            icon: Calendar,
            tone: "maroon",
          },
          {
            title: "Classes Attended",
            val: totalAttended.toString(),
            icon: CheckCircle2,
            tone: "turquoise",
          },
          {
            title: "Classes Missed",
            val: totalMissed.toString(),
            icon: XCircle,
            tone: "maroon",
          },
          {
            title: "Current Standing",
            val: isSafe ? "Safe" : "At Risk",
            icon: AlertCircle,
            tone: isSafe ? "turquoise" : "maroon",
          },
        ].map((s) => (
          <Card key={s.title} className="p-5 flex items-center gap-4">
            <div
              className={cn(
                "w-11 h-11 rounded-[12px] flex items-center justify-center border shrink-0",
                s.tone === "turquoise"
                  ? "bg-[#DDF3F0] text-[#168F91] border-[#35B6B0]/35"
                  : "bg-[#FAEDF0] text-[#641E35] border-[#EAC2CE]"
              )}
            >
              <s.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#786A70]">{s.title}</p>
              <p className="text-2xl font-extrabold font-display text-[#30252A] mt-0.5">{s.val}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Subject Attendance vs {TARGET_ATTENDANCE}% Threshold</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-56 w-full">
                <LazyAttendanceTargetBarChart
                  data={subjectAttendanceData.map((s) => ({ code: s.code, attendance: s.attendance }))}
                  target={TARGET_ATTENDANCE}
                />
              </div>
            </CardContent>
          </Card>

          {/* Desktop Table + Mobile Cards */}
          <Card>
            <CardHeader>
              <CardTitle>Subject Attendance Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#EADFE2] text-[#786A70] text-xs uppercase tracking-wider">
                      <th className="pb-3 font-semibold">Subject</th>
                      <th className="pb-3 font-semibold">Present</th>
                      <th className="pb-3 font-semibold">Absent</th>
                      <th className="pb-3 font-semibold">Rate</th>
                      <th className="pb-3 font-semibold">Status</th>
                      <th className="pb-3 font-semibold">Target ({TARGET_ATTENDANCE}%)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EADFE2]">
                    {subjectAttendanceData.map((r) => (
                      <tr key={r.id} className="text-[#30252A] hover:bg-[#FAEDF0]/35 transition-colors">
                        <td className="py-3.5 font-semibold">{r.name}</td>
                        <td className="py-3.5 tabular-nums">{r.attended}</td>
                        <td className="py-3.5 text-[#641E35] font-medium tabular-nums">{r.missed}</td>
                        <td className="py-3.5 font-bold tabular-nums">{r.attendance}%</td>
                        <td className="py-3.5">
                          <Badge
                            variant={
                              r.targetStatus === "Warning"
                                ? "warning"
                                : r.targetStatus === "Excellent"
                                ? "success"
                                : "secondary"
                            }
                          >
                            {r.targetStatus}
                          </Badge>
                        </td>
                        <td className="py-3.5 text-xs text-[#786A70]">
                          {r.needed > 0 ? `Needs ${r.needed} classes` : "On track"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-1 gap-3 md:hidden">
                {subjectAttendanceData.map((r) => (
                  <div key={r.id} className="p-4 rounded-[16px] bg-[#FBF8F7] border border-[#EADFE2] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-[#30252A]">{r.name}</span>
                      <Badge variant={r.targetStatus === "Warning" ? "warning" : "success"}>
                        {r.targetStatus}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs text-[#786A70]">
                      <span>Present: {r.attended} • Absent: {r.missed}</span>
                      <span className="font-bold text-[#30252A]">{r.attendance}%</span>
                    </div>
                    <p className="text-xs text-[#168F91] font-medium">
                      {r.needed > 0 ? `Needs ${r.needed} consecutive classes` : "Above target threshold"}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Scheduled Sessions */}
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Scheduled Sessions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {studySessions.map((session) => (
              <div
                key={session.id}
                className="flex items-start gap-3 p-3.5 rounded-[14px] border border-[#EADFE2] bg-[#FBF8F7]"
              >
                <div className="mt-0.5 shrink-0">
                  {session.status === "Completed" ? (
                    <CheckCircle2 className="w-4 h-4 text-[#168F91]" />
                  ) : session.status === "Missed" ? (
                    <XCircle className="w-4 h-4 text-[#641E35]" />
                  ) : (
                    <Calendar className="w-4 h-4 text-[#641E35]" />
                  )}
                </div>
                <div className="min-w-0">
                  <h4 className="font-semibold text-sm text-[#30252A]">{session.subjectName}</h4>
                  <p className="text-xs text-[#786A70] mt-0.5">
                    {session.date} • {session.time}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </PageEntrance>
  );
}
