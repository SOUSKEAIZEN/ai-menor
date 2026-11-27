"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, Search, TrendingDown, TrendingUp } from "lucide-react";
import { mentorApi } from "@/lib/portal-api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageEntrance } from "@/components/ui/MotionPrimitives";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

type StudentRow = Awaited<ReturnType<typeof mentorApi.getStudents>>["students"][number];

export default function StudentsPage() {
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "All" | "At Risk" | "Needs Attention" | "On Track" | "Excelling"
  >("All");

  useEffect(() => {
    let active = true;
    mentorApi
      .getStudents({ search: query, status: statusFilter, limit: 50 })
      .then((res) => {
        if (active) {
          setError("");
          setStudents(res.students);
        }
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load students");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query, statusFilter]);

  const getStatusVariant = (status: string) => {
    if (status === "At Risk") return "danger" as const;
    if (status === "Needs Attention") return "warning" as const;
    return "success" as const;
  };

  return (
    <PageEntrance className="space-y-6 pb-8">
      <PageHeader
        eyebrow="Assigned Cohort (10 Students)"
        title="My Students"
        description="Monitor academic progress, attendance trends, and performance reviews across your assigned cohort."
        action={
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
            <div className="relative sm:w-56">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#786A70]" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search students..."
                className="pl-10"
              />
            </div>
            <Button
              type="button"
              variant="outline"
              disabled
              title="Student creation is disabled in demo mode"
            >
              <Plus className="w-4 h-4" /> Add Student (Coming Soon)
            </Button>
          </div>
        }
      />

      <div className="flex flex-wrap gap-2">
        {(["All", "At Risk", "Needs Attention", "On Track", "Excelling"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={cn(
              "px-3.5 py-1.5 rounded-[11px] text-xs font-semibold transition-all cursor-pointer",
              statusFilter === tab
                ? "bg-[#641E35] text-white"
                : "bg-white border border-[#EADFE2] text-[#786A70] hover:text-[#641E35]"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {error && (
        <div className="p-4 rounded-[14px] bg-[#FAEDF0] border border-[#EAC2CE] text-[#641E35] text-sm font-medium">
          {error}
        </div>
      )}

      {loading ? (
        <Skeleton className="h-72 w-full rounded-[20px]" />
      ) : students.length === 0 ? (
        <EmptyState
          title="No matching students"
          description="Clear your search query or select a different status filter."
        />
      ) : (
        <>
          <Card className="hidden md:block overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#EADFE2] bg-[#FAEDF0]/60 text-[#786A70] text-xs uppercase tracking-wider">
                    <th className="py-3.5 px-5 font-semibold">Student</th>
                    <th className="py-3.5 px-5 font-semibold">CGPA</th>
                    <th className="py-3.5 px-5 font-semibold">Attendance</th>
                    <th className="py-3.5 px-5 font-semibold">Trend</th>
                    <th className="py-3.5 px-5 font-semibold">Status</th>
                    <th className="py-3.5 px-5 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EADFE2]">
                  {students.map((row) => (
                    <tr key={row.id} className="hover:bg-[#FAEDF0]/30 transition-colors">
                      <td className="py-4 px-5">
                        <Link
                          href={`/mentor/students/${row.id}`}
                          className="font-bold text-[#30252A] hover:text-[#641E35] transition-colors"
                        >
                          {row.name} ({row.loginId})
                        </Link>
                        <p className="text-xs text-[#786A70] mt-0.5 max-w-xs truncate">{row.aiBrief}</p>
                      </td>
                      <td className="py-4 px-5 font-semibold text-[#30252A] tabular-nums">{row.gpa}</td>
                      <td className="py-4 px-5 font-semibold tabular-nums text-[#30252A]">
                        {row.attendance}%
                      </td>
                      <td className="py-4 px-5">
                        {row.trend === "up" ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#168F91]">
                            <TrendingUp className="w-3.5 h-3.5" /> Rising
                          </span>
                        ) : row.trend === "down" ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#641E35]">
                            <TrendingDown className="w-3.5 h-3.5" /> Dipping
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#786A70]">
                            <Minus className="w-3.5 h-3.5" /> Stable
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-5">
                        <Badge variant={getStatusVariant(row.status)}>{row.status}</Badge>
                      </td>
                      <td className="py-4 px-5 text-right">
                        <Button asChild variant="secondary" size="sm">
                          <Link href={`/mentor/students/${row.id}`}>
                            View Profile <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="grid grid-cols-1 gap-3.5 md:hidden">
            {students.map((row) => (
              <Card key={row.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link href={`/mentor/students/${row.id}`} className="font-bold text-base text-[#481629]">
                      {row.name} ({row.loginId})
                    </Link>
                    <p className="text-xs text-[#786A70]">
                      CGPA {row.gpa} • {row.attendance}% Attendance
                    </p>
                  </div>
                  <Badge variant={getStatusVariant(row.status)}>{row.status}</Badge>
                </div>
                <p className="text-xs text-[#30252A] bg-[#FBF8F7] p-3 rounded-[12px] border border-[#EADFE2]">
                  {row.aiBrief}
                </p>
                <Button asChild variant="secondary" size="sm" className="w-full">
                  <Link href={`/mentor/students/${row.id}`}>
                    Open Student Profile <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </Button>
              </Card>
            ))}
          </div>
        </>
      )}
    </PageEntrance>
  );
}
