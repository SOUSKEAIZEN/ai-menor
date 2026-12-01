"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, BookOpen, CheckSquare, Target } from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import { useDemoStore } from "@/store/demo-state";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { PageEntrance } from "@/components/ui/MotionPrimitives";

export default function SubjectDetail() {
  const params = useParams();
  const router = useRouter();
  const { subjects, tasks, resources } = useDemoStore(
    useShallow((s) => ({
      subjects: s.subjects,
      tasks: s.tasks,
      resources: s.resources,
    }))
  );

  const id = params?.id as string;
  const subject = subjects.find((s) => s.id === id);

  // Auto-redirect — never show a "not found" page that reveals the URL structure
  useEffect(() => {
    if (subjects.length > 0 && !subject) {
      router.replace("/student/subjects");
    }
  }, [subject, subjects.length, router]);

  if (!subject) {
    // Blank screen while redirecting
    return null;
  }

  const subjectTasks = tasks.filter((t) => t.subjectId === subject.id);
  const subjectResources = resources.filter((r) => r.subjectId === subject.id);

  return (
    <PageEntrance className="space-y-6 max-w-5xl mx-auto pb-8">
      <button
        type="button"
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#786A70] hover:text-[#641E35] transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Subjects
      </button>

      <Card variant="blush" className="p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">{subject.code}</Badge>
              <Badge
                variant={
                  subject.status === "Strong"
                    ? "success"
                    : subject.status === "Average"
                    ? "secondary"
                    : "warning"
                }
              >
                {subject.status}
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-[#481629]">
              {subject.name}
            </h1>
            <p className="text-sm text-[#30252A]/80">{subject.credits} Credits • Core Computer Science</p>
          </div>

          <div className="flex items-center gap-6 bg-white/85 px-5 py-3.5 rounded-[16px] border border-[#EADFE2]">
            <div>
              <p className="text-xs text-[#786A70]">Progress</p>
              <p className="text-2xl font-extrabold font-display text-[#641E35]">{subject.progress}%</p>
            </div>
            <div className="w-px h-9 bg-[#EADFE2]" />
            <div>
              <p className="text-xs text-[#786A70]">Attendance</p>
              <p className="text-2xl font-extrabold font-display text-[#168F91]">{subject.attendance}%</p>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6 space-y-5">
          <h2 className="text-lg font-bold font-display text-[#30252A] flex items-center gap-2">
            <Target className="w-5 h-5 text-[#641E35]" /> Course Topics
          </h2>
          <div className="space-y-4">
            {subject.topics.map((topic) => (
              <ProgressBar
                key={topic.name}
                label={topic.name}
                value={topic.progress}
                tone={topic.progress < 60 ? "maroon" : "turquoise"}
                showLabel
              />
            ))}
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="p-6 space-y-3">
            <h2 className="text-lg font-bold font-display text-[#30252A] flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#168F91]" /> Course Overview
            </h2>
            <p className="text-sm text-[#786A70] leading-relaxed">
              This course covers foundational principles in <span className="font-semibold text-[#30252A]">{subject.name}</span>. Your current standing is{" "}
              <span className="font-semibold text-[#641E35]">{subject.status}</span>. Continue completing scheduled assignments and reviewing incomplete topic modules.
            </p>
          </Card>

          <Card className="p-6 space-y-3">
            <h2 className="text-lg font-bold font-display text-[#30252A] flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-[#641E35]" /> Linked Tasks &amp; Resources
            </h2>
            {subjectTasks.map((t) => (
              <Link
                key={t.id}
                href={`/student/tasks/${t.id}`}
                className="block p-3 rounded-[12px] bg-[#FBF8F7] border border-[#EADFE2] hover:border-[#641E35]/40 text-xs transition-colors"
              >
                <p className="font-semibold text-[#30252A]">{t.title}</p>
                <p className="text-[#786A70] mt-0.5">Due {t.due} • {t.status}</p>
              </Link>
            ))}
            {subjectResources.map((r) => (
              <div
                key={r.id}
                className="p-3 rounded-[12px] bg-[#DDF3F0]/55 border border-[#35B6B0]/30 text-xs"
              >
                <p className="font-semibold text-[#168F91]">{r.title}</p>
                <p className="text-[#786A70] mt-0.5">{r.type} • {r.duration}</p>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </PageEntrance>
  );
}
