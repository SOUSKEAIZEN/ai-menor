"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Bot,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  MessageSquare,
  Star,
  Video,
} from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import { useDemoStore } from "@/store/demo-state";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, Textarea } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageEntrance } from "@/components/ui/MotionPrimitives";

export default function Mentor() {
  const { mentor, feedback, requestMentorMeeting } = useDemoStore(
    useShallow((s) => ({
      mentor: s.mentor,
      feedback: s.feedback,
      requestMentorMeeting: s.requestMentorMeeting,
    }))
  );
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [scheduleData, setScheduleData] = useState({ date: "", time: "", purpose: "" });

  const handleRequestMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduleData.date || !scheduleData.time || !scheduleData.purpose) return;
    setSubmitting(true);
    try {
      await requestMentorMeeting(scheduleData.date, scheduleData.time, scheduleData.purpose);
      setShowScheduleForm(false);
      setScheduleData({ date: "", time: "", purpose: "" });
      setSubmittedNotice(true);
    } finally {
      setSubmitting(false);
    }
  };

  const initials = mentor.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const latestReview = feedback?.reviews[0];
  const strengths = feedback?.highlights.filter((h) => h.category === "Strength") ?? [];
  const improvements = feedback?.improvementAreas ?? [];

  return (
    <PageEntrance className="space-y-6 pb-8">
      <PageHeader
        eyebrow="Human Mentorship"
        title="My Academic Mentor"
        description="View personalized mentor feedback, strengths, improvement areas, and schedule 1:1 sessions."
        action={
          <Button asChild variant="ai">
            <Link href="/student/ai-mentor">
              <Bot className="w-4 h-4" /> Prepare Meeting with AI
            </Link>
          </Button>
        }
      />

      {submittedNotice && (
        <div className="p-4 rounded-[16px] bg-[#DDF3F0] border border-[#35B6B0]/40 text-[#168F91] flex items-center justify-between gap-3 text-sm font-semibold">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            Meeting request saved! Your mentor has been notified.
          </span>
          <button
            type="button"
            onClick={() => setSubmittedNotice(false)}
            className="text-xs underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-6">
          <Card className="p-6 text-center space-y-5">
            <div className="w-20 h-20 rounded-[20px] bg-gradient-to-br from-[#641E35] to-[#481629] text-white flex items-center justify-center font-bold text-2xl mx-auto shadow-md">
              {initials}
            </div>
            <div>
              <h2 className="text-xl font-bold font-display text-[#30252A]">{mentor.name}</h2>
              <p className="text-sm text-[#786A70] mt-0.5">{mentor.role}</p>
              <Badge variant="secondary" className="mt-2">{mentor.department}</Badge>
            </div>

            <div className="flex gap-2.5">
              <Button className="flex-1" asChild>
                <Link href="/student/ai-mentor">
                  <MessageSquare className="w-4 h-4" /> Prep Message
                </Link>
              </Button>
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => setShowScheduleForm((v) => !v)}
              >
                <Calendar className="w-4 h-4" /> {showScheduleForm ? "Cancel" : "Schedule"}
              </Button>
            </div>

            <div className="text-left space-y-2.5 pt-3 border-t border-[#EADFE2] text-xs text-[#786A70]">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#641E35]" /> {mentor.availability}
              </div>
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-[#168F91]" /> 4.9/5 Advising Rating
              </div>
            </div>
          </Card>

          <Card className="p-6 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#641E35]">
              Areas of Expertise
            </h3>
            <div className="flex flex-wrap gap-2">
              {mentor.expertise.map((exp) => (
                <Badge key={exp} variant="outline">{exp}</Badge>
              ))}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {showScheduleForm && (
            <Card variant="blush" className="p-6 space-y-4">
              <h2 className="text-lg font-bold font-display text-[#481629]">
                Request a 1:1 Meeting
              </h2>
              <form onSubmit={handleRequestMeeting} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#30252A] mb-1.5">Date</label>
                    <Input
                      type="date"
                      required
                      value={scheduleData.date}
                      onChange={(e) => setScheduleData({ ...scheduleData, date: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#30252A] mb-1.5">Time</label>
                    <Input
                      type="time"
                      required
                      value={scheduleData.time}
                      onChange={(e) => setScheduleData({ ...scheduleData, time: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#30252A] mb-1.5">
                    Meeting Purpose
                  </label>
                  <Textarea
                    required
                    value={scheduleData.purpose}
                    onChange={(e) => setScheduleData({ ...scheduleData, purpose: e.target.value })}
                    placeholder="What topics or coursework would you like to review?"
                  />
                </div>
                <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
                  {submitting ? "Submitting..." : "Submit Meeting Request"}
                </Button>
              </form>
            </Card>
          )}

          <Card className="p-6 space-y-4">
            <h2 className="text-lg font-bold font-display text-[#30252A]">Upcoming Meeting</h2>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-[16px] bg-[#FBF8F7] border border-[#EADFE2]">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-[12px] bg-[#DDF3F0] text-[#168F91] flex items-center justify-center shrink-0">
                  <Video className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#30252A]">Semester 6 Advising Check-in</h3>
                  <p className="text-xs text-[#786A70] mt-0.5">{mentor.nextMeeting}</p>
                </div>
              </div>
              <Button size="sm" onClick={() => setShowScheduleForm(true)}>Request Slot</Button>
            </div>
          </Card>

          {/* Individualized Mentor Review, Strengths & Improvement Areas */}
          <Card className="p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold font-display text-[#30252A] flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#641E35]" /> Personalized Performance Review
              </h2>
              {latestReview && (
                <Badge
                  variant={
                    latestReview.riskLevel === "At Risk"
                      ? "danger"
                      : latestReview.riskLevel === "Needs Attention"
                      ? "warning"
                      : "success"
                  }
                >
                  {latestReview.riskLevel}
                </Badge>
              )}
            </div>

            {latestReview ? (
              <div className="space-y-4">
                <div className="p-4 rounded-[14px] bg-[#FBF8F7] border border-[#EADFE2] space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#641E35]">
                    Mentor Remarks ({latestReview.reviewStatus})
                  </p>
                  <p className="text-sm text-[#30252A] leading-relaxed">
                    {latestReview.overallRemarks}
                  </p>
                </div>

                <div className="p-4 rounded-[14px] bg-[#DDF3F0]/60 border border-[#35B6B0]/35 space-y-1.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#168F91]">
                    Recommended Actions
                  </p>
                  <p className="text-sm text-[#30252A]">{latestReview.recommendedActions}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-[14px] bg-[#FBF8F7] border border-[#EADFE2] space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#168F91]">
                      Strengths
                    </p>
                    {strengths.map((s) => (
                      <p key={s.id} className="text-xs text-[#30252A] flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#168F91] shrink-0 mt-0.5" />
                        <span>{s.text}</span>
                      </p>
                    ))}
                  </div>

                  <div className="p-4 rounded-[14px] bg-[#FAEDF0]/70 border border-[#EAC2CE] space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#641E35]">
                      Areas Requiring Improvement
                    </p>
                    {improvements.map((area) => (
                      <div key={area.id} className="text-xs text-[#30252A] flex items-start gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-[#641E35] shrink-0 mt-0.5" />
                        <div>
                          <span className="font-semibold">{area.title}</span>
                          {area.details && <p className="text-[#786A70] mt-0.5">{area.details}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-[#786A70]">No mentor review published yet.</p>
            )}
          </Card>
        </div>
      </div>
    </PageEntrance>
  );
}
