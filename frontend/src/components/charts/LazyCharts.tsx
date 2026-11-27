"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/Skeleton";

const ChartFallback = () => <Skeleton className="h-full min-h-[220px] w-full rounded-[16px]" />;

export const LazyStudentProgressBarChart = dynamic(
  () => import("./ChartWidgets").then((m) => m.StudentProgressBarChart),
  { ssr: false, loading: ChartFallback }
);

export const LazySgpaAreaChart = dynamic(
  () => import("./ChartWidgets").then((m) => m.SgpaAreaChart),
  { ssr: false, loading: ChartFallback }
);

export const LazyAttendanceTargetBarChart = dynamic(
  () => import("./ChartWidgets").then((m) => m.AttendanceTargetBarChart),
  { ssr: false, loading: ChartFallback }
);

export const LazyMarksColumnBarChart = dynamic(
  () => import("./ChartWidgets").then((m) => m.MarksColumnBarChart),
  { ssr: false, loading: ChartFallback }
);

export const LazyCohortRiskDonutChart = dynamic(
  () => import("./ChartWidgets").then((m) => m.CohortRiskDonutChart),
  { ssr: false, loading: ChartFallback }
);
