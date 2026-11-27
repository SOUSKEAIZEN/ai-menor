"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Bot,
  Calendar,
  CheckCircle2,
  GraduationCap,
  LineChart,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  AlertTriangle,
  Clock,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { FadeInView } from "@/components/ui/MotionPrimitives";
import { cn } from "@/lib/utils";

const previewTabs = [
  { id: "student", label: "Student Overview", icon: GraduationCap },
  { id: "ai", label: "AI Mentor Co-pilot", icon: Bot },
  { id: "mentor", label: "Mentor Risk Radar", icon: Users },
] as const;

const aiModes = [
  {
    mode: "Analyze",
    title: "Diagnose Grade & Attendance Patterns",
    prompt: "Why did my Operating Systems mastery dip this week?",
    response:
      "Your OS attendance moved to 85% and Deadlocks practice sits at 40%. Scheduling two focused 45-minute review blocks before Friday restores your target pace.",
    tag: "Context-Aware Telemetry",
  },
  {
    mode: "Plan",
    title: "Adaptive Weekly Study Blocks",
    prompt: "Build a balanced study schedule around my upcoming deadlines.",
    response:
      "Prioritized DBMS Assignment 4 today (5:00 PM), OS Deadlocks tomorrow (2:00 PM), and Graph Algorithms review on Thursday so nothing collides.",
    tag: "Deadline Synced",
  },
  {
    mode: "Mentor Prep",
    title: "Structured 1:1 Advisor Briefs",
    prompt: "Prepare talking points for tomorrow's meeting with Prof. Khanna.",
    response:
      "Summary ready: 3.8 GPA overall, 92% attendance, strong momentum in DBMS (85%), and two targeted questions on Virtual Memory synchronization.",
    tag: "Human + AI Alignment",
  },
];

