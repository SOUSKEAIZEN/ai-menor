"use client";

import React, { useEffect, useState } from "react";
import { BookOpen, FileText, Megaphone } from "lucide-react";
import { adminApi } from "@/lib/portal-api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageEntrance } from "@/components/ui/MotionPrimitives";
import { Skeleton } from "@/components/ui/Skeleton";

type AnnouncementRow = Awaited<ReturnType<typeof adminApi.getAnnouncements>>["announcements"][number];
type AcademicData = Awaited<ReturnType<typeof adminApi.getAcademic>>;

export default function AdminDocumentsPage() {
  const [announcements, setAnnouncements] = useState<AnnouncementRow[]>([]);
  const [academic, setAcademic] = useState<AcademicData | null>(null);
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
    Promise.all([adminApi.getAnnouncements(), adminApi.getAcademic()])
      .then(([annRes, acadRes]) => {
        if (!active) return;
        setError(null);
        setAnnouncements(annRes.announcements);
        setAcademic(acadRes);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load institutional records");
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
        eyebrow="Publications & Syllabi"
        title="Announcements & Curriculum Docs"
        description="Published university notices and official 6-semester syllabus registers tracked in PostgreSQL."
      />

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-44" />
          <Skeleton className="h-64" />
        </div>
      ) : error ? (
        <Card className="p-6 border-[#EAC2CE] bg-[#FAEDF0]/70">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm text-[#481629]">{error}</p>
            <Button size="sm" onClick={() => void loadData()}>
              Retry
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-[#641E35]" />
                <CardTitle>Published Notices</CardTitle>
              </div>
              <Badge variant="secondary">{announcements.length} Notices</Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              {announcements.length === 0 ? (
                <p className="text-sm text-[#786A70]">No announcements found.</p>
              ) : (
                announcements.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-[14px] border border-[#EADFE2] bg-[#FBF8F7] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#481629]">{item.title}</p>
                      <Badge variant={item.priority === "High" ? "danger" : "ai"}>
                        {item.priority}
                      </Badge>
                    </div>
                    <p className="text-xs text-[#786A70] leading-relaxed">{item.content}</p>
                    <p className="text-[11px] text-[#786A70]">
                      Audience: {item.audience} &bull;{" "}
                      {new Date(item.published_at).toLocaleDateString()}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#168F91]" />
                <CardTitle>Semester Curriculum Index</CardTitle>
              </div>
              <Badge variant="outline">
                {academic?.program.totalSubjects ?? 0} Subjects
              </Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              {(academic?.semesters ?? []).map((sem) => {
                const count =
                  academic?.subjects.filter((s) => s.semester_number === sem.semester_number)
                    .length ?? 0;
                return (
                  <div
                    key={sem.id}
                    className="p-3.5 rounded-[14px] border border-[#EADFE2] bg-white/85 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-[10px] bg-[#FAEDF0] text-[#641E35] flex items-center justify-center">
                        <BookOpen className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#30252A]">{sem.name}</p>
                        <p className="text-xs text-[#786A70]">
                          {sem.academic_term} &bull; {count} Core Courses
                        </p>
                      </div>
                    </div>
                    <Badge variant={sem.is_current ? "ai" : "secondary"}>
                      {sem.is_current ? "Active Term" : "Completed"}
                    </Badge>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      )}
    </PageEntrance>
  );
}
