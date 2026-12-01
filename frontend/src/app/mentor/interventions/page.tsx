"use client";

import React, { useState } from "react";
import { Activity, CheckCircle2, Plus, TrendingUp } from "lucide-react";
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

export default function InterventionsPage() {
  const { mentees, mentorFollowUps, interventionOutcomes, completeFollowUp, hydrateMentorData } =
    useDemoStore(
      useShallow((s) => ({
        mentees: s.mentees,
        mentorFollowUps: s.mentorFollowUps,
        interventionOutcomes: s.interventionOutcomes,
        completeFollowUp: s.completeFollowUp,
        hydrateMentorData: s.hydrateMentorData,
      }))
    );
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedMenteeId, setSelectedMenteeId] = useState("");
  const [planTitle, setPlanTitle] = useState("");
  const [followUpTask, setFollowUpTask] = useState("");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!planTitle.trim()) return;
    setSaving(true);
    try {
      const targetId = selectedMenteeId || mentees[0]?.id;
      if (!targetId) return;
      await mentorApi.createIntervention(targetId, {
        interventionType: "Academic",
        title: planTitle.trim(),
        followUpTask: followUpTask.trim() || planTitle.trim(),
        followUpDue: "Next Week",
      });
      setPlanTitle("");
      setFollowUpTask("");
      setModalOpen(false);
      await hydrateMentorData();
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageEntrance className="space-y-6 pb-8">
      <PageHeader
        eyebrow="Student Support"
        title="Interventions"
        description="Create persistent support interventions and monitor follow-up outcomes across your cohort."
        action={
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4" /> Create Intervention
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold font-display text-[#30252A] flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#641E35]" /> Active Follow-ups
            </h2>
            <Badge variant="secondary">{mentorFollowUps.length} Total</Badge>
          </div>

          <div className="space-y-3">
            {mentorFollowUps.map((f) => (
              <div
                key={f.id}
                className="p-4 rounded-[14px] bg-[#FAEDF0]/65 border border-[#EAC2CE] flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-semibold text-sm text-[#30252A]">
                    {f.menteeName} — {f.task}
                  </p>
                  <p className="text-xs text-[#786A70] mt-0.5">Due: {f.dueDate}</p>
                </div>
                <Button
                  variant={f.status === "Completed" ? "ai" : "secondary"}
                  size="sm"
                  disabled={f.status === "Completed"}
                  onClick={() => completeFollowUp(f.id)}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {f.status === "Completed" ? "Done" : "Complete"}
                </Button>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="text-lg font-bold font-display text-[#30252A] flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#168F91]" /> Recorded Outcomes
          </h2>
          <div className="space-y-3">
            {interventionOutcomes.map((o) => (
              <div key={o.id} className="p-4 rounded-[14px] bg-[#FBF8F7] border border-[#EADFE2] space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-[#30252A]">{o.menteeName}</span>
                  <Badge variant={o.status === "Positive" ? "success" : "outline"}>{o.status}</Badge>
                </div>
                <p className="text-xs text-[#786A70]">{o.intervention} • {o.date}</p>
                <p className="text-xs font-semibold text-[#168F91]">{o.outcome}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Student Intervention"
        description="Assign tutoring, academic check-ins, or targeted follow-up support."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#30252A] mb-1.5">Select Student</label>
            <select
              value={selectedMenteeId || mentees[0]?.id || ""}
              onChange={(e) => setSelectedMenteeId(e.target.value)}
              className="w-full h-11 rounded-[13px] border border-[#EADFE2] bg-white px-3 text-sm text-[#30252A]"
            >
              {mentees.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.status})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#30252A] mb-1.5">Intervention Title</label>
            <Input
              required
              value={planTitle}
              onChange={(e) => setPlanTitle(e.target.value)}
              placeholder="e.g., Assign Peer Tutor for Distributed Systems"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#30252A] mb-1.5">Follow-up Task</label>
            <Input
              value={followUpTask}
              onChange={(e) => setFollowUpTask(e.target.value)}
              placeholder="e.g., Review attendance improvement by Friday"
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Create Plan"}
            </Button>
          </div>
        </form>
      </Modal>
    </PageEntrance>
  );
}
