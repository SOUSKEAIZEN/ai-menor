"use client";

import React, { use } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Circle, Target } from "lucide-react";
import { useDemoStore } from "@/store/demo-state";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { PageEntrance } from "@/components/ui/MotionPrimitives";
import { cn } from "@/lib/utils";

export default function GoalDetail({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const goalId = parseInt(unwrappedParams.id, 10);
  const goals = useDemoStore((state) => state.goals);
  const tasks = useDemoStore((state) => state.tasks);
  const toggleGoalMilestone = useDemoStore((state) => state.toggleGoalMilestone);

  const goal = goals.find((g) => g.id === goalId);

  if (!goal) {
    return (
      <div className="max-w-4xl mx-auto py-12 text-center space-y-4">
        <h1 className="text-2xl font-bold font-display text-[#481629]">Goal Not Found</h1>
        <Link href="/student/goals" className="text-sm font-semibold text-[#641E35] hover:underline">
          &larr; Back to Goals
        </Link>
      </div>
    );
  }

  const linkedTasks = tasks.filter((t) => goal.relatedTasks.includes(t.id));

  return (
    <PageEntrance className="space-y-6 max-w-5xl mx-auto pb-8">
      <Link
        href="/student/goals"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#786A70] hover:text-[#641E35] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Goals
      </Link>

      <Card variant="blush" className="p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-[14px] bg-white border border-[#EAC2CE] text-[#641E35] flex items-center justify-center shrink-0">
              <Target className="w-6 h-6" />
            </div>
            <div>
              <Badge variant="secondary" className="mb-2">{goal.skill}</Badge>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-[#481629]">
                {goal.title}
              </h1>
              <p className="text-sm text-[#30252A]/80 mt-1">{goal.description}</p>
            </div>
          </div>

          <div className="flex md:flex-col items-center md:items-end justify-between gap-2 shrink-0">
            <Badge variant={goal.status === "Completed" ? "success" : "ai"}>{goal.status}</Badge>
            <span className="text-xs font-medium text-[#786A70]">Deadline: {goal.deadline}</span>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-[#EAC2CE]/70">
          <ProgressBar label="Overall Goal Completion" value={goal.progress} tone="turquoise" size="lg" showLabel />
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-6 space-y-4">
          <h2 className="text-lg font-bold font-display text-[#30252A]">Milestones</h2>
          <div className="space-y-3">
            {goal.milestones.map((milestone) => (
              <button
                key={milestone.id}
                type="button"
                onClick={() => toggleGoalMilestone(goal.id, milestone.id)}
                className={cn(
                  "w-full text-left p-4 rounded-[14px] border flex items-center justify-between gap-3 transition-all cursor-pointer",
                  milestone.completed
                    ? "bg-[#DDF3F0]/60 border-[#35B6B0]/40"
                    : "bg-[#FBF8F7] border-[#EADFE2] hover:border-[#641E35]/40"
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {milestone.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-[#168F91] shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-[#786A70] shrink-0" />
                  )}
                  <span
                    className={cn(
                      "text-sm font-medium",
                      milestone.completed ? "line-through text-[#786A70]" : "text-[#30252A]"
                    )}
                  >
                    {milestone.title}
                  </span>
                </div>
                <Badge variant={milestone.completed ? "success" : "outline"}>
                  {milestone.completed ? "Done" : "Pending"}
                </Badge>
              </button>
            ))}
          </div>
        </Card>

        <Card className="p-6 space-y-4 h-fit">
          <h2 className="text-lg font-bold font-display text-[#30252A]">Related Tasks</h2>
          {linkedTasks.length === 0 ? (
            <p className="text-sm text-[#786A70]">No linked assignments yet.</p>
          ) : (
            <div className="space-y-2.5">
              {linkedTasks.map((t) => (
                <Link
                  key={t.id}
                  href={`/student/tasks/${t.id}`}
                  className="block p-3.5 rounded-[13px] bg-[#FBF8F7] border border-[#EADFE2] hover:border-[#641E35]/40 transition-colors"
                >
                  <p className="text-sm font-semibold text-[#30252A]">{t.title}</p>
                  <p className="text-xs text-[#786A70] mt-1">
                    {t.subjectName} • {t.status}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>
    </PageEntrance>
  );
}
