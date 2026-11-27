"use client";

import React, { useEffect, useState } from "react";
import { Bot, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import { adminApi } from "@/lib/portal-api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageEntrance } from "@/components/ui/MotionPrimitives";
import { Skeleton } from "@/components/ui/Skeleton";

type OverviewData = Awaited<ReturnType<typeof adminApi.getOverview>>;

export default function AdminAiGovernancePage() {
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const loadGovernance = () => {
    setLoading(true);
    setError(null);
    setRefreshTick((n) => n + 1);
  };

  useEffect(() => {
    let active = true;
    adminApi
      .getOverview()
      .then((ov) => {
        if (!active) return;
        setError(null);
        setOverview(ov);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load AI telemetry");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshTick]);

  return (
    <PageEntrance className="space-y-6 pb-8">
      <PageHeader
        eyebrow="Early Warning & Recommendations"
        title="AI Telemetry & Guardrails"
        description="Cohort risk classification signals derived from attendance thresholds, SGPA trends, and active mentor interventions."
      />

      {loading ? (
        <Skeleton className="h-64" />
      ) : error || !overview ? (
        <Card className="p-6 border-[#EAC2CE] bg-[#FAEDF0]/70">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm text-[#481629]">{error ?? "Unable to load AI metrics"}</p>
            <Button size="sm" onClick={() => void loadGovernance()}>
              Retry
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card variant="ai">
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <Bot className="w-5 h-5 text-[#168F91]" />
                <CardTitle>Cohort Early-Warning Engine</CardTitle>
              </div>
              <Badge variant="ai">
                <Sparkles className="w-3 h-3" /> Active Rules
              </Badge>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="p-3.5 rounded-[14px] bg-white/85 border border-[#EADFE2] flex items-center justify-between">
                <span className="text-[#30252A]">Students Flagged for Review</span>
                <span className="font-bold text-[#641E35] tabular-nums">
                  {overview.metrics.atRiskCount}
                </span>
              </div>
              <div className="p-3.5 rounded-[14px] bg-white/85 border border-[#EADFE2] flex items-center justify-between">
                <span className="text-[#30252A]">Active Mentoring Interventions</span>
                <span className="font-bold text-[#168F91] tabular-nums">
                  {overview.metrics.activeInterventions}
                </span>
              </div>
              <div className="p-3.5 rounded-[14px] bg-white/85 border border-[#EADFE2] flex items-center justify-between">
                <span className="text-[#30252A]">Attendance Guardrail Threshold</span>
                <span className="font-bold text-[#481629]">85.0% Minimum</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#641E35]" />
                <CardTitle>Intervention Outcome Distribution</CardTitle>
              </div>
              <Badge variant="secondary">Verified Logs</Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              {overview.interventionOutcomes.length === 0 ? (
                <p className="text-sm text-[#786A70]">No completed intervention outcomes yet.</p>
              ) : (
                overview.interventionOutcomes.map((item) => (
                  <div
                    key={item.status}
                    className="p-3.5 rounded-[14px] border border-[#EADFE2] bg-[#FBF8F7] flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#168F91]" />
                      <span className="text-sm font-semibold text-[#30252A]">{item.status}</span>
                    </div>
                    <Badge variant={item.status === "Positive" ? "success" : "secondary"}>
                      {item.count} Cases
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </PageEntrance>
  );
}
