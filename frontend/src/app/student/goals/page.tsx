"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Plus, Target } from "lucide-react";
import { useDemoStore } from "@/store/demo-state";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageEntrance } from "@/components/ui/MotionPrimitives";
import { cn } from "@/lib/utils";

export default function Goals() {
  const goals = useDemoStore((state) => state.goals);
  const createGoal = useDemoStore((state) => state.createGoal);
  const [filter, setFilter] = useState<"All" | "Active" | "Completed">("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [skill, setSkill] = useState("");
  const [deadline, setDeadline] = useState("");
  const [description, setDescription] = useState("");

  const filteredGoals =
    filter === "All" ? goals : goals.filter((g) => g.status === filter);

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await createGoal({
        title: title.trim(),
        description: description.trim() || "Personal semester learning milestone.",
        skill: skill.trim() || "Academic Growth",
        deadline: deadline.trim() || "End of Semester",
      });
      setTitle("");
      setSkill("");
      setDeadline("");
      setDescription("");
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageEntrance className="space-y-6 pb-8">
      <PageHeader
        eyebrow="Academic Objectives"
        title="My Learning Goals"
        description="Break semester outcomes into measurable milestones and persist progress in PostgreSQL."
        action={
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4" /> Create Goal
          </Button>
        }
      />

      <div className="flex flex-wrap gap-2">
        {(["All", "Active", "Completed"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={cn(
              "px-4 py-2 rounded-[12px] text-xs font-semibold transition-all cursor-pointer",
              filter === tab
                ? "bg-[#641E35] text-white"
                : "bg-white border border-[#EADFE2] text-[#786A70] hover:text-[#641E35]"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredGoals.map((goal) => (
          <Link key={goal.id} href={`/student/goals/${goal.id}`} className="block">
            <Card variant="interactive" className="p-6 h-full flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="w-11 h-11 rounded-[12px] bg-[#FAEDF0] border border-[#EAC2CE] text-[#641E35] flex items-center justify-center">
                    <Target className="w-5 h-5" />
                  </div>
                  <Badge variant={goal.status === "Completed" ? "success" : "ai"}>
                    {goal.status}
                  </Badge>
                </div>
                <h3 className="text-lg font-bold font-display text-[#30252A] mb-1.5">
                  {goal.title}
                </h3>
                <p className="text-sm text-[#786A70] line-clamp-2">{goal.description}</p>
              </div>

              <div className="space-y-3 pt-2 border-t border-[#EADFE2]">
                <div className="flex items-center justify-between text-xs text-[#786A70]">
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#168F91]" />
                    {goal.milestones.filter((m) => m.completed).length}/{goal.milestones.length} Milestones
                  </span>
                  <span>Due {goal.deadline}</span>
                </div>
                <ProgressBar label="Progress" value={goal.progress} tone="turquoise" showLabel />
                <p className="text-xs font-semibold text-[#641E35] flex items-center gap-1 pt-1">
                  View Milestones <ArrowRight className="w-3.5 h-3.5" />
                </p>
              </div>
            </Card>
          </Link>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Learning Goal"
        description="Define a focused semester target to monitor alongside your coursework."
      >
        <form onSubmit={handleCreateGoal} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#30252A] mb-1.5">Goal Title</label>
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Master Distributed Consensus"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#30252A] mb-1.5">Skill Area</label>
              <Input
                value={skill}
                onChange={(e) => setSkill(e.target.value)}
                placeholder="Systems Architecture"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#30252A] mb-1.5">Target Deadline</label>
              <Input
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                placeholder="End of Semester"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#30252A] mb-1.5">Description</label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Outline key outcomes you want to achieve..."
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Goal"}
            </Button>
          </div>
        </form>
      </Modal>
    </PageEntrance>
  );
}
