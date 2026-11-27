"use client";

import React, { useEffect, useMemo, useState } from "react";
import { BookOpen, GraduationCap } from "lucide-react";
import { adminApi } from "@/lib/portal-api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageEntrance } from "@/components/ui/MotionPrimitives";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Skeleton } from "@/components/ui/Skeleton";

type AcademicData = Awaited<ReturnType<typeof adminApi.getAcademic>>;

export default function AdminAcademicPage() {
  const [data, setData] = useState<AcademicData | null>(null);
  const [selectedSem, setSelectedSem] = useState<number | "ALL">("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const loadAcademic = () => {
    setLoading(true);
    setError(null);
    setRefreshTick((n) => n + 1);
  };

  useEffect(() => {
    let active = true;
    adminApi
      .getAcademic()
      .then((res) => {
        if (!active) return;
        setError(null);
        setData(res);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load curriculum structure");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshTick]);

  const filteredSubjects = useMemo(() => {
    if (!data) return [];
    if (selectedSem === "ALL") return data.subjects;
    return data.subjects.filter((s) => s.semester_number === selectedSem);
  }, [data, selectedSem]);

  return (
    <PageEntrance className="space-y-6 pb-8">
      <PageHeader
        eyebrow="Curriculum & Evaluation"
        title="Academic Structure"
        description="Six-semester B.Tech CSE curriculum mapped to institutional cohort grades and subject pass metrics."
      />

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-80" />
        </div>
      ) : error || !data ? (
        <Card className="p-6 border-[#EAC2CE] bg-[#FAEDF0]/70">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm text-[#481629]">{error ?? "Unable to load curriculum"}</p>
            <Button size="sm" onClick={() => void loadAcademic()}>
              Retry
            </Button>
          </div>
        </Card>
      ) : (
        <>
          <Card variant="blush" className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-[14px] bg-[#641E35] text-white flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold font-display text-[#481629]">
                  {data.program.course} &bull; {data.program.branch}
                </h2>
                <p className="text-xs text-[#786A70]">
                  {data.program.totalSemesters} Semesters &bull; {data.program.totalSubjects} Core
                  Subjects Tracked
                </p>
              </div>
            </div>
            <Badge variant="ai">30-Subject Standard</Badge>
          </Card>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedSem("ALL")}
              className={`px-3.5 py-1.5 rounded-[12px] text-xs font-semibold border transition-colors cursor-pointer ${
                selectedSem === "ALL"
                  ? "bg-[#641E35] text-white border-[#641E35]"
                  : "bg-white/85 text-[#30252A] border-[#EADFE2] hover:bg-[#FAEDF0]"
              }`}
            >
              All Semesters ({data.subjects.length})
            </button>
            {data.semesters.map((sem) => (
              <button
                key={sem.id}
                type="button"
                onClick={() => setSelectedSem(sem.semester_number)}
                className={`px-3.5 py-1.5 rounded-[12px] text-xs font-semibold border transition-colors cursor-pointer ${
                  selectedSem === sem.semester_number
                    ? "bg-[#641E35] text-white border-[#641E35]"
                    : "bg-white/85 text-[#30252A] border-[#EADFE2] hover:bg-[#FAEDF0]"
                }`}
              >
                Sem {sem.semester_number} {sem.is_current ? "(Current)" : ""}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 md:hidden">
            {filteredSubjects.map((sub) => (
              <Card key={sub.id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#641E35] flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" /> {sub.code} &bull; Sem {sub.semester_number}
                    </p>
                    <p className="font-semibold text-sm text-[#30252A] mt-0.5">{sub.name}</p>
                  </div>
                  <Badge variant={sub.passRate >= 90 ? "success" : "warning"}>
                    {sub.passRate}% Pass
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-xs text-[#786A70]">
                  <span>{sub.credits} Credits</span>
                  <span className="font-semibold text-[#481629]">Cohort Avg: {sub.avgMarks}%</span>
                </div>
                <ProgressBar
                  value={sub.avgMarks}
                  size="sm"
                  tone={sub.avgMarks >= 75 ? "turquoise" : "maroon"}
                />
              </Card>
            ))}
          </div>

          <Card className="hidden md:block">
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#EADFE2] bg-[#FAEDF0]/50 text-[11px] font-bold uppercase tracking-wider text-[#641E35]">
                    <th className="py-3.5 px-5">Code</th>
                    <th className="py-3.5 px-4">Subject Name</th>
                    <th className="py-3.5 px-4">Semester</th>
                    <th className="py-3.5 px-4">Credits</th>
                    <th className="py-3.5 px-4">Cohort Avg</th>
                    <th className="py-3.5 px-5">Pass Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EADFE2]/70 text-sm">
                  {filteredSubjects.map((sub) => (
                    <tr key={sub.id} className="hover:bg-[#FAEDF0]/35 transition-colors">
                      <td className="py-3.5 px-5 font-semibold text-[#641E35]">
                        <span className="inline-flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5" />
                          {sub.code}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-[#30252A]">{sub.name}</td>
                      <td className="py-3.5 px-4 text-xs text-[#786A70]">
                        Semester {sub.semester_number}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold text-[#30252A]">
                        {sub.credits} Credits
                      </td>
                      <td className="py-3.5 px-4 min-w-[140px]">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-semibold text-[#481629] tabular-nums">
                            {sub.avgMarks}%
                          </span>
                        </div>
                        <ProgressBar
                          value={sub.avgMarks}
                          size="sm"
                          tone={sub.avgMarks >= 75 ? "turquoise" : "maroon"}
                        />
                      </td>
                      <td className="py-3.5 px-5">
                        <Badge variant={sub.passRate >= 90 ? "success" : "warning"}>
                          {sub.passRate}% Pass
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </>
      )}
    </PageEntrance>
  );
}
