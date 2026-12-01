"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import { useDemoStore } from "@/store/demo-state";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Tabs } from "@/components/ui/Tabs";
import { PageEntrance } from "@/components/ui/MotionPrimitives";

export default function AlertsPage() {
  const { mentoringPriorities, actionPriority } = useDemoStore(
    useShallow((s) => ({
      mentoringPriorities: s.mentoringPriorities,
      actionPriority: s.actionPriority,
    }))
  );

  const renderAlertList = (category?: string) => {
    const list = mentoringPriorities.filter((a) =>
      category ? a.type === category : true
    );

    if (list.length === 0) {
      return (
        <EmptyState
          icon={<CheckCircle2 className="w-5 h-5 text-[#168F91]" />}
          title="No alerts in this category"
          description="All student indicators in this category are currently healthy."
        />
      );
    }

    return (
      <div className="space-y-3.5">
        {list.map((a) => (
          <Card key={a.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#641E35]" />
            <div className="pl-2 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#641E35]" />
                <span className="font-bold text-base text-[#30252A]">{a.menteeName}</span>
                <Badge variant={a.status === "Actioned" ? "success" : "danger"}>
                  {a.status === "Pending" ? a.type : a.status}
                </Badge>
              </div>
              <p className="text-sm font-semibold text-[#481629]">{a.suggestion}</p>
              <p className="text-xs text-[#786A70]">{a.evidence}</p>
            </div>

            <div className="flex flex-wrap gap-2 pl-2 md:pl-0 shrink-0">
              <Button asChild variant="outline" size="sm">
                <Link href={`/mentor/students/${a.menteeId}`}>View Student</Link>
              </Button>
              <Button
                size="sm"
                disabled={a.status !== "Pending"}
                onClick={() => actionPriority(a.id, a.suggestion)}
              >
                {a.status === "Actioned" ? "Actioned" : "Take Action"}
              </Button>
            </div>
          </Card>
        ))}
      </div>
    );
  };

  return (
    <PageEntrance className="space-y-6 pb-8">
      <PageHeader
        eyebrow="Risk Monitoring"
        title="Student Alerts"
        description="Prioritized academic, attendance, and advising signals requiring mentor action."
      />
      <Tabs
        tabs={[
          { id: "all", label: "All Alerts", content: renderAlertList() },
          { id: "academic", label: "Academic", content: renderAlertList("Academic") },
          { id: "attendance", label: "Attendance", content: renderAlertList("Attendance") },
        ]}
      />
    </PageEntrance>
  );
}
