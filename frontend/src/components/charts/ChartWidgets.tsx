"use client";

import React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const TOOLTIP_STYLE = {
  backgroundColor: "#FFFFFF",
  borderColor: "#EADFE2",
  borderRadius: "12px",
  fontSize: "12px",
  color: "#30252A",
};

export function StudentProgressBarChart({
  data,
}: {
  data: { name: string; fullName?: string; progress: number; attendance: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#EADFE2" vertical={false} />
        <XAxis dataKey="name" stroke="#786A70" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis domain={[0, 100]} stroke="#786A70" fontSize={12} tickLine={false} axisLine={false} />
        <Tooltip cursor={{ fill: "#FAEDF0" }} contentStyle={TOOLTIP_STYLE} />
        <Bar dataKey="progress" name="Progress %" fill="#641E35" radius={[6, 6, 0, 0]} maxBarSize={28} />
        <Bar dataKey="attendance" name="Attendance %" fill="#35B6B0" radius={[6, 6, 0, 0]} maxBarSize={28} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function SgpaAreaChart({
  data,
  xKey,
  yKey,
  seriesName = "SGPA",
  gradientId = "sgpaGrad",
}: {
  data: Record<string, unknown>[];
  xKey: string;
  yKey: string;
  seriesName?: string;
  gradientId?: string;
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#168F91" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#168F91" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#EADFE2" vertical={false} />
        <XAxis dataKey={xKey} stroke="#786A70" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis domain={[0, 10]} stroke="#786A70" fontSize={12} tickLine={false} axisLine={false} />
        <Tooltip contentStyle={TOOLTIP_STYLE} />
        <Area
          type="monotone"
          dataKey={yKey}
          name={seriesName}
          stroke="#168F91"
          strokeWidth={2.5}
          fill={`url(#${gradientId})`}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function AttendanceTargetBarChart({
  data,
  target = 85,
}: {
  data: { code: string; attendance: number }[];
  target?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#EADFE2" vertical={false} />
        <XAxis dataKey="code" stroke="#786A70" fontSize={12} tickLine={false} axisLine={false} />
        <YAxis domain={[0, 100]} stroke="#786A70" fontSize={12} tickLine={false} axisLine={false} />
        <Tooltip cursor={{ fill: "#FAEDF0" }} contentStyle={TOOLTIP_STYLE} />
        <ReferenceLine y={target} stroke="#641E35" strokeDasharray="4 4" />
        <Bar dataKey="attendance" name="Attendance %" fill="#35B6B0" radius={[8, 8, 0, 0]} maxBarSize={38} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function MarksColumnBarChart({
  data,
  xKey,
  yKey,
  seriesName = "Avg Marks (%)",
  radius = 6,
}: {
  data: Record<string, unknown>[];
  xKey: string;
  yKey: string;
  seriesName?: string;
  radius?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#EADFE2" vertical={false} />
        <XAxis dataKey={xKey} stroke="#786A70" fontSize={11} tickLine={false} axisLine={false} />
        <YAxis domain={[0, 100]} stroke="#786A70" fontSize={12} tickLine={false} axisLine={false} />
        <Tooltip cursor={{ fill: "#FAEDF0" }} contentStyle={TOOLTIP_STYLE} />
        <Bar dataKey={yKey} name={seriesName} fill="#641E35" radius={[radius, radius, 0, 0]} maxBarSize={36} />
      </BarChart>
    </ResponsiveContainer>
  );
}

const RISK_COLORS: Record<string, string> = {
  Excelling: "#168F91",
  "On Track": "#35B6B0",
  "Needs Attention": "#7B2945",
  "At Risk": "#481629",
};

export function CohortRiskDonutChart({
  data,
}: {
  data: { name: string; count: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          dataKey="count"
          nameKey="name"
          innerRadius={48}
          outerRadius={78}
          paddingAngle={4}
        >
          {data.map((entry) => (
            <Cell key={entry.name} fill={RISK_COLORS[entry.name] || "#641E35"} />
          ))}
        </Pie>
        <Tooltip contentStyle={TOOLTIP_STYLE} />
      </PieChart>
    </ResponsiveContainer>
  );
}
