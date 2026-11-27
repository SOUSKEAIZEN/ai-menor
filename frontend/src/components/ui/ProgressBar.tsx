"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ProgressBarProps {
  value: number;
  tone?: "turquoise" | "maroon" | "blush";
  size?: "sm" | "md" | "lg";
  className?: string;
  showLabel?: boolean;
  label?: string;
}

export function ProgressBar({
  value,
  tone = "turquoise",
  size = "md",
  className,
  showLabel = false,
  label,
}: ProgressBarProps) {
  const shouldReduceMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, value));

  const barColors = {
    turquoise: "bg-gradient-to-r from-[#168F91] to-[#35B6B0]",
    maroon: "bg-gradient-to-r from-[#481629] to-[#7B2945]",
    blush: "bg-gradient-to-r from-[#7B2945] to-[#EAC2CE]",
  };

  const trackHeight = {
    sm: "h-1.5",
    md: "h-2",
    lg: "h-3",
  };

  return (
    <div className={cn("w-full", className)}>
      {(showLabel || label) && (
        <div className="flex items-center justify-between text-xs mb-1.5 gap-2">
          {label && <span className="text-[#786A70] font-medium truncate">{label}</span>}
          {showLabel && <span className="font-semibold text-[#30252A] tabular-nums ml-auto">{clamped}%</span>}
        </div>
      )}
      <div
        className={cn(
          "w-full rounded-full bg-[#FAEDF0] border border-[#EADFE2]/70 overflow-hidden",
          trackHeight[size]
        )}
      >
        <motion.div
          initial={shouldReduceMotion ? { width: `${clamped}%` } : { width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
          className={cn("h-full rounded-full", barColors[tone])}
        />
      </div>
    </div>
  );
}
