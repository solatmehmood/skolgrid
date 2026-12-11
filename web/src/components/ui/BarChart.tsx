"use client";

import React from "react";

export interface BarSeries {
  name: string;
  color: string;
  data: number[];
}

export interface BarChartProps {
  labels: string[];
  series: BarSeries[];
  height?: number;
  formatValue?: (value: number) => string;
  ariaLabel?: string;
}

function compact(value: number): string {
  if (value >= 1_000_000) return `${Math.round(value / 100_000) / 10}m`;
  if (value >= 1000) return `${Math.round(value / 1000)}k`;
  return `${Math.round(value)}`;
}

export function BarChart({
  labels,
  series,
  height = 195,
  formatValue = (v) => v.toLocaleString("en-PK"),
  ariaLabel = "Bar chart",
}: BarChartProps) {
  const rawMax = Math.max(1, ...series.flatMap((s) => s.data));
  const ticks = 4;
  // Round the axis maximum up to a design-friendly step (50k, 100k, 200k…).
  const step = (() => {
    const rough = rawMax / ticks;
    const mag = Math.pow(10, Math.floor(Math.log10(rough)));
    const norm = rough / mag;
    const nice = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10;
    return nice * mag;
  })();
  const max = step * ticks;
  const tickValues = Array.from({ length: ticks + 1 }, (_, i) => step * i);

  return (
    <div className="w-full" role="img" aria-label={ariaLabel}>
      <div className="flex" style={{ height }}>
        <div className="flex w-9 flex-col justify-between pb-5 pr-1.5 text-right text-[10.5px] tabular-nums text-ink-muted">
          {tickValues
            .slice()
            .reverse()
            .map((tick) => (
              <span key={tick}>{compact(tick)}</span>
            ))}
        </div>
        <div className="relative flex-1 border-b border-l border-line">
          {tickValues.map((tick, i) => (
            <div
              key={tick}
              aria-hidden="true"
              className="absolute inset-x-0 border-t border-dashed border-line/70"
              style={{ top: `${(i / ticks) * 100}%` }}
            />
          ))}
          <div className="absolute inset-x-0 bottom-0 top-0 flex items-end justify-around gap-2 px-2">
            {labels.map((label, index) => (
              <div
                key={`${label}-${index}`}
                className="flex h-full flex-1 items-end justify-center gap-1"
              >
                {series.map((s) => (
                  <div
                    key={s.name}
                    title={`${label} · ${s.name}: ${formatValue(s.data[index] ?? 0)}`}
                    className="w-3.5 rounded-t-[3px] transition-opacity hover:opacity-80"
                    style={{
                      height: `${Math.max(2, ((s.data[index] ?? 0) / max) * 100)}%`,
                      backgroundColor: s.color,
                    }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="ml-9 mt-1.5 flex items-center justify-around gap-2">
        {labels.map((label, index) => (
          <span
            key={`${label}-x-${index}`}
            className="flex-1 text-center text-[11px] tabular-nums text-ink-muted"
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
