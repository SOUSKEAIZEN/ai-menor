import React from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

export default function PrivacyPage() {
  const sections = [
    {
      title: "1. Data Collection & Academic Context",
      body: "We collect only the academic and account details necessary to power student mentoring workflows — including profile information, enrolled courses, attendance records, goal milestones, and mentor communications.",
    },
    {
      title: "2. How We Use Academic Data",
      body: "Information is used exclusively to deliver progress analytics, surface early-risk alerts for assigned mentors, and ground AI Mentor study guidance in your institution's approved curriculum.",
    },
    {
      title: "3. Role-Scoped Access & Confidentiality",
      body: "Student academic histories are visible only to the student, their designated faculty mentor, and authorized institutional administrators. We never sell student data or use private educational records for unrelated advertising.",
    },
    {
      title: "4. Retention & Institutional Controls",
      body: "Institutions retain full governance over academic records, knowledge base documents, and audit trails, including export and deletion requests aligned with campus policies.",
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-10">
      <div className="space-y-3">
        <Badge variant="secondary">Legal & Privacy</Badge>
        <h1 className="text-4xl font-extrabold font-display text-[#481629]">Privacy Policy</h1>
        <p className="text-sm text-[#786A70]">Last updated: September 16, 2026</p>
      </div>

      <Card variant="solid" className="p-6 sm:p-8 space-y-6">
        <p className="text-base text-[#30252A] leading-relaxed">
          At AI mentor, protecting student and institutional privacy is foundational to trustworthy educational mentorship. This policy explains what data we collect, how it supports academic outcomes, and how access is governed.
        </p>

        <div className="space-y-6 pt-2">
          {sections.map((sec) => (
            <section key={sec.title} className="p-5 rounded-[16px] bg-[#FBF8F7] border border-[#EADFE2] space-y-2">
              <h2 className="text-lg font-bold font-display text-[#641E35]">{sec.title}</h2>
              <p className="text-sm text-[#786A70] leading-relaxed">{sec.body}</p>
            </section>
          ))}
        </div>

        <p className="text-xs text-[#786A70] pt-2">
          Questions regarding student privacy or data governance?{" "}
          <Link href="/contact" className="text-[#641E35] font-semibold hover:underline">
            Contact our compliance team
          </Link>
          .
        </p>
      </Card>
    </div>
  );
}
