"use client";

import React, { useEffect, useState } from "react";
import { mentorApi } from "@/lib/portal-api";
import { LazyCohortRiskDonutChart, LazyMarksColumnBarChart } from "@/components/charts/LazyCharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageEntrance } from "@/components/ui/MotionPrimitives";
import { Skeleton } from "@/components/ui/Skeleton";

type AnalyticsData = Awaited<ReturnType<typeof mentorApi.getAnalytics>>;

const RISK_COLORS: Record<string, string> = {
  Excelling: "#168F91",
  "On Track": "#35B6B0",
  "Needs Attention": "#7B2945",
  "At Risk": "#481629",
};

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    mentorApi
      .getAnalytics()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full rounded-[20px]" />
        <Skeleton className="h-72 w-full rounded-[20px]" />
      </div>
    );
  }

  return (
    <PageEntrance className="space-y-6 pb-8">
      <PageHeader
        eyebrow="Cohort Intelligence"
        title="Mentor Analytics"
        description="Real PostgreSQL SQL aggregations across your 10 assigned B.Tech CSE students."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Assigned Students", value: String(data.summary.totalStudents), note: "Active mentees", tone: "text-[#30252A]" },
          { label: "Cohort Avg CGPA", value: data.summary.averageCgpa.toFixed(2), note: "Across 6 semesters", tone: "text-[#641E35]" },
          { label: "Avg Attendance", value: `${data.summary.averageAttendance}%`, note: "Semester 6", tone: "text-[#168F91]" },
          {
            label: "Active Cases",
            value: String(
              data.interventionStats
                .filter((i) => i.status === "Pending" || i.status === "Active")
                .reduce((acc, cur) => acc + cur.count, 0)
            ),
            note: "Interventions & follow-ups",
            tone: "text-[#481629]",
          },
        ].map((stat) => (
          <Card key={stat.label} className="p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#786A70]">
              {stat.label}
            </p>
            <p className={`text-3xl font-extrabold font-display mt-2 ${stat.tone}`}>{stat.value}</p>
            <p className="text-xs text-[#786A70] mt-1">{stat.note}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>6-Semester Cohort Average Marks (%)</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <LazyMarksColumnBarChart
              data={data.semesterTrends}
              xKey="semester"
              yKey="avgMarks"
              seriesName="Avg Marks %"
            />
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Cohort Risk Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-72 flex flex-col sm:flex-row items-center justify-center gap-4">
            <div className="w-full sm:w-1/2 h-52">
              <LazyCohortRiskDonutChart data={data.riskDistribution} />
            </div>
            <div className="space-y-3 text-xs w-full sm:w-auto">
              {data.riskDistribution.map((item) => (
                <div key={item.name} className="flex items-center justify-between gap-4">
                  <span className="flex items-center gap-2 text-[#30252A] font-medium">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: RISK_COLORS[item.name] || "#641E35" }}
                    />
                    {item.name}
                  </span>
                  <span className="font-bold text-[#30252A]">{item.count} students</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </PageEntrance>
  );
}
