"use client";

import React from "react";
import { cn } from "@/lib/utils/format";

export interface SegmentedOption<T extends string> {
  value: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
  count?: number;
}

/** Pill-tab switcher with a raised "thumb" on the active tab (design-preview .segx). */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className,
}: {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "inline-flex max-w-full flex-wrap items-center gap-[2px] rounded-[9px] border border-[var(--border)] bg-[var(--fill)] p-[3px]",
        className
      )}
    >
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(o.value)}
            className={cn(
              "inline-flex h-[28px] items-center justify-center gap-[6px] whitespace-nowrap rounded-[8px] px-[12px] text-[13px] transition-colors",
              on
                ? "bg-[var(--surface)] font-semibold text-[var(--text)] shadow-[0_1px_2px_rgba(16,24,40,0.08),0_0_0_1px_var(--border)]"
                : "font-medium text-[var(--muted)] hover:text-[var(--text)]"
            )}
          >
            {o.icon ? <span className={on ? "opacity-100" : "opacity-75"}>{o.icon}</span> : null}
            {o.label}
            {o.count !== undefined ? (
              <span
                className={cn(
                  "rounded-full px-[6px] text-[11px] font-bold leading-[17px]",
                  on
                    ? "bg-[var(--blue-soft)] text-[var(--blue)]"
                    : "bg-[var(--fill-2)] text-[var(--muted)]"
                )}
              >
                {o.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
