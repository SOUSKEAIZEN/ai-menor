"use client";

import React, { useState } from "react";
import { Calendar, Clock, MapPin, Plus, Video } from "lucide-react";
import { mentorApi } from "@/lib/portal-api";
import { useShallow } from "zustand/react/shallow";
import { useDemoStore } from "@/store/demo-state";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageEntrance } from "@/components/ui/MotionPrimitives";

export default function MeetingsPage() {
  const { mentorMeetings, mentees, hydrateMentorData } = useDemoStore(
    useShallow((s) => ({
      mentorMeetings: s.mentorMeetings,
      mentees: s.mentees,
      hydrateMentorData: s.hydrateMentorData,
    }))
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [studentId, setStudentId] = useState("");
  const [purpose, setPurpose] = useState("");
  const [date, setDate] = useState("Friday");
  const [time, setTime] = useState("3:00 PM");

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!purpose.trim()) return;
    setSaving(true);
    try {
      const targetId = Number(studentId || mentees[0]?.id);
      if (!targetId) return;
      await mentorApi.createMeeting({
        studentId: targetId,
        meetingDate: date,
        meetingTime: time,
        meetingType: "Online",
        location: "Google Meet",
        purpose: purpose.trim(),
      });
      setPurpose("");
      setModalOpen(false);
      await hydrateMentorData();
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageEntrance className="space-y-6 pb-8">
      <PageHeader
        eyebrow="Advising Calendar"
        title="Meetings"
        description="Coordinate 1:1 advising sessions, campus office hours, and intervention check-ins."
        action={
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4" /> Schedule Meeting
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mentorMeetings.map((mtg) => (
          <Card key={mtg.id} variant="interactive" className="p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Badge variant={mtg.date === "Today" ? "default" : "secondary"}>{mtg.date}</Badge>
                <Badge variant="ai">{mtg.status}</Badge>
              </div>
              <div>
                <h3 className="font-bold font-display text-lg text-[#30252A]">
                  1:1 with {mtg.menteeName}
                </h3>
                <p className="text-sm text-[#786A70] mt-0.5">{mtg.purpose}</p>
              </div>
              <div className="space-y-1.5 text-xs text-[#786A70] pt-2 border-t border-[#EADFE2]">
                <p className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-[#641E35]" /> {mtg.time}
                </p>
                <p className="flex items-center gap-2">
                  {mtg.type === "Online" ? (
                    <Video className="w-3.5 h-3.5 text-[#168F91]" />
                  ) : (
                    <MapPin className="w-3.5 h-3.5 text-[#641E35]" />
                  )}
                  {mtg.location}
                </p>
              </div>
            </div>
            <Button variant={mtg.type === "Online" ? "ai" : "secondary"} size="sm" className="w-full">
              <Calendar className="w-3.5 h-3.5" /> {mtg.type === "Online" ? "Join Video Room" : "View Agenda"}
            </Button>
          </Card>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Schedule 1:1 Meeting"
        description="Book a mentoring session persisted in PostgreSQL."
      >
        <form onSubmit={handleSchedule} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#30252A] mb-1.5">Student</label>
            <select
              value={studentId || mentees[0]?.id || ""}
              onChange={(e) => setStudentId(e.target.value)}
              className="w-full h-11 rounded-[13px] border border-[#EADFE2] bg-white px-3 text-sm text-[#30252A]"
            >
              {mentees.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#30252A] mb-1.5">Purpose</label>
            <Input
              required
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="e.g., Midterm Academic Review"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#30252A] mb-1.5">Day</label>
              <Input value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#30252A] mb-1.5">Time</label>
              <Input value={time} onChange={(e) => setTime(e.target.value)} />
            </div>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Scheduling..." : "Confirm Meeting"}
            </Button>
          </div>
        </form>
      </Modal>
    </PageEntrance>
  );
}
