"use client";

import React, { useEffect, useState } from "react";
import { Building2, Clock, Star, UserPlus } from "lucide-react";
import { adminApi } from "@/lib/portal-api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageEntrance } from "@/components/ui/MotionPrimitives";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Skeleton } from "@/components/ui/Skeleton";

type MentorRow = Awaited<ReturnType<typeof adminApi.getMentors>>["mentors"][number];

export default function AdminMentorsPage() {
  const [mentors, setMentors] = useState<MentorRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const loadMentors = () => {
    setLoading(true);
    setError(null);
    setRefreshTick((n) => n + 1);
  };

  useEffect(() => {
    let active = true;
    adminApi
      .getMentors()
      .then((res) => {
        if (!active) return;
        setError(null);
        setMentors(res.mentors);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load mentors");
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
        eyebrow="Faculty & Advisors"
        title="Mentor Directory"
        description="Active faculty advisors supporting student academic progression and early intervention."
        action={
          <Button
            variant="secondary"
            size="sm"
            disabled
            title="Adding new mentors is disabled in demo mode"
          >
            <UserPlus className="w-4 h-4" />
            Add Mentor (Coming Soon)
          </Button>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Skeleton className="h-56" />
          <Skeleton className="h-56" />
        </div>
      ) : error ? (
        <Card className="p-6 border-[#EAC2CE] bg-[#FAEDF0]/70">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm text-[#481629]">{error}</p>
            <Button size="sm" onClick={() => void loadMentors()}>
              Retry
            </Button>
          </div>
        </Card>
      ) : mentors.length === 0 ? (
        <Card className="p-8 text-center text-sm text-[#786A70]">
          No faculty mentors configured in the database.
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {mentors.map((mentor) => {
            const utilization = Math.round((mentor.assignedStudents / mentor.capacity) * 100);
            return (
              <Card key={mentor.id} variant="interactive" className="p-6 space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-bold font-display text-[#481629]">
                        {mentor.name}
                      </h2>
                      <Badge variant="ai">
                        <Star className="w-3 h-3" /> {mentor.rating.toFixed(1)}
                      </Badge>
                    </div>
                    <p className="text-sm text-[#30252A] mt-0.5">{mentor.role}</p>
                    <p className="text-xs text-[#786A70] mt-0.5">
                      {mentor.employeeCode} &bull; Login ID:{" "}
                      <code className="text-[#641E35] font-semibold">{mentor.loginId}</code>
                    </p>
                  </div>
                  <Badge variant="success">{mentor.status}</Badge>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-[12px] bg-[#FBF8F7] border border-[#EADFE2] flex items-center gap-2.5">
                    <Building2 className="w-4 h-4 text-[#641E35] shrink-0" />
                    <span className="text-[#30252A]">{mentor.department}</span>
                  </div>
                  <div className="p-3 rounded-[12px] bg-[#FBF8F7] border border-[#EADFE2] flex items-center gap-2.5">
                    <Clock className="w-4 h-4 text-[#168F91] shrink-0" />
                    <span className="text-[#30252A]">{mentor.availability}</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-[#786A70]">Mentee Allocation</span>
                    <span className="font-bold text-[#481629] tabular-nums">
                      {mentor.assignedStudents} / {mentor.capacity} students ({utilization}%)
                    </span>
                  </div>
                  <ProgressBar value={utilization} tone="turquoise" />
                </div>

                <div className="flex flex-wrap gap-2">
                  {mentor.expertise.map((skill) => (
                    <Badge key={skill} variant="secondary">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </PageEntrance>
  );
}
