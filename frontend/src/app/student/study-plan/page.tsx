"use client";

import React, { useState } from "react";
import { BookOpen, CheckCircle2, Clock, Plus } from "lucide-react";
import { useDemoStore } from "@/store/demo-state";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageEntrance } from "@/components/ui/MotionPrimitives";
import { cn } from "@/lib/utils";

export default function StudyPlan() {
  const studySessions = useDemoStore((state) => state.studySessions);
  const subjects = useDemoStore((state) => state.subjects);
  const completeStudySession = useDemoStore((state) => state.completeStudySession);
  const createStudySession = useDemoStore((state) => state.createStudySession);

  const [dateFilter, setDateFilter] = useState<"All" | "Today" | "This Week" | "Completed">("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activity, setActivity] = useState("");
  const [subjectNumericId, setSubjectNumericId] = useState("");
  const [time, setTime] = useState("4:00 PM - 5:00 PM");
  const [duration, setDuration] = useState("1 hour");

  const filteredSessions = studySessions.filter((s) => {
    if (dateFilter === "All") return true;
    if (dateFilter === "Completed") return s.status === "Completed";
    return s.date === dateFilter;
  });

  const handleAddSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activity.trim()) return;
    setSaving(true);
    try {
      const targetSubjectId = subjectNumericId
        ? Number(subjectNumericId)
        : subjects[0]?.numericId ?? null;
      await createStudySession({
        subjectNumericId: targetSubjectId,
        sessionTime: time,
        duration,
        activity: activity.trim(),
      });
      setActivity("");
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageEntrance className="space-y-6 pb-8">
      <PageHeader
        eyebrow="Adaptive Schedule"
        title="My Study Plan"
        description="Structured study blocks persisted in PostgreSQL and prioritized around deadlines."
        action={
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4" /> Create Session
          </Button>
        }
      />

      <div className="flex flex-wrap gap-2">
        {(["All", "Today", "This Week", "Completed"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setDateFilter(tab)}
            className={cn(
              "px-4 py-2 rounded-[12px] text-xs font-semibold transition-all cursor-pointer",
              dateFilter === tab
                ? "bg-[#641E35] text-white"
                : "bg-white border border-[#EADFE2] text-[#786A70] hover:text-[#641E35]"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      <Card className="p-5 sm:p-7 relative">
        <div className="space-y-6">
          {filteredSessions.map((session) => {
            const isCompleted = session.status === "Completed";
            return (
              <div key={session.id} className="flex flex-col md:flex-row gap-4 md:gap-6">
                <div className="md:w-36 shrink-0 pt-1">
                  <p className="text-sm font-bold text-[#481629]">{session.time}</p>
                  <p className="text-xs text-[#786A70] mt-0.5">{session.duration} • {session.date}</p>
                </div>

                <div
                  className={cn(
                    "flex-1 p-5 rounded-[18px] border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors",
                    isCompleted
                      ? "bg-[#DDF3F0]/55 border-[#35B6B0]/40"
                      : "bg-[#FBF8F7] border-[#EADFE2]"
                  )}
                >
                  <div className="space-y-2.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold font-display text-base text-[#30252A]">
                        {session.activity}
                      </h3>
                      <Badge variant={isCompleted ? "success" : "secondary"}>
                        {session.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-[#786A70] flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5 text-[#641E35]" /> {session.subjectName}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#168F91]" /> {session.duration}
                      </span>
                    </p>
                    <div className="p-3 rounded-[12px] bg-white border border-[#EADFE2] text-xs text-[#786A70]">
                      <span className="font-semibold text-[#30252A]">AI Reason: </span>
                      {session.reason}
                    </div>
                  </div>

                  <Button
                    variant={isCompleted ? "accent" : "outline"}
                    size="sm"
                    disabled={isCompleted}
                    onClick={() => completeStudySession(session.id)}
                    className="shrink-0"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {isCompleted ? "Completed" : "Mark Complete"}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Schedule Study Session"
        description="Add a dedicated study block to your daily timeline."
      >
        <form onSubmit={handleAddSession} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#30252A] mb-1.5">Activity</label>
            <Input
              required
              value={activity}
              onChange={(e) => setActivity(e.target.value)}
              placeholder="e.g., Practice Raft Leader Election"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#30252A] mb-1.5">Subject</label>
            <select
              value={subjectNumericId || String(subjects[0]?.numericId ?? "")}
              onChange={(e) => setSubjectNumericId(e.target.value)}
              className="w-full h-11 rounded-[13px] border border-[#EADFE2] bg-white px-3 text-sm text-[#30252A]"
            >
              {subjects.map((sub) => (
                <option key={sub.id} value={String(sub.numericId ?? "")}>
                  {sub.name} ({sub.code})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#30252A] mb-1.5">Time Slot</label>
              <Input value={time} onChange={(e) => setTime(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#30252A] mb-1.5">Duration</label>
              <Input value={duration} onChange={(e) => setDuration(e.target.value)} />
            </div>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Add Session"}
            </Button>
          </div>
        </form>
      </Modal>
    </PageEntrance>
  );
}
