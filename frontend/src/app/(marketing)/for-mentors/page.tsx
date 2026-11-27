import React from "react";
import Link from "next/link";
import { Activity, AlertTriangle, ArrowRight, BarChart2, Calendar, CheckCircle2, MessageSquare, Users } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function ForMentorsPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-16">
      {/* Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-5">
          <Badge variant="default">For Mentors & Advisors</Badge>
          <h1 className="text-4xl sm:text-5xl font-extrabold font-display text-[#481629] leading-tight">
            Multiply your mentoring impact with AI-prepared student context.
          </h1>
          <p className="text-base sm:text-lg text-[#786A70] leading-relaxed">
            Focus your energy on meaningful student conversations instead of manually hunting through attendance sheets. AI mentor spots emerging academic risk and organizes interventions before critical exams.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild size="lg">
              <Link href="/register">
                Apply to Mentor <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/mentor/dashboard">Open Mentor Demo</Link>
            </Button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <Card variant="blush" className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-[#641E35]">
                Priority Triage Brief
              </p>
              <Badge variant="danger">At Risk</Badge>
            </div>
            <div className="p-4 rounded-[16px] bg-white border border-[#EADFE2] space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-[#30252A]">ABC 2 • Computer Science</span>
                <span className="text-xs font-semibold text-[#641E35]">65% Attendance</span>
              </div>
              <p className="text-xs text-[#786A70] leading-relaxed">
                Missed 4 consecutive Operating Systems lectures and 2 pending assignments. Suggested action: Schedule 1:1 intervention.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#168F91]">
              <CheckCircle2 className="w-4 h-4" /> Follow-up reminders & outcome tracking included
            </div>
          </Card>
        </div>
      </section>

      {/* Capabilities */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {[
          {
            icon: AlertTriangle,
            title: "Early At-Risk Triage",
            desc: "Automatically prioritize mentees with sudden drops in attendance, quiz scores, or task completion.",
          },
          {
            icon: Activity,
            title: "Structured Interventions",
            desc: "Assign peer tutoring, send academic check-ins, and log follow-up outcomes across semesters.",
          },
          {
            icon: Calendar,
            title: "Integrated 1:1 Scheduling",
            desc: "Coordinate campus and online meetings directly with clear agendas and AI pre-meeting briefs.",
          },
          {
            icon: MessageSquare,
            title: "Focused Student Messaging",
            desc: "Keep academic feedback and check-in conversations organized alongside student profiles.",
          },
          {
            icon: BarChart2,
            title: "Cohort Outcome Analytics",
            desc: "Measure how mentoring actions improve student retention, engagement, and subject mastery.",
          },
          {
            icon: Users,
            title: "Balanced Caseload Management",
            desc: "View every assigned student with instant filters for status, trend direction, and GPA.",
          },
        ].map((card) => (
          <Card key={card.title} variant="interactive" className="p-6 space-y-3">
            <div className="w-10 h-10 rounded-[12px] bg-[#DDF3F0] border border-[#35B6B0]/30 text-[#168F91] flex items-center justify-center">
              <card.icon className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold font-display text-[#30252A]">{card.title}</h3>
            <p className="text-sm text-[#786A70] leading-relaxed">{card.desc}</p>
          </Card>
        ))}
      </section>
    </div>
  );
}
