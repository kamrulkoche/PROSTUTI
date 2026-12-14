"use client";

import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { toBn } from "@/lib/utils";

function useFmt() {
  const lang = useStore((s) => s.lang);
  return (v: unknown) => (lang === "bn" ? toBn(String(v)) : String(v));
}

const axis = { stroke: "var(--subtle)", fontSize: 11.5, tickLine: false, axisLine: false } as const;

interface TipProps {
  active?: boolean;
  label?: string | number;
  payload?: { name?: string; value?: number | string; color?: string; dataKey?: string; payload?: Record<string, unknown> }[];
  unit?: string;
  labelMap?: (l: string) => string;
}

function ChartTip({ active, payload, label, unit = "", labelMap }: TipProps) {
  const f = useFmt();
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2 text-xs shadow-pop">
      {label !== undefined && <div className="mb-1 font-medium text-ink">{labelMap ? labelMap(String(label)) : label}</div>}
      {payload.map((p) => (
        <div key={String(p.dataKey)} className="flex items-center gap-2 text-ink-2">
          <span className="size-2 rounded-full" style={{ background: p.color }} />
          <span className="text-muted">{p.name}</span>
          <span className="ml-auto pl-3 font-semibold text-ink">
            {f(p.value)}
            {unit}
          </span>
        </div>
      ))}
    </div>
  );
}

/** Avoids Recharts measuring a 0-size container during SSR / first paint. */
function useMounted() {
  const [m, setM] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setM(true), []);
  return m;
}

export function BarsChart({
  data, xKey, bars, height = 220, unit, highlightLast, stacked,
}: {
  data: Record<string, string | number>[];
  xKey: string;
  bars: { key: string; name: string; color: string }[];
  height?: number;
  unit?: string;
  highlightLast?: boolean;
  stacked?: boolean;
}) {
  const mounted = useMounted();
  const fmt = useFmt();
  if (!mounted) return <div style={{ height }} />;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 4, left: -18, bottom: 0 }} barCategoryGap="28%">
        <CartesianGrid vertical={false} stroke="var(--grid)" />
        <XAxis dataKey={xKey} {...axis} />
        <YAxis {...axis} width={44} tickFormatter={fmt} />
        <Tooltip cursor={{ fill: "var(--surface-2)" }} content={<ChartTip unit={unit} />} />
        {bars.map((b, bi) => (
          <Bar key={b.key} dataKey={b.key} name={b.name} fill={b.color} radius={stacked && bi < bars.length - 1 ? [0, 0, 0, 0] : [4, 4, 0, 0]} stackId={stacked ? "s" : undefined} maxBarSize={34} stroke="var(--surface)" strokeWidth={stacked ? 1 : 0}>
            {highlightLast && !stacked && data.map((_, i) => <Cell key={i} fill={b.color} fillOpacity={i === data.length - 1 ? 1 : 0.55} />)}
          </Bar>
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

export function TrendChart({
  data, xKey, lines, height = 220, unit, domain,
}: {
  data: Record<string, string | number | null>[];
  xKey: string;
  lines: { key: string; name: string; color: string }[];
  height?: number;
  unit?: string;
  domain?: [number, number];
}) {
  const mounted = useMounted();
  const fmt = useFmt();
  if (!mounted) return <div style={{ height }} />;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--grid)" />
        <XAxis dataKey={xKey} {...axis} />
        <YAxis {...axis} width={44} domain={domain} tickFormatter={fmt} />
        <Tooltip cursor={{ stroke: "var(--line-strong)", strokeDasharray: "3 3" }} content={<ChartTip unit={unit} />} />
        {lines.map((l) => (
          <Line key={l.key} type="monotone" dataKey={l.key} name={l.name} stroke={l.color} strokeWidth={2} dot={{ r: 4, strokeWidth: 2, stroke: "var(--surface)", fill: l.color }} activeDot={{ r: 5, stroke: "var(--surface)", strokeWidth: 2 }} connectNulls />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

export function AreaTrend({
  data, xKey, areas, height = 220, unit,
}: {
  data: Record<string, string | number>[];
  xKey: string;
  areas: { key: string; name: string; color: string }[];
  height?: number;
  unit?: string;
}) {
  const mounted = useMounted();
  const fmt = useFmt();
  if (!mounted) return <div style={{ height }} />;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <defs>
          {areas.map((a) => (
            <linearGradient key={a.key} id={`g-${a.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={a.color} stopOpacity={0.22} />
              <stop offset="100%" stopColor={a.color} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid vertical={false} stroke="var(--grid)" />
        <XAxis dataKey={xKey} {...axis} />
        <YAxis {...axis} width={48} tickFormatter={fmt} />
        <Tooltip cursor={{ stroke: "var(--line-strong)", strokeDasharray: "3 3" }} content={<ChartTip unit={unit} />} />
        {areas.map((a) => (
          <Area key={a.key} type="monotone" dataKey={a.key} name={a.name} stroke={a.color} strokeWidth={2} fill={`url(#g-${a.key})`} />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function Donut({ data, height = 180, unit }: { data: { name: string; value: number; color: string }[]; height?: number; unit?: string }) {
  const mounted = useMounted();
  if (!mounted) return <div style={{ height }} />;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Tooltip content={<ChartTip unit={unit} />} />
        <Pie data={data} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="92%" paddingAngle={2} stroke="var(--surface)" strokeWidth={2}>
          {data.map((d) => (
            <Cell key={d.name} fill={d.color} />
          ))}
        </Pie>
      </PieChart>
    </ResponsiveContainer>
  );
}

export function Legend({ items }: { items: { name: string; color: string; value?: string }[] }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1.5">
      {items.map((i) => (
        <span key={i.name} className="inline-flex items-center gap-1.5 text-xs text-muted">
          <span className="size-2.5 rounded-sm" style={{ background: i.color }} />
          {i.name}
          {i.value && <span className="font-semibold text-ink">{i.value}</span>}
        </span>
      ))}
    </div>
  );
}

/** Lightweight HTML horizontal bars — labelled, accessible, no chart lib needed. */
export function HBars({ rows, max = 100, unit = "%" }: { rows: { label: string; value: number; color: string; sub?: string; href?: string }[]; max?: number; unit?: string }) {
  const f = useFmt();
  return (
    <div className="space-y-3.5">
      {rows.map((r) => (
        <div key={r.label} className="group">
          <div className="mb-1.5 flex items-baseline justify-between gap-2 text-[13px]">
            <span className="truncate font-medium text-ink-2">{r.label}</span>
            <span className="shrink-0 tabular-nums text-muted">
              {r.sub && <span className="mr-2 text-subtle">{r.sub}</span>}
              <span className="font-semibold text-ink">
                {f(r.value)}
                {unit}
              </span>
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-surface-3" title={`${r.label}: ${r.value}${unit}`}>
            <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${(r.value / max) * 100}%`, background: r.color }} />
          </div>
        </div>
      ))}
    </div>
  );
}
