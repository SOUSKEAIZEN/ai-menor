"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Calendar,
  Megaphone,
  ShieldCheck,
  Users,
} from "lucide-react";
import { adminApi } from "@/lib/portal-api";
import { LazySgpaAreaChart } from "@/components/charts/LazyCharts";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageEntrance } from "@/components/ui/MotionPrimitives";
import { Skeleton } from "@/components/ui/Skeleton";

type OverviewData = Awaited<ReturnType<typeof adminApi.getOverview>>;
type AnnouncementList = Awaited<ReturnType<typeof adminApi.getAnnouncements>>["announcements"];

export default function AdminDashboardPage() {
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [announcements, setAnnouncements] = useState<AnnouncementList>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const loadData = () => {
    setLoading(true);
    setError(null);
    setRefreshTick((n) => n + 1);
  };

  useEffect(() => {
    let active = true;
    Promise.all([adminApi.getOverview(), adminApi.getAnnouncements()])
      .then(([ov, ann]) => {
        if (!active) return;
        setError(null);
        setOverview(ov);
        setAnnouncements(ann.announcements);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load admin overview");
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
        <Skeleton className="h-12 w-full max-w-[280px]" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <Skeleton className="h-80" />
      </div>
    );
  }

  if (error || !overview) {
    return (
      <Card className="p-6 border-[#EAC2CE] bg-[#FAEDF0]/70">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold font-display text-[#481629]">
              Unable to load institutional overview
            </h2>
            <p className="text-sm text-[#786A70] mt-1">{error ?? "Unknown error"}</p>
          </div>
          <Button onClick={() => void loadData()} variant="primary" size="sm">
            Retry
          </Button>
        </div>
      </Card>
    );
  }

  const { metrics, attentionRequired, semesterTrends, interventionOutcomes, recentActivity } =
    overview;

  const stats = [
    {
      label: "Enrolled Students",
      value: metrics.totalStudents.toString(),
      meta: "B.Tech CSE Cohort",
      icon: Users,
      tone: "maroon",
    },
    {
      label: "Active Mentors",
      value: metrics.totalMentors.toString(),
      meta: `${metrics.activeInterventions} active interventions`,
      icon: ShieldCheck,
      tone: "turquoise",
    },
    {
      label: "Cohort Avg CGPA",
      value: metrics.averageCgpa.toFixed(2),
      meta: "Cumulative 6-Semester Avg",
      icon: BookOpen,
      tone: "maroon",
    },
    {
      label: "Cohort Attendance",
      value: `${metrics.averageAttendance.toFixed(1)}%`,
      meta: `${metrics.atRiskCount} requiring attention`,
      icon: Calendar,
      tone: metrics.atRiskCount > 0 ? "maroon" : "turquoise",
    },
  ];

  return (
    <PageEntrance className="space-y-6 pb-8">
      <PageHeader
        eyebrow="Institutional Operations"
        title="Admin Control Overview"
        description="Real-time PostgreSQL snapshot across cohort academics, mentoring interventions, and platform audit logs."
        action={
          <>
            <Link href="/admin/students">
              <Button variant="secondary" size="sm">
                View Cohort
              </Button>
            </Link>
            <Link href="/admin/analytics">
              <Button variant="primary" size="sm">
                Full Analytics <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          const isTurquoise = s.tone === "turquoise";
          return (
            <Card key={s.label} variant="interactive" className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#786A70]">
                    {s.label}
                  </p>
                  <p className="text-2xl font-extrabold font-display text-[#481629] mt-1.5 tabular-nums">
                    {s.value}
                  </p>
                  <p className="text-xs text-[#786A70] mt-1">{s.meta}</p>
                </div>
                <div
                  className={`w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0 ${
                    isTurquoise
                      ? "bg-[#DDF3F0] text-[#168F91] border border-[#35B6B0]/30"
                      : "bg-[#FAEDF0] text-[#641E35] border border-[#EAC2CE]"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Cohort Performance Across Semesters</CardTitle>
              <p className="text-xs text-[#786A70] mt-1">
                Institutional average SGPA &amp; marks progression across Semesters 1–6
              </p>
            </div>
            <Badge variant="ai">Live DB Metrics</Badge>
          </CardHeader>
          <CardContent className="h-72">
            <LazySgpaAreaChart
              data={semesterTrends}
              xKey="semester"
              yKey="avgSgpa"
              seriesName="Avg SGPA"
              gradientId="adminSgpaGrad"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#641E35]" />
              <CardTitle>Attention Queue</CardTitle>
            </div>
            <Badge variant="warning">{attentionRequired.length} Flagged</Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            {attentionRequired.length === 0 ? (
              <p className="text-sm text-[#786A70] py-6 text-center">
                No students currently flagged at risk.
              </p>
            ) : (
              attentionRequired.map((stu) => (
                <div
                  key={stu.studentId}
                  className="p-3 rounded-[14px] border border-[#EAC2CE] bg-[#FAEDF0]/55 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#30252A] truncate">{stu.name}</p>
                    <p className="text-xs text-[#786A70]">
                      {stu.studentCode} &bull; CGPA {stu.cgpa.toFixed(2)} &bull;{" "}
                      {stu.attendance}% att.
                    </p>
                  </div>
                  <Badge variant={stu.riskLevel === "At Risk" ? "danger" : "warning"}>
                    {stu.riskLevel}
                  </Badge>
                </div>
              ))
            )}
            <Link href="/admin/students" className="block pt-1">
              <Button variant="outline" size="sm" className="w-full">
                Open Student Directory
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-[#641E35]" />
              <CardTitle>Institutional Announcements</CardTitle>
            </div>
            <Badge variant="secondary">{announcements.length} Active</Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            {announcements.length === 0 ? (
              <p className="text-sm text-[#786A70] py-4">No published announcements.</p>
            ) : (
              announcements.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-[14px] border border-[#EADFE2] bg-white/80 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#481629]">{item.title}</p>
                    <Badge variant={item.priority === "High" ? "danger" : "secondary"}>
                      {item.audience}
                    </Badge>
                  </div>
                  <p className="text-xs text-[#786A70] leading-relaxed">{item.content}</p>
                  <p className="text-[11px] text-[#786A70]/85">
                    Published {new Date(item.published_at).toLocaleDateString()}
                    {item.author_name ? ` by ${item.author_name}` : ""}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#168F91]" />
              <CardTitle>Recent Activity &amp; Interventions</CardTitle>
            </div>
            <Link href="/admin/audit-logs">
              <Button variant="ghost" size="sm">
                Audit Logs
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-4">
            {interventionOutcomes.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {interventionOutcomes.map((o) => (
                  <Badge key={o.status} variant={o.status === "Positive" ? "success" : "secondary"}>
                    {o.status}: {o.count}
                  </Badge>
                ))}
              </div>
            )}
            <div className="space-y-2.5">
              {recentActivity.length === 0 ? (
                <p className="text-sm text-[#786A70]">No recent activity recorded yet.</p>
              ) : (
                recentActivity.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-[12px] border border-[#EADFE2] bg-[#FBF8F7]"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#30252A] truncate">
                        <span className="text-[#641E35]">{log.actor_login_id}</span> &bull;{" "}
                        {log.action}
                      </p>
                      <p className="text-[11px] text-[#786A70] truncate">
                        {log.details ?? log.resource_type}
                      </p>
                    </div>
                    <Badge variant={log.status === "SUCCESS" ? "success" : "danger"}>
                      {log.status}
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </PageEntrance>
  );
}
