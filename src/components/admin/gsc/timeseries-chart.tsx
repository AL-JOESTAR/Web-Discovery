"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { GscPoint } from "@/lib/gsc-data";
import { fmtDateShort, fmtInt, fmtPct, fmtPos } from "./format";

type TipProps = {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: GscPoint }>;
};

function GscTooltip({ active, payload }: TipProps) {
  const p = payload?.[0]?.payload;
  if (!active || !p) return null;
  return (
    <div className="rounded-control border border-line bg-surface px-3 py-2 text-xs shadow-sm">
      <p className="font-semibold text-foreground">{fmtDateShort(p.date)}</p>
      <dl className="mt-1 grid grid-cols-[auto_auto] gap-x-3 text-muted">
        <dt>Klik</dt>
        <dd className="text-right font-medium text-foreground">
          {fmtInt(p.clicks)}
        </dd>
        <dt>Impression</dt>
        <dd className="text-right font-medium text-foreground">
          {fmtInt(p.impressions)}
        </dd>
        <dt>CTR</dt>
        <dd className="text-right font-medium text-foreground">
          {fmtPct(p.ctr)}
        </dd>
        <dt>Posisi</dt>
        <dd className="text-right font-medium text-foreground">
          {fmtPos(p.position)}
        </dd>
      </dl>
    </div>
  );
}

export function TimeseriesChart({ points }: { points: GscPoint[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={points}
          margin={{ top: 8, right: 8, left: -8, bottom: 0 }}
        >
          <defs>
            <linearGradient id="gscClicks" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.3} />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gscImpressions" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--muted)" stopOpacity={0.22} />
              <stop offset="100%" stopColor="var(--muted)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            stroke="var(--line)"
            strokeDasharray="3 3"
            vertical={false}
          />
          <XAxis
            dataKey="date"
            minTickGap={40}
            tickFormatter={fmtDateShort}
            tick={{ fontSize: 11, fill: "var(--muted)" }}
            axisLine={{ stroke: "var(--line)" }}
            tickLine={false}
          />
          <YAxis
            yAxisId="left"
            width={52}
            allowDecimals={false}
            tickFormatter={(v: number) => fmtInt(v)}
            tick={{ fontSize: 11, fill: "var(--muted)" }}
            axisLine={false}
            tickLine={false}
          />
          {/* Sumbu kanan terpisah: impression 10–50× klik, digabung satu sumbu
              membuat garis klik jadi datar dan tak terbaca. */}
          <YAxis
            yAxisId="right"
            orientation="right"
            width={52}
            allowDecimals={false}
            tickFormatter={(v: number) => fmtInt(v)}
            tick={{ fontSize: 11, fill: "var(--muted)" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ stroke: "var(--line)" }}
            content={(props) => (
              <GscTooltip active={props.active} payload={props.payload} />
            )}
          />
          <Area
            yAxisId="right"
            type="monotone"
            dataKey="impressions"
            name="Impression"
            stroke="var(--muted)"
            strokeWidth={1.5}
            strokeDasharray="4 3"
            fill="url(#gscImpressions)"
            isAnimationActive={false}
          />
          <Area
            yAxisId="left"
            type="monotone"
            dataKey="clicks"
            name="Klik"
            stroke="var(--accent)"
            strokeWidth={2}
            fill="url(#gscClicks)"
            isAnimationActive={false}
            activeDot={{ r: 4 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
