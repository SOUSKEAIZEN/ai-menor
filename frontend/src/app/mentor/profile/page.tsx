"use client";

import React from "react";
import { Building2, Clock, Mail, Star } from "lucide-react";
import { useDemoStore } from "@/store/demo-state";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageEntrance } from "@/components/ui/MotionPrimitives";

export default function ProfilePage() {
  const mentor = useDemoStore((state) => state.mentor);
  const initials = mentor.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <PageEntrance className="space-y-6 max-w-4xl mx-auto pb-8">
      <PageHeader
        eyebrow="Faculty Account"
        title="Mentor Profile"
        description="Manage your advising profile, department affiliation, and expertise areas."
      />

      <Card variant="blush" className="p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
        <div className="w-24 h-24 rounded-[22px] bg-gradient-to-br from-[#641E35] to-[#481629] text-white flex items-center justify-center font-extrabold font-display text-3xl shrink-0">
          {initials}
        </div>
        <div className="text-center sm:text-left space-y-2">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h2 className="text-2xl font-bold font-display text-[#481629]">{mentor.name}</h2>
            <Badge variant="ai">
              <Star className="w-3 h-3" /> 4.9 Rating
            </Badge>
          </div>
          <p className="text-sm text-[#30252A]/85">{mentor.role}</p>
          <p className="text-xs font-semibold text-[#641E35]">{mentor.department}</p>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card className="p-6 space-y-4">
          <h3 className="text-base font-bold font-display text-[#30252A]">Contact &amp; Availability</h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3 p-3 rounded-[12px] bg-[#FBF8F7] border border-[#EADFE2]">
              <Mail className="w-4 h-4 text-[#641E35]" />
              <span>sanskar1@university.edu</span>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-[12px] bg-[#FBF8F7] border border-[#EADFE2]">
              <Building2 className="w-4 h-4 text-[#641E35]" />
              <span>{mentor.department} Department</span>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-[12px] bg-[#FBF8F7] border border-[#EADFE2]">
              <Clock className="w-4 h-4 text-[#168F91]" />
              <span>{mentor.availability}</span>
            </div>
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <h3 className="text-base font-bold font-display text-[#30252A]">Expertise Areas</h3>
          <div className="flex flex-wrap gap-2">
            {mentor.expertise.map((skill) => (
              <Badge key={skill} variant="secondary" className="px-3 py-1.5 text-xs">
                {skill}
              </Badge>
            ))}
          </div>
          <p className="text-xs text-[#786A70] leading-relaxed pt-2">
            Expertise tags are used by the institutional matching engine to connect students seeking specialized technical advising.
          </p>
        </Card>
      </div>
    </PageEntrance>
  );
}
