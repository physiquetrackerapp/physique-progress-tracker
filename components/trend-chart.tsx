"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";

export type TrendPoint = {
  date: string;
  waistCm?: number | null;
  shoulderToWaist?: number | null;
  armToWaist?: number | null;
};

export function TrendChart({ data }: { data: TrendPoint[] }) {
  if (data.length < 2) {
    return (
      <p className="text-sm text-foreground/60">
        Log at least two check-ins to see your trend chart.
      </p>
    );
  }

  return (
    <div className="h-72 w-full font-mono text-foreground/50">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="2 4" stroke="var(--border)" />
          <XAxis dataKey="date" tick={{ fontSize: 11, fill: "currentColor" }} />
          <YAxis tick={{ fontSize: 11, fill: "currentColor" }} />
          <Tooltip
            contentStyle={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: 6,
              fontFamily: "var(--font-mono)",
              fontSize: 12,
            }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Line
            type="monotone"
            dataKey="waistCm"
            name="Waist (cm)"
            stroke="var(--accent)"
            strokeWidth={2}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="shoulderToWaist"
            name="Shoulder:Waist"
            stroke="var(--positive)"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
