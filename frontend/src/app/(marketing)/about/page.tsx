import React from "react";
import Link from "next/link";
import { ArrowRight, Brain, Compass, HeartHandshake, ShieldCheck, Sparkles, Target } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function AboutPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-16">
      {/* Hero */}
      <section className="max-w-3xl space-y-5">
        <Badge variant="secondary">About AI mentor</Badge>
        <h1 className="text-4xl sm:text-5xl font-extrabold font-display text-[#481629] leading-tight">
          Bridging AI intelligence with irreplaceable human mentorship.
        </h1>
        <p className="text-base sm:text-lg text-[#786A70] leading-relaxed">
          We built AI mentor to close the gap between self-paced study and attentive institutional advising. By pairing immediate, syllabus-grounded AI coaching with experienced faculty mentors, every learner receives consistent support before small setbacks become major roadblocks.
        </p>
      </section>

      {/* Mission & Philosophy */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          {
            icon: Target,
            title: "Our Mission",
            desc: "Make structured, proactive academic guidance accessible to every student — not only those who happen to ask at the right moment.",
            tone: "maroon",
          },
          {
            icon: Brain,
            title: "Intelligent Support",
            desc: "Turn attendance patterns, milestone pace, and topic mastery into clear daily recommendations grounded in verified coursework.",
            tone: "turquoise",
          },
          {
            icon: HeartHandshake,
            title: "Human Empathy First",
            desc: "AI prepares briefs and frees advisor bandwidth so human mentors can focus on nuanced career strategy, motivation, and care.",
            tone: "maroon",
          },
        ].map((item) => (
          <Card key={item.title} className="p-6 space-y-3">
            <div
              className={`w-11 h-11 rounded-[12px] flex items-center justify-center border ${
                item.tone === "turquoise"
                  ? "bg-[#DDF3F0] text-[#168F91] border-[#35B6B0]/30"
                  : "bg-[#FAEDF0] text-[#641E35] border-[#EAC2CE]"
              }`}
            >
              <item.icon className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold font-display text-[#30252A]">{item.title}</h2>
            <p className="text-sm text-[#786A70] leading-relaxed">{item.desc}</p>
          </Card>
        ))}
      </section>

      {/* Architectural Highlights */}
      <section className="rounded-[24px] glass-panel p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        <div className="space-y-4">
          <Badge variant="ai">Design Principles</Badge>
          <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#481629]">
            Built around academic accountability and calm UX.
          </h2>
          <p className="text-sm sm:text-base text-[#786A70] leading-relaxed">
            Higher education software often overwhelms students and advisors with fragmented spreadsheets. AI mentor unifies the full semester lifecycle in one transparent system.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild>
              <Link href="/features">
                Explore Features <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/contact">Talk to Our Team</Link>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { icon: Compass, title: "Clear Next Steps", body: "Every insight points directly to a concrete task, study block, or 1:1 meeting." },
            { icon: Sparkles, title: "Syllabus Grounding", body: "RAG document pipelines keep AI explanations aligned with real course syllabi." },
            { icon: ShieldCheck, title: "Privacy by Design", body: "Strict role separation keeps student records safeguarded across departments." },
            { icon: Target, title: "Measurable Growth", body: "Track intervention outcomes alongside GPA and attendance improvements." },
          ].map((card) => (
            <div key={card.title} className="p-4 rounded-[16px] bg-white border border-[#EADFE2] space-y-2">
              <card.icon className="w-5 h-5 text-[#641E35]" />
              <h3 className="font-bold text-sm text-[#30252A]">{card.title}</h3>
              <p className="text-xs text-[#786A70] leading-relaxed">{card.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
