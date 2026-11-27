"use client";

import React, { useEffect, useState } from "react";
import { Award, BarChart3, CheckCircle2, TrendingUp } from "lucide-react";
import { adminApi } from "@/lib/portal-api";
import { LazyMarksColumnBarChart, LazySgpaAreaChart } from "@/components/charts/LazyCharts";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageEntrance } from "@/components/ui/MotionPrimitives";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Skeleton } from "@/components/ui/Skeleton";

type AnalyticsData = Awaited<ReturnType<typeof adminApi.getAnalytics>>;
type AttendanceData = Awaited<ReturnType<typeof adminApi.getAttendance>>;

export default function AdminAnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [attendance, setAttendance] = useState<AttendanceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const loadAnalytics = () => {
    setLoading(true);
    setError(null);
    setRefreshTick((n) => n + 1);
  };

  useEffect(() => {
    let active = true;
    Promise.all([adminApi.getAnalytics(), adminApi.getAttendance()])
      .then(([an, att]) => {
        if (!active) return;
        setError(null);
        setAnalytics(an);
        setAttendance(att);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load analytics");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshTick]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <Skeleton className="h-80" />
      </div>
    );
  }

  if (error || !analytics) {
    return (
      <Card className="p-6 border-[#EAC2CE] bg-[#FAEDF0]/70">
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm text-[#481629]">{error ?? "Unable to load analytics"}</p>
          <Button size="sm" onClick={() => void loadAnalytics()}>
            Retry
          </Button>
        </div>
      </Card>
    );
  }

  const { summary, semesterPerformance, subjectPerformance, attendanceDistribution } = analytics;
  const topStudent = summary.highestPerformingStudent;

  return (
    <PageEntrance className="space-y-6 pb-8">
      <PageHeader
        eyebrow="Institutional Intelligence"
        title="Academic Analytics"
        description="Aggregated cohort metrics computed directly from PostgreSQL academic records, attendance, and mentoring outcomes."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#786A70]">
            Cohort Avg CGPA
          </p>
          <p className="text-2xl font-extrabold font-display text-[#481629] mt-1.5 tabular-nums">
            {summary.averageCgpa.toFixed(2)}
          </p>
          <p className="text-xs text-[#786A70] mt-1">{summary.totalStudents} active students</p>
        </Card>

        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#786A70]">
            Cohort Attendance
          </p>
          <p className="text-2xl font-extrabold font-display text-[#168F91] mt-1.5 tabular-nums">
            {summary.averageAttendance.toFixed(1)}%
          </p>
          <p className="text-xs text-[#786A70] mt-1">Target minimum 85.0%</p>
        </Card>

        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#786A70]">
            Attention Flagged
          </p>
          <p className="text-2xl font-extrabold font-display text-[#641E35] mt-1.5 tabular-nums">
            {summary.studentsRequiringAttention}
          </p>
          <p className="text-xs text-[#786A70] mt-1">At Risk or Needs Attention</p>
        </Card>

        <Card variant="ai" className="p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#168F91]">
              Top Performer
            </p>
            <Award className="w-4 h-4 text-[#168F91]" />
          </div>
          <p className="text-lg font-bold font-display text-[#30252A] mt-1 truncate">
            {topStudent ? topStudent.name : "N/A"}
          </p>
          <p className="text-xs text-[#786A70] mt-0.5">
            {topStudent
              ? `CGPA ${topStudent.cgpa.toFixed(2)} • ${topStudent.attendance}% att.`
              : "No records"}
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#168F91]" />
              <CardTitle>Semester SGPA Trajectory</CardTitle>
            </div>
            <Badge variant="ai">Semesters 1–6</Badge>
          </CardHeader>
          <CardContent className="h-72">
            <LazySgpaAreaChart
              data={semesterPerformance}
              xKey="semester"
              yKey="avgSgpa"
              seriesName="Cohort SGPA"
              gradientId="sgpaTrendGrad"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#641E35]" />
              <CardTitle>Lowest Cohort Average Subjects</CardTitle>
            </div>
            <Badge variant="secondary">Focus Areas</Badge>
          </CardHeader>
          <CardContent className="h-72">
            <LazyMarksColumnBarChart
              data={subjectPerformance}
              xKey="code"
              yKey="avgMarks"
              seriesName="Avg Marks (%)"
              radius={8}
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 space-y-4">
          <CardTitle>Attendance Distribution</CardTitle>
          <div className="space-y-3">
            {attendanceDistribution.map((b) => {
              const pct =
                summary.totalStudents > 0
                  ? Math.round((b.count / summary.totalStudents) * 100)
                  : 0;
              return (
                <div key={b.bucket} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#30252A]">{b.bucket}</span>
                    <span className="text-[#786A70]">
                      {b.count} students ({pct}%)
                    </span>
                  </div>
                  <ProgressBar
                    value={pct}
                    tone={b.bucket.includes("<75") ? "maroon" : "turquoise"}
                  />
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <CardTitle>Student Attendance Guardrail</CardTitle>
            <Badge variant="outline">
              <CheckCircle2 className="w-3 h-3 text-[#168F91]" /> Sorted Ascending
            </Badge>
          </div>
          <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
            {(attendance?.students ?? []).map((row) => (
              <div
                key={row.studentId}
                className="flex items-center justify-between p-2.5 rounded-[12px] border border-[#EADFE2] bg-[#FBF8F7]"
              >
                <div>
                  <p className="text-xs font-semibold text-[#30252A]">{row.name}</p>
                  <p className="text-[11px] text-[#786A70]">{row.studentCode}</p>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-bold text-[#481629] tabular-nums">
                    {row.attendance}%
                  </span>
                  <Badge
                    variant={
                      row.status === "Safe"
                        ? "success"
                        : row.status === "Borderline"
                        ? "warning"
                        : "danger"
                    }
                  >
                    {row.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </PageEntrance>
  );
}
