"use client";

import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { XAIFactor } from "@/lib/types";

interface DecisionRadarChartProps {
  factors: XAIFactor[];
  decision: string;
}

/**
 * DecisionRadarChart — renders a radar/spider chart visualizing
 * the multi-dimensional XAI factor weights for a single transaction.
 *
 * Each axis = one explanatory variable (e.g. Location Risk).
 * The filled area shows the AI's "risk surface" for this transaction.
 */
export function DecisionRadarChart({
  factors,
  decision,
}: DecisionRadarChartProps) {
  // Recharts expects { subject, value } shape
  const chartData = factors.map((f) => ({
    subject: f.label,
    value: f.weight,
    fullMark: 100,
  }));

  // Pick radar fill color based on decision
  const radarColor =
    decision === "blocked"
      ? "#ef4444"
      : decision === "flagged"
      ? "#f59e0b"
      : decision === "review"
      ? "#3b82f6"
      : "#10b981";

  return (
    <ResponsiveContainer width="100%" height={220}>
      <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
        <PolarGrid stroke="#334155" />
        <PolarAngleAxis
          dataKey="subject"
          tick={{ fill: "#94a3b8", fontSize: 10 }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "#1e293b",
            border: "1px solid #334155",
            borderRadius: "8px",
            color: "#f1f5f9",
            fontSize: "12px",
          }}
          formatter={(value: number) => [`${value}%`, "Weight"]}
        />
        <Radar
          name="Risk Weight"
          dataKey="value"
          stroke={radarColor}
          fill={radarColor}
          fillOpacity={0.25}
          strokeWidth={2}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}
