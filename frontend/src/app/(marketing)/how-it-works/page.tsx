import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Bot, CheckCircle2, LineChart, Users } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const steps = [
  {
    step: "01",
    title: "Academic Onboarding & Goal Setting",
    desc: "Students connect their degree program, enrolled subjects, and long-term academic goals while institutional admins populate approved course syllabi.",
    icon: BookOpen,
    outcomes: ["Curriculum & credit structure synced", "Baseline GPA & attendance imported", "Target milestones established"],
  },
  {
    step: "02",
    title: "Continuous Progress & Attendance Monitoring",
    desc: "Every lecture attended, quiz completed, and task submitted updates the live academic telemetry model in real time.",
    icon: LineChart,
    outcomes: ["Early dip detection below 85% attendance", "Topic-level strength & gap identification", "Automated priority queue"],
  },
  {
    step: "03",
    title: "Personalized AI Mentor Guidance",
    desc: "Students use the 7-mode AI Co-pilot to clarify difficult concepts, generate balanced weekly study plans, and locate targeted resources.",
    icon: Bot,
    outcomes: ["Syllabus-grounded explanations", "Deadline-aware study scheduling", "Pre-meeting reflection prompts"],
  },
  {
    step: "04",
    title: "Proactive Human Mentor Interventions",
    desc: "Mentors receive concise AI evidence briefs for at-risk students, schedule 1:1 sessions, assign support, and track measurable outcomes.",
    icon: Users,
    outcomes: ["Prioritized mentor watchlist", "Integrated meeting & message threads", "Closed-loop outcome analytics"],
  },
];

export default function HowItWorksPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-14">
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <Badge variant="secondary">Platform Architecture</Badge>
        <h1 className="text-4xl sm:text-5xl font-extrabold font-display text-[#481629]">
          How AI mentor connects insight to action.
        </h1>
        <p className="text-base sm:text-lg text-[#786A70]">
          Four tightly connected stages turn raw academic signals into timely guidance for students and advisors alike.
        </p>
      </div>

      <div className="space-y-5">
        {steps.map((s) => (
          <Card key={s.step} variant="interactive" className="p-6 sm:p-8">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex items-center md:flex-col md:items-start gap-4 md:w-36 shrink-0">
                <div className="w-12 h-12 rounded-[14px] bg-[#FAEDF0] border border-[#EAC2CE] text-[#641E35] flex items-center justify-center">
                  <s.icon className="w-6 h-6" />
                </div>
                <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-[9px] bg-[#DDF3F0] text-[#168F91] border border-[#35B6B0]/30">
                  Step {s.step}
                </span>
              </div>

              <div className="flex-1 space-y-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold font-display text-[#30252A]">
                    {s.title}
                  </h2>
                  <p className="text-sm sm:text-base text-[#786A70] mt-2 leading-relaxed">
                    {s.desc}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                  {s.outcomes.map((out) => (
                    <div
                      key={out}
                      className="flex items-center gap-2 p-2.5 rounded-[12px] bg-[#FBF8F7] border border-[#EADFE2] text-xs font-medium text-[#30252A]"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#168F91] shrink-0" />
                      <span>{out}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <Button asChild size="lg">
          <Link href="/register">
            Start Your Journey <ArrowRight className="w-4 h-4" />
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/features">Explore All Features</Link>
        </Button>
      </div>
    </div>
  );
}
