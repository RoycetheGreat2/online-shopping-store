"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { AdminProductSalesChartPayload } from "@/server/services/order.service";

const STROKES = ["#D4AF37", "#7CB9E8", "#98D8AA", "#E8A0BF", "#C4B5FD", "#FBBF24", "#34D399"];

function formatTick(isoDay: string): string {
  const parts = isoDay.split("-").map(Number);
  const y = parts[0] ?? 1970;
  const m = parts[1] ?? 1;
  const d = parts[2] ?? 1;
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

type Props = {
  payload: AdminProductSalesChartPayload;
};

export function ProductSalesChart({ payload }: Props) {
  if (payload.emptyCatalog) {
    return (
      <p className="rounded-xl border border-white/10 bg-[#111] px-5 py-8 text-sm text-white/50">
        No published products to chart. Add products in Inventory first.
      </p>
    );
  }

  return (
    <div className="w-full rounded-2xl border border-white/10 bg-[#111] p-4 md:p-6">
      <div className="h-[min(420px,70vh)] w-full min-h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={payload.rows} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fill: "rgba(255,255,255,0.45)", fontSize: 11 }}
              tickFormatter={formatTick}
              minTickGap={24}
            />
            <YAxis
              tick={{ fill: "rgba(255,255,255,0.45)", fontSize: 11 }}
              allowDecimals={false}
              width={40}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#141414",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: "12px",
              }}
              labelStyle={{ color: "rgba(255,255,255,0.75)" }}
              itemStyle={{ color: "rgba(255,255,255,0.9)" }}
              formatter={(value: number, name: string) => [`${value} units`, name]}
              labelFormatter={formatTick}
            />
            <Legend
              wrapperStyle={{ paddingTop: 16 }}
              formatter={(value) => <span className="text-white/80">{value}</span>}
            />
            {payload.series.map((s, i) => (
              <Line
                key={s.id}
                type="monotone"
                dataKey={s.dataKey}
                name={s.title}
                stroke={STROKES[i % STROKES.length]}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-3 text-xs text-white/35">
        Range: {payload.range.from} → {payload.range.to} (UTC days)
      </p>
    </div>
  );
}
