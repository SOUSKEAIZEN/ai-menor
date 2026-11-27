"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Search, UserPlus, Users } from "lucide-react";
import { adminApi } from "@/lib/portal-api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageEntrance } from "@/components/ui/MotionPrimitives";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Skeleton } from "@/components/ui/Skeleton";

type StudentListData = Awaited<ReturnType<typeof adminApi.getStudents>>;

export default function AdminStudentsPage() {
  const [data, setData] = useState<StudentListData | null>(null);
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState<string>("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const loadStudents = () => {
    setLoading(true);
    setError(null);
    setRefreshTick((n) => n + 1);
  };

  useEffect(() => {
    let active = true;
    adminApi
      .getStudents()
      .then((res) => {
        if (!active) return;
        setError(null);
        setData(res);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load students");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshTick]);

  const filtered = useMemo(() => {
    const list = data?.students ?? [];
    return list.filter((s) => {
      const matchesRisk = riskFilter === "All" || s.riskLevel === riskFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        q.length === 0 ||
        s.name.toLowerCase().includes(q) ||
        s.loginId.toLowerCase().includes(q) ||
        s.studentCode.toLowerCase().includes(q);
      return matchesRisk && matchesSearch;
    });
  }, [data, riskFilter, search]);

  return (
    <PageEntrance className="space-y-6 pb-8">
      <PageHeader
        eyebrow="Cohort Registry"
        title="Student Directory"
        description="Monitor academic standing, CGPA, attendance, and mentor assignment across enrolled B.Tech CSE students."
        action={
          <Button
            variant="secondary"
            size="sm"
            disabled
            title="New student creation is disabled in demo mode"
          >
            <UserPlus className="w-4 h-4" />
            Add Student (Coming Soon)
          </Button>
        }
      />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative w-full md:max-w-sm">
          <Search className="w-4 h-4 text-[#786A70] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, login ID, or code..."
            className="pl-10"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {["All", "On Track", "Needs Attention", "At Risk"].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setRiskFilter(tab)}
              className={`px-3.5 py-1.5 rounded-[12px] text-xs font-semibold border transition-colors cursor-pointer ${
                riskFilter === tab
                  ? "bg-[#641E35] text-white border-[#641E35]"
                  : "bg-white/85 text-[#30252A] border-[#EADFE2] hover:bg-[#FAEDF0]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-14" />
          <Skeleton className="h-72" />
        </div>
      ) : error ? (
        <Card className="p-6 border-[#EAC2CE] bg-[#FAEDF0]/70">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm text-[#481629]">{error}</p>
            <Button size="sm" onClick={() => void loadStudents()}>
              Retry
            </Button>
          </div>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {filtered.length === 0 ? (
              <Card className="p-6 text-center text-sm text-[#786A70]">
                No students match the current filter.
              </Card>
            ) : (
              filtered.map((stu) => (
                <Card key={stu.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#30252A] truncate">{stu.name}</p>
                      <p className="text-xs text-[#786A70] truncate">
                        {stu.studentCode} &bull; {stu.loginId}
                      </p>
                    </div>
                    <Badge
                      variant={
                        stu.riskLevel === "On Track"
                          ? "success"
                          : stu.riskLevel === "Needs Attention"
                          ? "warning"
                          : "danger"
                      }
                    >
                      {stu.riskLevel}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs bg-[#FBF8F7] p-3 rounded-[12px] border border-[#EADFE2]">
                    <div>
                      <span className="text-[#786A70] block">CGPA</span>
                      <span className="font-bold text-[#481629] tabular-nums">{stu.cgpa.toFixed(2)}</span>
                    </div>
                    <div>
                      <span className="text-[#786A70] block">Attendance</span>
                      <span className="font-bold text-[#168F91] tabular-nums">{stu.attendance}%</span>
                    </div>
                  </div>
                  <ProgressBar
                    value={stu.attendance}
                    size="sm"
                    tone={stu.attendance >= 85 ? "turquoise" : "maroon"}
                  />
                  <div className="flex items-center justify-between text-xs text-[#786A70]">
                    <span className="truncate">Mentor: {stu.mentorName}</span>
                    <span>Sem {stu.currentSemester}</span>
                  </div>
                </Card>
              ))
            )}
          </div>

          <Card className="hidden md:block">
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#EADFE2] bg-[#FAEDF0]/50 text-[11px] font-bold uppercase tracking-wider text-[#641E35]">
                    <th className="py-3.5 px-5">Student</th>
                    <th className="py-3.5 px-4">Program</th>
                    <th className="py-3.5 px-4">CGPA</th>
                    <th className="py-3.5 px-4">Attendance</th>
                    <th className="py-3.5 px-4">Mentor</th>
                    <th className="py-3.5 px-4">Standing</th>
                    <th className="py-3.5 px-5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EADFE2]/70 text-sm">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-[#786A70]">
                        <div className="flex flex-col items-center gap-2">
                          <Users className="w-5 h-5 text-[#641E35]" />
                          <span>No students match the current filter.</span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filtered.map((stu) => (
                      <tr key={stu.id} className="hover:bg-[#FAEDF0]/35 transition-colors">
                        <td className="py-3.5 px-5">
                          <p className="font-semibold text-[#30252A]">{stu.name}</p>
                          <p className="text-xs text-[#786A70]">
                            {stu.studentCode} &bull; {stu.loginId}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#30252A]">
                          {stu.program}
                          <span className="block text-[#786A70]">Semester {stu.currentSemester}</span>
                        </td>
                        <td className="py-3.5 px-4 font-bold font-display text-[#481629] tabular-nums">
                          {stu.cgpa.toFixed(2)}
                        </td>
                        <td className="py-3.5 px-4 min-w-[140px]">
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="font-semibold text-[#30252A] tabular-nums">
                              {stu.attendance}%
                            </span>
                          </div>
                          <ProgressBar
                            value={stu.attendance}
                            size="sm"
                            tone={stu.attendance >= 85 ? "turquoise" : "maroon"}
                          />
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#30252A]">{stu.mentorName}</td>
                        <td className="py-3.5 px-4">
                          <Badge
                            variant={
                              stu.riskLevel === "On Track"
                                ? "success"
                                : stu.riskLevel === "Needs Attention"
                                ? "warning"
                                : "danger"
                            }
                          >
                            {stu.riskLevel}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-5">
                          <Badge variant="outline">{stu.status}</Badge>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </>
      )}
    </PageEntrance>
  );
}
