"use client";

import React from "react";
import { Award, Book, Mail, MapPin, Target, Trophy } from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import { useDemoStore } from "@/store/demo-state";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageEntrance } from "@/components/ui/MotionPrimitives";

export default function Profile() {
  const { user, subjects, achievements, mentor } = useDemoStore(
    useShallow((s) => ({
      user: s.user,
      subjects: s.subjects,
      achievements: s.achievements,
      mentor: s.mentor,
    }))
  );

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <PageEntrance className="space-y-6 max-w-4xl mx-auto pb-8">
      <PageHeader
        eyebrow="Student Account"
        title="Academic Profile"
        description="Your personal academic summary, assigned mentor, and enrolled coursework standing."
      />

      <Card variant="blush" className="p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
        <div className="w-24 h-24 rounded-[22px] bg-gradient-to-br from-[#641E35] to-[#481629] text-white flex items-center justify-center font-extrabold font-display text-3xl shadow-md shrink-0">
          {initials || "ST"}
        </div>
        <div className="text-center sm:text-left space-y-2">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h2 className="text-2xl font-bold font-display text-[#481629]">{user.name}</h2>
            <Badge variant="ai">Attendance {user.overallAttendance}%</Badge>
            {user.studentCode && <Badge variant="outline">{user.studentCode}</Badge>}
          </div>
          <p className="text-sm text-[#30252A]/80">
            {user.course} {user.branch} • Semester {user.currentSemester}
          </p>
          <p className="text-xs font-semibold text-[#641E35]">
            Assigned Mentor: {mentor.name}
          </p>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card className="p-6 space-y-4">
          <h3 className="text-base font-bold font-display text-[#30252A]">Personal Info</h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3 p-3 rounded-[12px] bg-[#FBF8F7] border border-[#EADFE2]">
              <Mail className="w-4 h-4 text-[#641E35]" />
              <span className="text-[#30252A]">{user.email}</span>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-[12px] bg-[#FBF8F7] border border-[#EADFE2]">
              <MapPin className="w-4 h-4 text-[#641E35]" />
              <span className="text-[#30252A]">Login ID: {user.loginId}</span>
            </div>
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <h3 className="text-base font-bold font-display text-[#30252A]">Academic Info</h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between p-3 rounded-[12px] bg-[#FBF8F7] border border-[#EADFE2]">
              <span className="flex items-center gap-2.5 text-[#786A70]">
                <Award className="w-4 h-4 text-[#168F91]" /> CGPA
              </span>
              <span className="font-bold text-[#30252A]">{user.gpa}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-[12px] bg-[#FBF8F7] border border-[#EADFE2]">
              <span className="flex items-center gap-2.5 text-[#786A70]">
                <Book className="w-4 h-4 text-[#641E35]" /> Subjects Passed
              </span>
              <span className="font-bold text-[#30252A]">{user.subjectsPassed}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-[12px] bg-[#FBF8F7] border border-[#EADFE2]">
              <span className="flex items-center gap-2.5 text-[#786A70]">
                <Target className="w-4 h-4 text-[#168F91]" /> Goals Achieved
              </span>
              <span className="font-bold text-[#30252A]">{user.goalsAchieved}</span>
            </div>
          </div>
        </Card>
      </div>

      {achievements.length > 0 && (
        <Card className="p-6 space-y-3">
          <h3 className="text-base font-bold font-display text-[#30252A] flex items-center gap-2">
            <Trophy className="w-4 h-4 text-[#168F91]" /> Achievements
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {achievements.map((a) => (
              <div key={a.id} className="p-4 rounded-[14px] bg-[#DDF3F0]/55 border border-[#35B6B0]/30">
                <p className="font-bold text-sm text-[#30252A]">{a.title}</p>
                <p className="text-xs text-[#168F91] mt-0.5">{a.category}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card className="p-6 space-y-4">
        <h3 className="text-base font-bold font-display text-[#30252A]">Current Semester Subjects</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {subjects.map((sub) => (
            <div key={sub.id} className="p-4 rounded-[14px] bg-[#FBF8F7] border border-[#EADFE2] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm text-[#30252A]">{sub.name}</span>
                <span className="text-xs font-medium text-[#786A70]">{sub.code}</span>
              </div>
              <ProgressBar value={sub.progress} tone="turquoise" showLabel />
            </div>
          ))}
        </div>
      </Card>
    </PageEntrance>
  );
}
