"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  MessageSquare,
  Plus,
  Sparkles,
} from "lucide-react";
import { mentorApi } from "@/lib/portal-api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Skeleton } from "@/components/ui/Skeleton";
import { Tabs } from "@/components/ui/Tabs";
import { PageEntrance } from "@/components/ui/MotionPrimitives";

type DetailData = Awaited<ReturnType<typeof mentorApi.getStudentDetail>>;

export default function StudentDetail({ params }: { params: Promise<{ id: string }> }) {
  const unwrapped = use(params);
  const router = useRouter();
  const [detail, setDetail] = useState<DetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reviewOpen, setReviewOpen] = useState(false);
  const [savingReview, setSavingReview] = useState(false);

  const [remarks, setRemarks] = useState("");
  const [actions, setActions] = useState("");
  const [riskLevel, setRiskLevel] = useState<"Excelling" | "On Track" | "Needs Attention" | "At Risk">("On Track");
  const [strengthInput, setStrengthInput] = useState("");
  const [areaTitle, setAreaTitle] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);

  const loadDetail = () => {
    setLoading(true);
    setError("");
    setRefreshTick((n) => n + 1);
  };

  useEffect(() => {
    let active = true;
    mentorApi
      .getStudentDetail(unwrapped.id)
      .then((data) => {
        if (!active) return;
        setError("");
        setDetail(data);
        const latestRisk = data.feedback.reviews[0]?.riskLevel;
        if (
          latestRisk === "Excelling" ||
          latestRisk === "On Track" ||
          latestRisk === "Needs Attention" ||
          latestRisk === "At Risk"
        ) {
          setRiskLevel(latestRisk);
        }
      })
      .catch((err) => {
        if (active) {
          // Auto-redirect on 403/404 — student doesn't belong to this mentor
          const status = (err as { status?: number })?.status;
          if (status === 403 || status === 404) {
            router.replace("/mentor/students");
          } else {
            setError(err instanceof Error ? err.message : "Unable to load student profile");
          }
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [unwrapped.id, refreshTick, router]);

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!remarks.trim() || !actions.trim()) return;
    setSavingReview(true);
    try {
      await mentorApi.addReview(unwrapped.id, {
        overallRemarks: remarks.trim(),
        recommendedActions: actions.trim(),
        riskLevel,
        reviewStatus:
          riskLevel === "At Risk" || riskLevel === "Needs Attention"
            ? "Follow-Up Required"
            : "Published",
        strengths: strengthInput.trim() ? [strengthInput.trim()] : [],
        improvementAreas: areaTitle.trim()
          ? [
              {
                areaTitle: areaTitle.trim(),
                priority: riskLevel === "At Risk" ? "High" : "Medium",
              },
            ]
          : [],
      });
      setRemarks("");
      setActions("");
      setStrengthInput("");
      setAreaTitle("");
      setReviewOpen(false);
      await loadDetail();
    } finally {
      setSavingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 max-w-5xl mx-auto">
        <Skeleton className="h-32 w-full rounded-[20px]" />
        <Skeleton className="h-64 w-full rounded-[20px]" />
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="max-w-4xl mx-auto py-12 text-center space-y-4">
        <h1 className="text-xl font-bold font-display text-[#481629]">
          {error || "Student profile not found"}
        </h1>
        <Link href="/mentor/students" className="text-sm font-semibold text-[#641E35] hover:underline">
          &larr; Back to My Students
        </Link>
      </div>
    );
  }

  const { student, academic, subjects, attendance, feedback } = detail;
  const latestReview = feedback.reviews[0];
  const currentRisk = latestReview?.riskLevel ?? "On Track";

  return (
    <PageEntrance className="space-y-6 max-w-5xl mx-auto pb-8">
      <Link
        href="/mentor/students"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#786A70] hover:text-[#641E35]"
      >
        <ArrowLeft className="w-4 h-4" /> Back to My Students
      </Link>

      <Card variant="blush" className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-[18px] bg-gradient-to-br from-[#641E35] to-[#481629] text-white flex items-center justify-center font-bold text-xl shrink-0">
            {student.full_name.charAt(0)}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-[#481629]">
                {student.full_name}
              </h1>
              <Badge variant="outline">{student.login_id}</Badge>
              <Badge
                variant={
                  currentRisk === "At Risk"
                    ? "danger"
                    : currentRisk === "Needs Attention"
                    ? "warning"
                    : "success"
                }
              >
                {currentRisk}
              </Badge>
            </div>
            <p className="text-sm text-[#30252A]/80">
              {student.course} {student.branch} • Sem {student.current_semester} • CGPA{" "}
              {student.overall_cgpa.toFixed(2)} • {Math.round(student.overall_attendance)}% Attendance
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Button variant="secondary" onClick={() => setReviewOpen(true)}>
            <Plus className="w-4 h-4" /> Add Review
          </Button>
          <Button asChild variant="outline">
            <Link href="/mentor/messages">
              <MessageSquare className="w-4 h-4" /> Message
            </Link>
          </Button>
          <Button asChild>
            <Link href="/mentor/meetings">
              <Calendar className="w-4 h-4" /> Schedule 1:1
            </Link>
          </Button>
        </div>
      </Card>

      <Tabs
        tabs={[
          {
            id: "overview",
            label: "Overview & Feedback",
            content: (
              <div className="space-y-4">
                <Card className="p-6 space-y-4">
                  <h2 className="text-lg font-bold font-display text-[#30252A]">
                    Latest Mentor Remarks
                  </h2>
                  <p className="text-sm text-[#30252A] leading-relaxed">
                    {latestReview?.overallRemarks || "No mentor remarks recorded yet."}
                  </p>
                  {latestReview && (
                    <div className="p-4 rounded-[14px] bg-[#DDF3F0]/60 border border-[#35B6B0]/35 text-sm">
                      <span className="font-bold text-[#168F91] block text-xs uppercase mb-1">
                        Recommended Actions
                      </span>
                      {latestReview.recommendedActions}
                    </div>
                  )}
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="p-5 space-y-2.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#168F91]">
                      Strengths
                    </h3>
                    {feedback.highlights
                      .filter((h) => h.category === "Strength")
                      .map((s) => (
                        <p key={s.id} className="text-xs text-[#30252A] flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#168F91] shrink-0 mt-0.5" />
                          <span>{s.text}</span>
                        </p>
                      ))}
                  </Card>

                  <Card variant="blush" className="p-5 space-y-2.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#641E35]">
                      Improvement Areas
                    </h3>
                    {feedback.improvementAreas.map((area) => (
                      <div key={area.id} className="text-xs text-[#30252A] flex items-start gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-[#641E35] shrink-0 mt-0.5" />
                        <div>
                          <span className="font-semibold">{area.title}</span>
                          {area.details && <p className="text-[#786A70] mt-0.5">{area.details}</p>}
                        </div>
                      </div>
                    ))}
                  </Card>
                </div>
              </div>
            ),
          },
          {
            id: "academic",
            label: "6-Semester Results",
            content: (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  {academic.semesters.map((sem) => (
                    <Card key={sem.semesterId} className="p-4 text-center">
                      <p className="text-xs font-semibold text-[#786A70]">{sem.name}</p>
                      <p className="text-xl font-extrabold font-display text-[#168F91] mt-1">
                        {sem.sgpa.toFixed(2)}
                      </p>
                      <p className="text-[11px] text-[#786A70]">Avg {sem.averageMarks}%</p>
                    </Card>
                  ))}
                </div>

                <Card className="p-6 space-y-3">
                  <h2 className="text-lg font-bold font-display text-[#30252A]">
                    Current Semester Courses
                  </h2>
                  {subjects
                    .filter((s) => s.isCurrentSemester)
                    .map((sub) => (
                      <ProgressBar
                        key={sub.id}
                        label={`${sub.name} (${sub.code}) — Marks: ${sub.totalMarks}/100 (${sub.gradeLetter})`}
                        value={sub.progress}
                        tone={sub.status === "Needs Attention" ? "maroon" : "turquoise"}
                        showLabel
                      />
                    ))}
                </Card>
              </div>
            ),
          },
          {
            id: "attendance",
            label: "Attendance",
            content: (
              <Card className="p-6 space-y-4">
                <h2 className="text-lg font-bold font-display text-[#30252A]">
                  Semester 6 Attendance Breakdown
                </h2>
                <div className="space-y-3">
                  {attendance
                    .filter((a) => a.semesterNumber === student.current_semester)
                    .map((row) => (
                      <ProgressBar
                        key={row.id}
                        label={`${row.subjectName} (${row.classesAttended}/${row.classesTotal} classes)`}
                        value={Math.round(row.attendancePercent)}
                        tone={row.attendancePercent < 75 ? "maroon" : "turquoise"}
                        showLabel
                      />
                    ))}
                </div>
              </Card>
            ),
          },
          {
            id: "insights",
            label: "AI Summary",
            content: (
              <Card variant="ai" className="p-6 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#168F91]">
                  <Sparkles className="w-4 h-4" /> Academic Snapshot
                </div>
                <p className="text-sm text-[#30252A] leading-relaxed">
                  {student.full_name} holds a cumulative CGPA of{" "}
                  <span className="font-bold">{student.overall_cgpa.toFixed(2)}</span> across 6 semesters and{" "}
                  <span className="font-bold">{Math.round(student.overall_attendance)}%</span> attendance in Semester{" "}
                  {student.current_semester}.
                </p>
                <p className="text-xs text-[#786A70]">
                  Current risk classification: <span className="font-semibold text-[#641E35]">{currentRisk}</span>.
                </p>
              </Card>
            ),
          },
        ]}
      />

      <Modal
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        title={`Add Mentor Review — ${student.full_name}`}
        description="Save new performance remarks, strengths, and improvement areas to PostgreSQL."
      >
        <form onSubmit={handleSaveReview} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#30252A] mb-1.5">Risk Classification</label>
            <select
              value={riskLevel}
              onChange={(e) => setRiskLevel(e.target.value as typeof riskLevel)}
              className="w-full h-11 rounded-[13px] border border-[#EADFE2] bg-white px-3 text-sm text-[#30252A]"
            >
              <option value="Excelling">Excelling</option>
              <option value="On Track">On Track</option>
              <option value="Needs Attention">Needs Attention</option>
              <option value="At Risk">At Risk</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#30252A] mb-1.5">Overall Mentor Remarks</label>
            <Textarea
              required
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Summarize current academic standing and engagement..."
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#30252A] mb-1.5">Recommended Actions</label>
            <Input
              required
              value={actions}
              onChange={(e) => setActions(e.target.value)}
              placeholder="e.g., Weekly DSA problem practice & office hours check-in"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#30252A] mb-1.5">Key Strength (Optional)</label>
              <Input
                value={strengthInput}
                onChange={(e) => setStrengthInput(e.target.value)}
                placeholder="e.g., Consistent lab completion"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#30252A] mb-1.5">Improvement Area (Optional)</label>
              <Input
                value={areaTitle}
                onChange={(e) => setAreaTitle(e.target.value)}
                placeholder="e.g., Needs more coding practice"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button type="button" variant="outline" onClick={() => setReviewOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={savingReview}>
              {savingReview ? "Saving..." : "Publish Review"}
            </Button>
          </div>
        </form>
      </Modal>
    </PageEntrance>
  );
}
