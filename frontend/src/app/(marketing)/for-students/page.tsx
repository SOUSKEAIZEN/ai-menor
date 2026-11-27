import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Bot, Calendar, CheckCircle2, Clock, Target } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";

export default function ForStudentsPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-16">
      {/* Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-5">
          <Badge variant="ai">For Students</Badge>
          <h1 className="text-4xl sm:text-5xl font-extrabold font-display text-[#481629] leading-tight">
            Master every semester with clarity, structure, and 24/7 guidance.
          </h1>
          <p className="text-base sm:text-lg text-[#786A70] leading-relaxed">
            Stop guessing what to revise next. AI mentor organizes your coursework, protects your attendance standing, and connects you directly with your human mentor whenever deeper guidance matters.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild size="lg">
              <Link href="/register">
                Join as a Student <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/student/dashboard">Open Student Demo</Link>
            </Button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <Card variant="solid" className="p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#168F91]">
                  Live Student Snapshot
                </p>
                <h2 className="text-lg font-bold font-display text-[#30252A]">Semester Focus</h2>
              </div>
              <Badge variant="success">3.8 GPA</Badge>
            </div>
            <div className="space-y-3.5">
              <ProgressBar label="Computer Networks (CS303)" value={90} tone="turquoise" showLabel />
              <ProgressBar label="Database Systems (CS301)" value={85} tone="turquoise" showLabel />
              <ProgressBar label="Operating Systems (CS302)" value={65} tone="maroon" showLabel />
            </div>
            <div className="p-3.5 rounded-[14px] bg-[#DDF3F0]/65 border border-[#35B6B0]/30 text-xs text-[#30252A] leading-relaxed">
              <span className="font-bold text-[#168F91] block mb-1">Next Recommended Action</span>
              Complete 2-hour Deadlocks review today (2:00 PM - 4:00 PM) before midterm checkpoints.
            </div>
          </Card>
        </div>
      </section>

      {/* Key Student Benefits */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          {
            icon: Bot,
            title: "7-Mode AI Study Coach",
            desc: "Learn, practice, review, and prepare for mentor meetings with context from your real grades.",
          },
          {
            icon: Calendar,
            title: "Attendance Protection",
            desc: "See your exact margin above the 85% threshold for every course before absences pile up.",
          },
          {
            icon: Target,
            title: "Goal Milestones",
            desc: "Break semester ambitions into trackable milestones linked directly to assignments.",
          },
          {
            icon: Clock,
            title: "Adaptive Study Plan",
            desc: "Daily study blocks prioritized automatically around approaching deadlines and weak topics.",
          },
        ].map((card) => (
          <Card key={card.title} variant="interactive" className="p-6 space-y-3">
            <div className="w-10 h-10 rounded-[12px] bg-[#FAEDF0] border border-[#EAC2CE] text-[#641E35] flex items-center justify-center">
              <card.icon className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold font-display text-[#30252A]">{card.title}</h3>
            <p className="text-sm text-[#786A70] leading-relaxed">{card.desc}</p>
          </Card>
        ))}
      </section>

      {/* Checklist Banner */}
      <Card variant="blush" className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <h2 className="text-2xl font-bold font-display text-[#481629]">
            Everything synced before your next 1:1 meeting
          </h2>
          <p className="text-sm text-[#30252A]/80">
            Arrive at advising sessions with clear context, curated questions, and saved study resources.
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-xs font-semibold text-[#641E35]">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#168F91]" /> Curated Video & Article Library
            </span>
            <span className="flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-[#168F91]" /> Direct Mentor Scheduling
            </span>
          </div>
        </div>
        <Button asChild size="lg" className="shrink-0">
          <Link href="/student/ai-mentor">Try AI Mentor Now</Link>
        </Button>
      </Card>
    </div>
  );
}
