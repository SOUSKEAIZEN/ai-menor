"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Clock, Plus, Search } from "lucide-react";
import { useDemoStore, type TaskStatus } from "@/store/demo-state";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageEntrance } from "@/components/ui/MotionPrimitives";
import { cn } from "@/lib/utils";

export default function Tasks() {
  const tasks = useDemoStore((state) => state.tasks);
  const subjects = useDemoStore((state) => state.subjects);
  const completeTask = useDemoStore((state) => state.completeTask);
  const createTask = useDemoStore((state) => state.createTask);

  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"All" | TaskStatus>("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newSubjectNumericId, setNewSubjectNumericId] = useState<string>("");
  const [newDue, setNewDue] = useState("Friday, 5:00 PM");

  const filtered = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(query.toLowerCase()) ||
      task.subjectName.toLowerCase().includes(query.toLowerCase());
    if (!matchesSearch) return false;
    if (tab === "All") return true;
    return task.status === tab;
  });

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setSaving(true);
    try {
      const selectedId = newSubjectNumericId
        ? Number(newSubjectNumericId)
        : subjects[0]?.numericId ?? null;
      await createTask({
        title: newTitle.trim(),
        subjectNumericId: selectedId,
        dueLabel: newDue,
      });
      setNewTitle("");
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageEntrance className="space-y-6 pb-8">
      <PageHeader
        eyebrow="Assignments & Deadlines"
        title="My Tasks"
        description="Stay ahead of coursework deliverables, lab submissions, and quiz prep."
        action={
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
            <div className="relative sm:w-56">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#786A70]" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tasks..."
                className="pl-10"
              />
            </div>
            <Button onClick={() => setModalOpen(true)}>
              <Plus className="w-4 h-4" /> Create Task
            </Button>
          </div>
        }
      />

      <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar">
        {(["All", "Pending", "In Progress", "Completed", "Overdue"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={cn(
              "px-4 py-2 text-xs font-semibold whitespace-nowrap rounded-[11px] transition-all cursor-pointer",
              tab === item
                ? "bg-[#641E35] text-white"
                : "bg-white border border-[#EADFE2] text-[#786A70] hover:text-[#641E35]"
            )}
          >
            {item}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="w-5 h-5" />}
          title="No tasks match this filter"
          description="Select another status tab or create a new academic task."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((task) => {
            const isDone = task.status === "Completed";
            return (
              <Card
                key={task.id}
                variant="interactive"
                className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 flex-1 min-w-0">
                  <button
                    type="button"
                    aria-label={`Mark ${task.title} complete`}
                    onClick={() => completeTask(task.id)}
                    className={cn(
                      "mt-0.5 w-6 h-6 rounded-[8px] border-2 flex items-center justify-center shrink-0 transition-colors cursor-pointer",
                      isDone
                        ? "bg-[#168F91] border-[#168F91] text-white"
                        : "border-[#EAC2CE] hover:border-[#641E35]"
                    )}
                  >
                    {isDone && <CheckCircle2 className="w-4 h-4" />}
                  </button>

                  <div className="min-w-0 space-y-1.5">
                    <Link
                      href={`/student/tasks/${task.id}`}
                      className={cn(
                        "font-bold font-display text-base text-[#30252A] hover:text-[#641E35] transition-colors block",
                        isDone && "line-through text-[#786A70]"
                      )}
                    >
                      {task.title}
                    </Link>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#786A70]">
                      <Badge variant="outline">{task.subjectId.toUpperCase()}</Badge>
                      <span className="flex items-center gap-1 text-[#641E35] font-medium">
                        <AlertCircle className="w-3.5 h-3.5" /> {task.priority}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {task.due}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-4 md:w-72 shrink-0">
                  <div className="flex-1 md:w-36">
                    <ProgressBar
                      label="Progress"
                      value={task.progress}
                      tone={task.status === "Overdue" ? "maroon" : "turquoise"}
                      showLabel
                    />
                  </div>
                  <Badge
                    variant={
                      task.status === "Completed"
                        ? "success"
                        : task.status === "Overdue"
                        ? "danger"
                        : task.status === "In Progress"
                        ? "ai"
                        : "warning"
                    }
                  >
                    {task.status}
                  </Badge>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Academic Task"
        description="Track a new assignment, reading, or exam prep item."
      >
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#30252A] mb-1.5">Task Title</label>
            <Input
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g., Complete Graph Lab Report"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#30252A] mb-1.5">Subject</label>
              <select
                value={newSubjectNumericId || String(subjects[0]?.numericId ?? "")}
                onChange={(e) => setNewSubjectNumericId(e.target.value)}
                className="w-full h-11 rounded-[13px] border border-[#EADFE2] bg-white px-3 text-sm text-[#30252A]"
              >
                {subjects.map((sub) => (
                  <option key={sub.id} value={String(sub.numericId ?? "")}>
                    {sub.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#30252A] mb-1.5">Due Date</label>
              <Input value={newDue} onChange={(e) => setNewDue(e.target.value)} />
            </div>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Add Task"}
            </Button>
          </div>
        </form>
      </Modal>
    </PageEntrance>
  );
}
