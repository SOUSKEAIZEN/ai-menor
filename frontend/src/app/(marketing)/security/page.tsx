import React from "react";
import Link from "next/link";
import { ArrowRight, Eye, FileCheck2, Lock, Server, ShieldCheck, UserCheck } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function SecurityPage() {
  const pillars = [
    {
      icon: Lock,
      title: "End-to-End Encryption",
      desc: "All communication between students, mentors, and platform services is protected with modern TLS in transit and AES-256 encryption at rest.",
      tone: "maroon",
    },
    {
      icon: ShieldCheck,
      title: "Institutional Compliance",
      desc: "Architecture aligned with SOC 2 operational controls and academic privacy standards to protect sensitive student performance records.",
      tone: "turquoise",
    },
    {
      icon: UserCheck,
      title: "Role-Based Access Control",
      desc: "Strict isolation between Student, Mentor, and Admin workspaces ensures every participant accesses only authorized records.",
      tone: "maroon",
    },
    {
      icon: Eye,
      title: "Immutable Audit Trails",
      desc: "Administrative actions, model updates, and document changes are logged with actor, timestamp, and outcome metadata.",
      tone: "turquoise",
    },
    {
      icon: FileCheck2,
      title: "AI Safety Guardrails",
      desc: "Configurable content safety filters and RAG syllabus grounding keep AI mentor guidance accurate and policy-compliant.",
      tone: "maroon",
    },
    {
      icon: Server,
      title: "High-Availability Monitoring",
      desc: "Continuous health telemetry across application services, databases, and vector stores maintains 99.9% reliability.",
      tone: "turquoise",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-12">
      <div className="max-w-3xl space-y-4">
        <Badge variant="ai">Trust & Security</Badge>
        <h1 className="text-4xl sm:text-5xl font-extrabold font-display text-[#481629]">
          Security built for modern academic institutions.
        </h1>
        <p className="text-base sm:text-lg text-[#786A70]">
          Every student conversation, attendance record, and curriculum document is protected with strict access controls and transparent auditability.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {pillars.map((item) => (
          <Card key={item.title} className="p-6 space-y-3">
            <div
              className={`w-11 h-11 rounded-[12px] flex items-center justify-center border ${
                item.tone === "turquoise"
                  ? "bg-[#DDF3F0] text-[#168F91] border-[#35B6B0]/35"
                  : "bg-[#FAEDF0] text-[#641E35] border-[#EAC2CE]"
              }`}
            >
              <item.icon className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold font-display text-[#30252A]">{item.title}</h2>
            <p className="text-sm text-[#786A70] leading-relaxed">{item.desc}</p>
          </Card>
        ))}
      </div>

      <Card variant="blush" className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold font-display text-[#481629]">
            Need a security review packet for your institution?
          </h3>
          <p className="text-sm text-[#30252A]/80 mt-1">
            Reach out to discuss data residency, SSO integration, or campus governance requirements.
          </p>
        </div>
        <Button asChild className="shrink-0">
          <Link href="/contact">
            Request Review <ArrowRight className="w-4 h-4" />
          </Link>
        </Button>
      </Card>
    </div>
  );
}