export default function LandingPage() {
  const [activePreview, setActivePreview] = useState<"student" | "ai" | "mentor">("student");
  const [activeAiIdx, setActiveAiIdx] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  const currentAi = aiModes[activeAiIdx];

  return (
    <div className="flex flex-col">
      {/* 1. Hero Section */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 pt-8 sm:pt-14 pb-16 sm:pb-20 text-center">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-4xl mx-auto space-y-6"
        >
          <div className="flex justify-center">
            <Badge variant="ai" className="px-3.5 py-1.5 text-xs">
              <Sparkles className="w-3.5 h-3.5" />
              AI-Powered Academic Mentoring Platform
            </Badge>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold font-display tracking-tight text-[#481629] leading-[1.1]">
            Academic excellence, guided by{" "}
            <span className="text-gradient-accent">AI clarity</span> and{" "}
            <span className="text-[#641E35]">human mentorship.</span>
          </h1>

          <p className="text-base sm:text-lg text-[#786A70] max-w-2xl mx-auto leading-relaxed">
            AI mentor unifies student performance tracking, syllabus-grounded AI study coaching, and proactive mentor interventions inside one calm, institutional-grade workspace.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link href="/register">
                Get Started Free
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
              <Link href="/features">
                Explore Platform Features
              </Link>
            </Button>
          </div>

          {/* Direct Portal Shortcuts */}
          <div className="pt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-[#786A70]">
            <span>Preview live workspaces:</span>
            <Link
              href="/student/dashboard"
              className="px-3 py-1.5 rounded-[10px] bg-white/85 border border-[#EADFE2] hover:border-[#641E35]/40 text-[#641E35] font-semibold transition-colors"
            >
              Student Portal
            </Link>
            <Link
              href="/mentor/dashboard"
              className="px-3 py-1.5 rounded-[10px] bg-white/85 border border-[#EADFE2] hover:border-[#641E35]/40 text-[#641E35] font-semibold transition-colors"
            >
              Mentor Dashboard
            </Link>
            <Link
              href="/admin/dashboard"
              className="px-3 py-1.5 rounded-[10px] bg-white/85 border border-[#EADFE2] hover:border-[#641E35]/40 text-[#641E35] font-semibold transition-colors"
            >
              Admin Console
            </Link>
          </div>
        </motion.div>

        {/* 2. Interactive Product Preview */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.55, delay: 0.12 }}
          className="mt-12 sm:mt-14 max-w-6xl mx-auto text-left"
        >
          <div className="rounded-[24px] glass-panel p-2 sm:p-3 shadow-[0_24px_60px_-20px_rgba(72,22,41,0.14)]">
            {/* Browser Bar + Interactive Workspace Switcher */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-3 sm:px-4 py-2.5 border-b border-[#EADFE2] bg-[#FAEDF0]/60 rounded-t-[18px]">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#641E35]/40" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#EAC2CE]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#35B6B0]" />
                <span className="ml-2 text-xs font-medium text-[#786A70]">
                  app.aimentor.edu / {activePreview}
                </span>
              </div>

              <div className="flex items-center gap-1 bg-white/80 p-1 rounded-[12px] border border-[#EADFE2] overflow-x-auto">
                {previewTabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = activePreview === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActivePreview(tab.id)}
                      className={cn(
                        "flex items-center gap-1.5 px-3 py-1.5 rounded-[9px] text-xs font-semibold whitespace-nowrap transition-all cursor-pointer",
                        active
                          ? "bg-[#641E35] text-white shadow-xs"
                          : "text-[#786A70] hover:text-[#641E35]"
                      )}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Workspace Preview Body */}
            <div className="p-4 sm:p-6 bg-white/85 rounded-b-[18px]">
              {activePreview === "student" && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                  <div className="lg:col-span-2 space-y-5">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[
                        { label: "Current GPA", val: "3.8", note: "+0.1 this term", tone: "text-[#641E35]" },
                        { label: "Attendance", val: "92%", note: "Above 85% goal", tone: "text-[#168F91]" },
                        { label: "Active Goals", val: "2", note: "5 milestones", tone: "text-[#641E35]" },
                        { label: "Due Today", val: "1", note: "DBMS Lab 4", tone: "text-[#7B2945]" },
                      ].map((kpi) => (
                        <div key={kpi.label} className="p-3.5 rounded-[16px] bg-[#FBF8F7] border border-[#EADFE2]">
                          <p className="text-[11px] font-medium text-[#786A70]">{kpi.label}</p>
                          <p className={cn("text-2xl font-bold font-display mt-1", kpi.tone)}>{kpi.val}</p>
                          <p className="text-[11px] text-[#786A70] mt-0.5">{kpi.note}</p>
                        </div>
                      ))}
                    </div>

                    <div className="p-4 rounded-[18px] border border-[#EADFE2] bg-white space-y-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold font-display text-[#30252A]">
                          Course Mastery Breakdown
                        </span>
                        <Badge variant="success">On Track</Badge>
                      </div>
                      <div className="space-y-3">
                        <ProgressBar label="CS303 • Computer Networks" value={90} tone="turquoise" showLabel />
                        <ProgressBar label="CS301 • Database Management" value={85} tone="turquoise" showLabel />
                        <ProgressBar label="CS304 • Data Structures" value={75} tone="maroon" showLabel />
                        <ProgressBar label="CS302 • Operating Systems (Focus)" value={65} tone="blush" showLabel />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="p-4 rounded-[18px] bg-[#DDF3F0]/65 border border-[#35B6B0]/35 space-y-2.5">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#168F91] uppercase tracking-wider">
                        <Bot className="w-4 h-4" /> AI Study Insight
                      </div>
                      <p className="text-sm font-semibold text-[#30252A]">
                        Prioritize OS Deadlocks (40% mastery)
                      </p>
                      <p className="text-xs text-[#786A70] leading-relaxed">
                        A 45-minute review block before 5 PM aligns with your retention peak and clears tomorrow&apos;s quiz readiness gap.
                      </p>
                    </div>

                    <div className="p-4 rounded-[18px] bg-[#FAEDF0]/70 border border-[#EAC2CE] space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#641E35] uppercase tracking-wider">
                          Assigned Mentor
                        </span>
                        <span className="text-[11px] font-semibold text-[#168F91]">Tomorrow, 2 PM</span>
                      </div>
                      <p className="text-sm font-bold text-[#30252A]">ESHA KHANNA</p>
                      <p className="text-xs text-[#786A70]">Senior Academic Advisor • Computer Science</p>
                    </div>
                  </div>
                </div>
              )}

              {activePreview === "ai" && (
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
                  <div className="lg:col-span-3 space-y-3.5">
                    <div className="flex items-center justify-between pb-2 border-b border-[#EADFE2]">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-[11px] bg-[#DDF3F0] text-[#168F91] flex items-center justify-center">
                          <Bot className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#30252A]">AI Co-pilot • Analyze Mode</p>
                          <p className="text-[11px] text-[#168F91] font-medium">Grounded in CS301–CS304 syllabus</p>
                        </div>
                      </div>
                      <Badge variant="ai">Live Context</Badge>
                    </div>

                    <div className="space-y-3">
                      <div className="ml-auto max-w-[85%] p-3.5 rounded-[16px] rounded-tr-[4px] bg-[#641E35] text-white text-sm">
                        How should I split tonight&apos;s study block between DBMS Assignment 4 and OS Deadlocks?
                      </div>
                      <div className="max-w-[90%] p-4 rounded-[16px] rounded-tl-[4px] bg-[#DDF3F0]/60 border border-[#35B6B0]/35 text-sm text-[#30252A] space-y-2">
                        <p className="font-semibold text-[#168F91] text-xs uppercase tracking-wider">
                          Recommended Split (2.5 Hours)
                        </p>
                        <p className="leading-relaxed">
                          1. Complete <span className="font-semibold">DBMS Assignment 4</span> first (75 mins) since it is due tonight at 11:59 PM and already 20% drafted.
                        </p>
                        <p className="leading-relaxed">
                          2. Spend 60 mins on <span className="font-semibold">Banker&apos;s Algorithm & Deadlock Avoidance</span> using your saved course notes.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-2 p-4 rounded-[18px] bg-[#FBF8F7] border border-[#EADFE2] space-y-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#641E35]">
                      Student Context Attached
                    </p>
                    {[
                      { label: "GPA & Standing", value: "3.8 GPA • 14 Passed" },
                      { label: "Priority Deadline", value: "DBMS Assignment 4 (Today)" },
                      { label: "Watchlist Topic", value: "OS Deadlocks (40%)" },
                      { label: "Next Mentor Sync", value: "ESHA KHANNA • Tomorrow" },
                    ].map((ctx) => (
                      <div key={ctx.label} className="p-2.5 rounded-[12px] bg-white border border-[#EADFE2]">
                        <p className="text-[11px] text-[#786A70]">{ctx.label}</p>
                        <p className="text-xs font-semibold text-[#30252A] mt-0.5">{ctx.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activePreview === "mentor" && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                  <div className="lg:col-span-2 space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-[#30252A]">AI-Generated Mentoring Priorities</p>
                      <Badge variant="warning">2 Urgent Reviews</Badge>
                    </div>
                    {[
                      {
                        name: "ABC 2",
                        status: "At Risk",
                        gpa: "2.4 GPA",
                        att: "65% Attendance",
                        note: "Missed 4 consecutive OS lectures; attendance dropped below 70% threshold.",
                      },
                      {
                        name: "ABC 3",
                        status: "Needs Attention",
                        gpa: "3.1 GPA",
                        att: "88% Attendance",
                        note: "Attendance improving (+6%), but scored 45% on Data Structures Graphs quiz.",
                      },
                    ].map((row) => (
                      <div
                        key={row.name}
                        className="p-4 rounded-[16px] bg-[#FAEDF0]/65 border border-[#EAC2CE] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-[#481629]">{row.name}</span>
                            <Badge variant="danger">{row.status}</Badge>
                            <span className="text-xs text-[#786A70]">{row.gpa} • {row.att}</span>
                          </div>
                          <p className="text-xs text-[#30252A]">{row.note}</p>
                        </div>
                        <span className="px-3 py-1.5 rounded-[10px] bg-[#641E35] text-white text-xs font-semibold shrink-0 w-fit">
                          Schedule 1:1
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="p-4 rounded-[18px] bg-[#FBF8F7] border border-[#EADFE2] space-y-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#168F91]">
                      Intervention Impact
                    </p>
                    <ProgressBar label="Positive Academic Recovery" value={68} tone="turquoise" showLabel />
                    <ProgressBar label="Active Follow-ups" value={84} tone="maroon" showLabel />
                    <p className="text-xs text-[#786A70] pt-1">
                      Mentors resolve at-risk alerts 3x faster with automated evidence summaries.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </section>

      {/* 3. Institutional Metrics Strip */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { value: "94%", label: "Early-Risk Detection", detail: "Flags attendance & grade dips early" },
            { value: "7 Modes", label: "Specialized AI Coaching", detail: "From study planning to mentor prep" },
            { value: "3 Portals", label: "Unified Role Workflows", detail: "Students, mentors & admins aligned" },
            { value: "99.9%", label: "Platform Reliability", detail: "Built for campus-wide scale" },
          ].map((stat) => (
            <Card key={stat.label} className="p-5 text-center sm:text-left">
              <p className="text-2xl sm:text-3xl font-extrabold font-display text-[#641E35]">
                {stat.value}
              </p>
              <p className="text-sm font-bold text-[#30252A] mt-1">{stat.label}</p>
              <p className="text-xs text-[#786A70] mt-0.5">{stat.detail}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* 4. Platform Benefits & Key Features */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-14 sm:py-20">
        <FadeInView className="max-w-2xl mb-10">
          <Badge variant="secondary" className="mb-3">Platform Capabilities</Badge>
          <h2 className="text-3xl sm:text-4xl font-bold font-display text-[#481629]">
            Everything academic teams need to guide every learner.
          </h2>
          <p className="text-[#786A70] mt-3">
            Purpose-built tools that turn fragmented grades, schedules, and advising notes into clear, timely action.
          </p>
        </FadeInView>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            {
              icon: LineChart,
              title: "Academic Telemetry & GPA Tracking",
              desc: "Track course mastery, credit distribution, and topic-level gaps across every enrolled subject in real time.",
              tone: "turquoise",
            },
            {
              icon: Calendar,
              title: "Attendance Guardrails",
              desc: "Automatic 85% threshold monitoring shows students exactly how many classes keep them in safe standing.",
              tone: "maroon",
            },
            {
              icon: Bot,
              title: "Syllabus-Grounded AI Mentor",
              desc: "24/7 guidance anchored to institutional documents, upcoming assignment deadlines, and personal study goals.",
              tone: "turquoise",
            },
            {
              icon: AlertTriangle,
              title: "Proactive Risk Identification",
              desc: "Mentors receive evidence-backed priority alerts when engagement or quiz results dip below healthy baselines.",
              tone: "maroon",
            },
            {
              icon: Target,
              title: "Milestone & Study Plan Engine",
              desc: "Break long-term learning objectives into actionable milestones and time-blocked daily study sessions.",
              tone: "turquoise",
            },
            {
              icon: Layers,
              title: "Institutional Admin Governance",
              desc: "Manage departments, mentor workloads, RAG knowledge bases, model quality, and audit trails in one console.",
              tone: "maroon",
            },
          ].map((feat, idx) => (
            <FadeInView key={feat.title} delay={idx * 0.04}>
              <Card variant="interactive" className="h-full p-6">
                <div
                  className={cn(
                    "w-11 h-11 rounded-[12px] flex items-center justify-center mb-4 border",
                    feat.tone === "turquoise"
                      ? "bg-[#DDF3F0] text-[#168F91] border-[#35B6B0]/30"
                      : "bg-[#FAEDF0] text-[#641E35] border-[#EAC2CE]"
                  )}
                >
                  <feat.icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold font-display text-[#30252A] mb-2">{feat.title}</h3>
                <p className="text-sm text-[#786A70] leading-relaxed">{feat.desc}</p>
              </Card>
            </FadeInView>
          ))}
        </div>
      </section>

      {/* 5. Student & Mentor Experience */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-14 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <FadeInView>
            <Card variant="solid" className="p-6 sm:p-8 h-full flex flex-col justify-between">
              <div>
                <Badge variant="ai" className="mb-4">For Students</Badge>
                <h3 className="text-2xl sm:text-3xl font-bold font-display text-[#481629] mb-3">
                  Stay ahead of deadlines with clarity, not guesswork.
                </h3>
                <p className="text-sm sm:text-base text-[#786A70] mb-6">
                  Know exactly which topic needs focus today, monitor attendance margins, and arrive at mentor meetings prepared.
                </p>
                <ul className="space-y-3 mb-8">
                  {[
                    "Live subject mastery & attendance threshold calculator",
                    "Daily AI-reasoned study sessions linked to weak topics",
                    "Goal milestones, task progress tracking, and saved resources",
                    "Direct scheduling & preparation with your assigned mentor",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-[#30252A]">
                      <CheckCircle2 className="w-4 h-4 text-[#168F91] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Button asChild variant="secondary" className="w-fit">
                <Link href="/for-students">
                  Explore Student Experience <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
            </Card>
          </FadeInView>

          <FadeInView delay={0.08}>
            <Card variant="blush" className="p-6 sm:p-8 h-full flex flex-col justify-between">
              <div>
                <Badge variant="default" className="mb-4">For Mentors</Badge>
                <h3 className="text-2xl sm:text-3xl font-bold font-display text-[#481629] mb-3">
                  Spend mentoring hours on guidance, not spreadsheets.
                </h3>
                <p className="text-sm sm:text-base text-[#30252A]/80 mb-6">
                  AI triages cohort risk and prepares concise evidence briefs so you focus directly on high-impact interventions.
                </p>
                <ul className="space-y-3 mb-8">
                  {[
                    "Prioritized watchlist highlighting At-Risk & Needs Attention mentees",
                    "One-click intervention scheduling and follow-up tracking",
                    "Centralized student messaging, meeting agendas, and outcomes",
                    "Cohort engagement trends and risk distribution analytics",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-[#30252A]">
                      <CheckCircle2 className="w-4 h-4 text-[#641E35] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Button asChild variant="primary" className="w-fit">
                <Link href="/for-mentors">
                  Explore Mentor Workspace <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
            </Card>
          </FadeInView>
        </div>
      </section>

      {/* 6. How It Works */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-14 sm:py-20">
        <FadeInView className="text-center max-w-2xl mx-auto mb-12">
          <Badge variant="secondary" className="mb-3">Workflow</Badge>
          <h2 className="text-3xl sm:text-4xl font-bold font-display text-[#481629]">
            How AI mentor works from day one
          </h2>
          <p className="text-[#786A70] mt-3">
            A structured continuous feedback loop linking curriculum data, daily habits, AI insight, and mentor oversight.
          </p>
        </FadeInView>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              step: "01",
              title: "Connect Courses & Goals",
              desc: "Students onboard with enrolled subjects, credit load, and semester academic goals.",
              icon: BookOpen,
            },
            {
              step: "02",
              title: "Track Progress & Attendance",
              desc: "Live attendance logs, assignment deadlines, and quiz outcomes surface early trends.",
              icon: BarChart3,
            },
            {
              step: "03",
              title: "Receive AI Study Guidance",
              desc: "AI Mentor recommends study blocks, targeted resources, and practice priorities.",
              icon: Sparkles,
            },
            {
              step: "04",
              title: "Align with Human Mentors",
              desc: "Mentors review AI briefs, schedule 1:1 sessions, and track intervention outcomes.",
              icon: Users,
            },
          ].map((item, idx) => (
            <FadeInView key={item.step} delay={idx * 0.05}>
              <Card className="p-6 h-full relative">
                <div className="flex items-center justify-between mb-5">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-[9px] bg-[#FAEDF0] text-[#641E35] border border-[#EAC2CE]">
                    Step {item.step}
                  </span>
                  <item.icon className="w-5 h-5 text-[#168F91]" />
                </div>
                <h3 className="text-lg font-bold font-display text-[#30252A] mb-2">{item.title}</h3>
                <p className="text-sm text-[#786A70] leading-relaxed">{item.desc}</p>
              </Card>
            </FadeInView>
          ))}
        </div>
      </section>

      {/* 7. AI Mentoring Showcase */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-14 sm:py-20">
        <div className="rounded-[24px] glass-panel p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-5">
            <Badge variant="ai">AI Mentoring Showcase</Badge>
            <h2 className="text-3xl font-bold font-display text-[#481629]">
              Intelligent guidance tailored to every academic moment.
            </h2>
            <p className="text-sm sm:text-base text-[#786A70] leading-relaxed">
              Switch seamlessly across seven structured modes — from analyzing dips in performance to preparing agenda briefs for your advisor.
            </p>
            <div className="flex flex-wrap gap-2">
              {aiModes.map((item, index) => (
                <button
                  key={item.mode}
                  type="button"
                  onClick={() => setActiveAiIdx(index)}
                  className={cn(
                    "px-4 py-2 rounded-[12px] text-sm font-semibold transition-all cursor-pointer",
                    activeAiIdx === index
                      ? "bg-[#168F91] text-white shadow-sm"
                      : "bg-white border border-[#EADFE2] text-[#30252A] hover:border-[#35B6B0]"
                  )}
                >
                  {item.mode} Mode
                </button>
              ))}
            </div>
            <div className="pt-2">
              <Button asChild variant="ai">
                <Link href="/student/ai-mentor">
                  Try AI Mentor Workspace <MessageSquare className="w-4 h-4" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Card variant="solid" className="p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EADFE2]">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#168F91]">
                    {currentAi.mode} Mode
                  </p>
                  <h3 className="text-lg font-bold font-display text-[#30252A]">{currentAi.title}</h3>
                </div>
                <Badge variant="ai">{currentAi.tag}</Badge>
              </div>
              <div className="p-3.5 rounded-[14px] bg-[#FAEDF0]/70 border border-[#EAC2CE] text-sm text-[#481629] font-medium">
                &ldquo;{currentAi.prompt}&rdquo;
              </div>
              <div className="p-4 rounded-[14px] bg-[#DDF3F0]/55 border border-[#35B6B0]/30 text-sm text-[#30252A] leading-relaxed">
                <div className="flex items-center gap-2 text-xs font-bold text-[#168F91] mb-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> AI mentor Response
                </div>
                {currentAi.response}
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#786A70] pt-1">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#168F91]" /> 1.2s average response
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#641E35]" /> Grounded in verified syllabus docs
                </span>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* 8. Testimonials & Institutional Trust */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-14 sm:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <Badge variant="secondary" className="mb-3">Academic Voices</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold font-display text-[#481629]">
              Trusted by students, advisors, and program leads.
            </h2>
          </div>
          <Link href="/security" className="text-sm font-semibold text-[#641E35] hover:underline flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#168F91]" /> Review our security architecture
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              quote:
                "Instead of discovering attendance issues after midterms, our advising team intervenes three weeks earlier with full context.",
              author: "Dr. Esha Khanna",
              role: "Senior Academic Advisor, CS",
            },
            {
              quote:
                "Having my deadlines, subject attendance, and AI study plan in one place turned chaotic exam weeks into calm, structured blocks.",
              author: "Arjun Mehta",
              role: "B.S. Computer Science Student",
            },
            {
              quote:
                "The admin console gives department chairs crystal-clear visibility into mentor caseloads, RAG document quality, and student outcomes.",
              author: "Prof. R. Subramanian",
              role: "Dean of Academic Analytics",
            },
          ].map((item) => (
            <Card key={item.author} className="p-6 flex flex-col justify-between gap-5">
              <p className="text-sm text-[#30252A] leading-relaxed">&ldquo;{item.quote}&rdquo;</p>
              <div className="pt-3 border-t border-[#EADFE2]">
                <p className="font-bold text-sm text-[#481629]">{item.author}</p>
                <p className="text-xs text-[#786A70] mt-0.5">{item.role}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* 9. Final CTA */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 pt-6 pb-8">
        <div className="rounded-[24px] bg-gradient-to-br from-[#641E35] via-[#56192E] to-[#481629] text-white p-5 sm:p-12 shadow-[0_24px_60px_-20px_rgba(72,22,41,0.45)] relative overflow-hidden">
          <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-[#35B6B0]/15 blur-2xl pointer-events-none" />
          <div className="absolute -left-16 -bottom-20 w-72 h-72 rounded-full bg-[#EAC2CE]/15 blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[10px] bg-white/15 border border-white/20 text-[#DDF3F0] text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" /> Ready for your institution
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold font-display text-white">
                Elevate academic mentoring across your entire campus.
              </h2>
              <p className="text-[#F4DCE2] text-sm sm:text-base">
                Create an account to explore the Student, Mentor, and Admin portals, or connect with our team for an institutional rollout.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Button asChild variant="accent" size="lg">
                <Link href="/register">
                  Get Started <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="bg-white/10 border-white/25 text-white hover:bg-white/20 hover:text-white"
              >
                <Link href="/contact">Contact Sales</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
