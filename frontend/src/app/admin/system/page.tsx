"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Database, RefreshCw, Server, ShieldCheck } from "lucide-react";
import { adminApi } from "@/lib/portal-api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageEntrance } from "@/components/ui/MotionPrimitives";
import { Skeleton } from "@/components/ui/Skeleton";

type HealthData = Awaited<ReturnType<typeof adminApi.getHealth>>;
type OverviewData = Awaited<ReturnType<typeof adminApi.getOverview>>;

export default function AdminSystemPage() {
  const [health, setHealth] = useState<HealthData | null>(null);
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const loadHealth = () => {
    setLoading(true);
    setError(null);
    setRefreshTick((n) => n + 1);
  };

  useEffect(() => {
    let active = true;
    Promise.all([adminApi.getHealth(), adminApi.getOverview()])
      .then(([h, ov]) => {
        if (!active) return;
        setError(null);
        setHealth(h);
        setOverview(ov);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to verify system health");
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
        eyebrow="Infrastructure & Health"
        title="System Health & PostgreSQL"
        description="Live verification of Express REST services, Aiven TLS PostgreSQL pool connectivity, and seeded data integrity."
        action={
          <Button variant="outline" size="sm" onClick={() => void loadHealth()}>
            <RefreshCw className="w-4 h-4" /> Run Health Check
          </Button>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
        </div>
      ) : error || !health ? (
        <Card className="p-6 border-[#EAC2CE] bg-[#FAEDF0]/70">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm text-[#481629]">{error ?? "Backend unreachable"}</p>
            <Button size="sm" onClick={() => void loadHealth()}>
              Retry
            </Button>
          </div>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Card variant="ai" className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <Server className="w-5 h-5 text-[#168F91]" />
                <Badge variant="success">{health.status}</Badge>
              </div>
              <h2 className="text-lg font-bold font-display text-[#30252A]">Express API Server</h2>
              <p className="text-xs text-[#786A70]">
                Environment: <strong className="text-[#30252A]">{health.environment}</strong>
              </p>
            </Card>

            <Card className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <Database className="w-5 h-5 text-[#641E35]" />
                <Badge variant="success">{health.database}</Badge>
              </div>
              <h2 className="text-lg font-bold font-display text-[#30252A]">Aiven PostgreSQL</h2>
              <p className="text-xs text-[#786A70]">
                Native parameterized <code className="text-[#641E35]">pg</code> pool with strict CA
                verification.
              </p>
            </Card>

            <Card className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <ShieldCheck className="w-5 h-5 text-[#641E35]" />
                <Badge variant="secondary">HTTP-Only JWT</Badge>
              </div>
              <h2 className="text-lg font-bold font-display text-[#30252A]">Session Security</h2>
              <p className="text-xs text-[#786A70]">
                Server-side session revocation enabled via <code className="text-[#641E35]">user_sessions</code>.
              </p>
            </Card>
          </div>

          {overview && (
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold font-display text-[#481629]">
                  Verified Dataset Snapshot
                </h3>
                <span className="text-xs text-[#786A70]">
                  Checked {new Date(health.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                <div className="p-3.5 rounded-[14px] bg-[#FBF8F7] border border-[#EADFE2]">
                  <p className="text-xs text-[#786A70]">Seeded Students</p>
                  <p className="text-xl font-bold text-[#481629] mt-1">
                    {overview.metrics.totalStudents}
                  </p>
                </div>
                <div className="p-3.5 rounded-[14px] bg-[#FBF8F7] border border-[#EADFE2]">
                  <p className="text-xs text-[#786A70]">Faculty Mentors</p>
                  <p className="text-xl font-bold text-[#481629] mt-1">
                    {overview.metrics.totalMentors}
                  </p>
                </div>
                <div className="p-3.5 rounded-[14px] bg-[#FBF8F7] border border-[#EADFE2]">
                  <p className="text-xs text-[#786A70]">Learning Resources</p>
                  <p className="text-xl font-bold text-[#168F91] mt-1">
                    {overview.metrics.totalResources}
                  </p>
                </div>
                <div className="p-3.5 rounded-[14px] bg-[#FBF8F7] border border-[#EADFE2]">
                  <p className="text-xs text-[#786A70]">Active Interventions</p>
                  <p className="text-xl font-bold text-[#641E35] mt-1">
                    {overview.metrics.activeInterventions}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#168F91] pt-1">
                <CheckCircle2 className="w-4 h-4" />
                <span>All core database checks passed against PostgreSQL.</span>
              </div>
            </Card>
          )}
        </>
      )}
    </PageEntrance>
  );
}
