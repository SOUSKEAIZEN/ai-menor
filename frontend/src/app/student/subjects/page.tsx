"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Plus, Search } from "lucide-react";
import { studentApi, type StudentSubjectDto } from "@/lib/portal-api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageEntrance } from "@/components/ui/MotionPrimitives";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

export default function Subjects() {
  const [subjects, setSubjects] = useState<StudentSubjectDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [semester, setSemester] = useState<number>(6);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | "Strong" | "Average" | "Needs Attention">("All");

  useEffect(() => {
    let active = true;
    studentApi
      .getSubjects(semester)
      .then((res) => {
        if (active) setSubjects(res.subjects);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [semester]);

  const filtered = subjects.filter((sub) => {
    const matchesQuery =
      sub.name.toLowerCase().includes(query.toLowerCase()) ||
      sub.code.toLowerCase().includes(query.toLowerCase());
    if (!matchesQuery) return false;
    if (statusFilter === "All") return true;
    return sub.status === statusFilter;
  });

  return (
    <PageEntrance className="space-y-6 pb-8">
      <PageHeader
        eyebrow="Six-Semester Coursework"
        title="My Subjects"
        description="Explore courses across Semesters 1–6 with real marks, grades, and attendance."
        action={
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#786A70]" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search subjects..."
              className="pl-10"
            />
          </div>
        }
      />

      {/* Semester Selector + Status Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {[1, 2, 3, 4, 5, 6].map((sem) => (
            <button
              key={sem}
              type="button"
              onClick={() => {
                setLoading(true);
                setSemester(sem);
              }}
              className={cn(
                "px-3.5 py-1.5 rounded-[11px] text-xs font-semibold transition-all cursor-pointer",
                semester === sem
                  ? "bg-[#168F91] text-white"
                  : "bg-white border border-[#EADFE2] text-[#786A70] hover:text-[#168F91]"
              )}
            >
              Sem {sem}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["All", "Strong", "Average", "Needs Attention"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={cn(
                "px-3 py-1.5 rounded-[11px] text-xs font-semibold transition-all cursor-pointer",
                statusFilter === tab
                  ? "bg-[#641E35] text-white"
                  : "bg-white border border-[#EADFE2] text-[#786A70] hover:text-[#641E35]"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <Skeleton className="h-56" />
          <Skeleton className="h-56" />
          <Skeleton className="h-56" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="w-5 h-5" />}
          title="No subjects found"
          description="Try another course name or status filter."
          action={
            <Button variant="secondary" size="sm" onClick={() => { setQuery(""); setStatusFilter("All"); }}>
              <Plus className="w-3.5 h-3.5 rotate-45" /> Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((sub) => (
            <Link
              key={sub.id}
              href={`/student/subjects/${sub.code.toLowerCase()}`}
              className="block group"
            >
              <Card variant="interactive" className="p-6 h-full flex flex-col justify-between gap-5 relative overflow-hidden">
                <div
                  className={cn(
                    "absolute top-0 left-0 right-0 h-1",
                    sub.status === "Strong"
                      ? "bg-[#35B6B0]"
                      : sub.status === "Average"
                      ? "bg-[#7B2945]"
                      : "bg-[#641E35]"
                  )}
                />
                <div>
                  <div className="flex items-start justify-between gap-2 mb-4 pt-1">
                    <div className="w-11 h-11 rounded-[12px] bg-[#FAEDF0] border border-[#EAC2CE] text-[#641E35] flex items-center justify-center">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Badge variant="outline">{sub.code}</Badge>
                      <Badge
                        variant={
                          sub.status === "Strong"
                            ? "success"
                            : sub.status === "Average"
                            ? "secondary"
                            : "warning"
                        }
                      >
                        {sub.status}
                      </Badge>
                    </div>
                  </div>
                  <h3 className="text-lg font-bold font-display text-[#30252A] group-hover:text-[#641E35] transition-colors">
                    {sub.name}
                  </h3>
                  <p className="text-xs text-[#786A70] mt-1">
                    {sub.credits} Credits • Marks: {sub.totalMarks}/100 • Grade {sub.gradeLetter}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-[#EADFE2]">
                  <ProgressBar
                    label="Course Progress"
                    value={sub.progress}
                    tone={sub.status === "Needs Attention" ? "maroon" : "turquoise"}
                    showLabel
                  />
                  <ProgressBar
                    label="Attendance"
                    value={sub.attendance}
                    tone="turquoise"
                    showLabel
                  />
                  <p className="text-xs font-semibold text-[#641E35] flex items-center gap-1 pt-1">
                    View Details <ArrowRight className="w-3.5 h-3.5" />
                  </p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </PageEntrance>
  );
}
