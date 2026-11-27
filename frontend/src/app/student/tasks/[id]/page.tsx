"use client";

import React, { use } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, CheckCircle2, Clock } from "lucide-react";
import { useDemoStore } from "@/store/demo-state";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { PageEntrance } from "@/components/ui/MotionPrimitives";
import { cn } from "@/lib/utils";

export default function TaskDetail({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const taskId = parseInt(unwrappedParams.id, 10);
  const tasks = useDemoStore((state) => state.tasks);
  const completeTask = useDemoStore((state) => state.completeTask);
  const updateTaskProgress = useDemoStore((state) => state.updateTaskProgress);

  const task = tasks.find((t) => t.id === taskId);

  if (!task) {
    return (
      <div className="max-w-4xl mx-auto py-12 text-center space-y-4">
        <h1 className="text-2xl font-bold font-display text-[#481629]">Task Not Found</h1>
        <Link href="/student/tasks" className="text-sm font-semibold text-[#641E35] hover:underline">
          &larr; Back to Tasks
        </Link>
      </div>
    );
  }

  return (
    <PageEntrance className="space-y-6 max-w-4xl mx-auto pb-8">
      <Link
        href="/student/tasks"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#786A70] hover:text-[#641E35] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Tasks
      </Link>

      <Card variant="blush" className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href={`/student/subjects/${task.subjectId}`}
            className="text-xs font-semibold text-[#168F91] hover:underline"
          >
            {task.subjectName} ({task.subjectId.toUpperCase()})
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-[#481629] mt-1">
            {task.title}
          </h1>
        </div>
        <Button
          variant={task.status === "Completed" ? "accent" : "primary"}
          disabled={task.status === "Completed"}
          onClick={() => completeTask(task.id)}
        >
          <CheckCircle2 className="w-4 h-4" />
          {task.status === "Completed" ? "Completed" : "Mark as Completed"}
        </Button>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="flex items-center gap-2 text-xs text-[#786A70] mb-1.5">
            <Clock className="w-4 h-4 text-[#641E35]" /> Due Date
          </div>
          <p className="font-bold text-sm text-[#30252A]">{task.due}</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2 text-xs text-[#786A70] mb-1.5">
            <AlertCircle className="w-4 h-4 text-[#641E35]" /> Priority
          </div>
          <Badge variant={task.priority === "High" ? "danger" : "secondary"}>{task.priority}</Badge>
        </Card>

        <Card className="p-5">
          <div className="text-xs text-[#786A70] mb-1.5">Current Status</div>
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
        </Card>
      </div>

      <Card className="p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold font-display text-[#30252A]">Task Progress</h2>
          <span className="text-xs text-[#786A70]">
            Estimated effort: <span className="font-semibold text-[#30252A]">{task.effort}</span>
          </span>
        </div>

        <ProgressBar
          label="Completion"
          value={task.progress}
          tone={task.status === "Overdue" ? "maroon" : "turquoise"}
          size="lg"
          showLabel
        />

        <div className="pt-2">
          <p className="text-xs font-semibold text-[#786A70] mb-2">Quick Update Progress</p>
          <div className="flex flex-wrap gap-2">
            {[25, 50, 75, 100].map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => updateTaskProgress(task.id, pct)}
                className={cn(
                  "px-3.5 py-1.5 rounded-[10px] text-xs font-semibold border transition-colors cursor-pointer",
                  task.progress === pct
                    ? "bg-[#641E35] text-white border-[#641E35]"
                    : "bg-[#FBF8F7] text-[#30252A] border-[#EADFE2] hover:border-[#641E35]"
                )}
              >
                {pct}%
              </button>
            ))}
          </div>
        </div>
      </Card>
    </PageEntrance>
  );
}
