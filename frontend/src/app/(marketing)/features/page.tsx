"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  Calendar,
  CheckCircle2,
  Database,
  FileText,
  ShieldCheck,
  Target,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

const categories = [
  { id: "all", label: "All Capabilities" },
  { id: "student", label: "Student Suite" },
  { id: "ai", label: "AI Co-pilot" },
  { id: "mentor", label: "Mentor Command" },
  { id: "admin", label: "Admin & Governance" },
] as const;

const featureItems = [
  {
    category: "student",
    icon: BookOpen,
    title: "Subject & Topic Mastery",
    desc: "Monitor course-by-course progress, credit weights, and individual topic completion percentages.",
    highlights: ["Topic mastery breakdowns", "Weak-area surfacing", "Linked tasks & resources"],
  },
  {
    category: "student",
    icon: Calendar,
    title: "Attendance Guardrail Tracker",
    desc: "Real-time calculation of attended vs missed classes against the 85% institutional benchmark.",
    highlights: ["Classes needed calculator", "Safe vs Warning status", "Scheduled session sync"],
  },
  {
    category: "student",
    icon: Target,
    title: "Goals, Milestones & Study Plan",
    desc: "Turn semester targets into checkable milestones and daily time-blocked study schedules.",
    highlights: ["Interactive milestone checklists", "AI-reasoned study blocks", "Priority task queue"],
  },
  {
    category: "ai",
    icon: Bot,
    title: "7-Mode AI Academic Co-pilot",
    desc: "Switch cleanly between Learn, Analyze, Plan, Practice, Review, Reflect, and Mentor Prep modes.",
    highlights: ["Live student context panel", "History organization", "Prompt quick-starters"],
  },
  {
    category: "ai",
    icon: Database,
    title: "Syllabus-Grounded RAG Engine",
    desc: "Upload course syllabi and departmental guides so AI mentor responses stay grounded in verified material.",
    highlights: ["Vector embedding index", "Prompt version tracking", "Strict safety guardrails"],
  },
  {
    category: "mentor",
    icon: Users,
    title: "Priority Watchlist & Risk Radar",
    desc: "Surface at-risk mentees automatically with AI briefs summarizing GPA, attendance, and missed work.",
    highlights: ["Evidence-backed alerts", "One-click 1:1 scheduling", "Dismiss or action triage"],
  },
  {
    category: "mentor",
    icon: Bell,
    title: "Interventions & Follow-up Loops",
    desc: "Assign tutoring or outreach actions, track follow-up due dates, and measure post-intervention outcomes.",
    highlights: ["Outcome impact tags", "Meeting scheduling", "Direct student messaging"],
  },
  {
    category: "admin",
    icon: BarChart3,
    title: "Institutional Analytics & Health",
    desc: "Monitor campus-wide enrollment trends, mentor workload balance, AI latency, and service uptime.",
    highlights: ["Department structure config", "Real-time service telemetry", "Audit log visibility"],
  },
  {
    category: "admin",
    icon: ShieldCheck,
    title: "Role Governance & Audit Logs",
    desc: "Granular role controls across students, mentors, and administrators with full action traceability.",
    highlights: ["Timestamped audit trail", "Document index control", "Platform-wide preferences"],
  },
];

export default function FeaturesPage() {
  const [selectedCategory, setSelectedCategory] = useState<(typeof categories)[number]["id"]>("all");

  const visibleFeatures =
    selectedCategory === "all"
      ? featureItems
      : featureItems.filter((f) => f.category === selectedCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-12">
      <div className="max-w-3xl space-y-4">
        <Badge variant="ai">Platform Features</Badge>
        <h1 className="text-4xl sm:text-5xl font-extrabold font-display text-[#481629]">
          Built for every layer of academic mentoring.
        </h1>
        <p className="text-base sm:text-lg text-[#786A70]">
          Explore the workflows powering student progress, AI study coaching, proactive mentor interventions, and institutional oversight.
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.id)}
            className={cn(
              "px-4 py-2 rounded-[12px] text-sm font-semibold transition-all cursor-pointer",
              selectedCategory === cat.id
                ? "bg-[#641E35] text-white shadow-sm"
                : "bg-white/85 border border-[#EADFE2] text-[#30252A] hover:border-[#7B2945]/40 hover:text-[#641E35]"
            )}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleFeatures.map((feat) => {
          const isAi = feat.category === "ai";
          return (
            <Card key={feat.title} variant="interactive" className="p-6 flex flex-col justify-between gap-5">
              <div>
                <div
                  className={cn(
                    "w-11 h-11 rounded-[12px] flex items-center justify-center border mb-4",
                    isAi
                      ? "bg-[#DDF3F0] text-[#168F91] border-[#35B6B0]/35"
                      : "bg-[#FAEDF0] text-[#641E35] border-[#EAC2CE]"
                  )}
                >
                  <feat.icon className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-bold font-display text-[#30252A] mb-2">{feat.title}</h2>
                <p className="text-sm text-[#786A70] leading-relaxed mb-4">{feat.desc}</p>
              </div>
              <ul className="space-y-2 pt-3 border-t border-[#EADFE2]">
                {feat.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-2 text-xs font-medium text-[#30252A]">
                    <CheckCircle2
                      className={cn("w-3.5 h-3.5 shrink-0", isAi ? "text-[#168F91]" : "text-[#641E35]")}
                    />
                    {h}
                  </li>
                ))}
              </ul>
            </Card>
          );
        })}
      </div>

      {/* Bottom CTA */}
      <Card variant="blush" className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-xl font-bold font-display text-[#481629]">
            See these workflows in action
          </h3>
          <p className="text-sm text-[#30252A]/80">
            Jump straight into our interactive Student, Mentor, or Admin demo workspaces.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/login">
              Open Demo Login <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/how-it-works">
              <FileText className="w-4 h-4" /> How It Works
            </Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}
