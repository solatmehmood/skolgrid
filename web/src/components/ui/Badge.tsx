import React from "react";
import { cn } from "@/lib/utils/format";

export type BadgeTone = "green" | "amber" | "red" | "blue" | "gray" | "navy";

export interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  /** Leading 6px status dot in the text colour (design-preview .badge::before). */
  dot?: boolean;
  className?: string;
}

const TONE_MAP: Record<BadgeTone, string> = {
  green: "bg-[var(--green-bg)] text-[var(--green-tx)] border-[var(--green-bd)]",
  amber: "bg-[var(--amber-bg)] text-[var(--amber-tx)] border-[var(--amber-bd)]",
  red: "bg-[var(--red-bg)] text-[var(--red-tx)] border-[var(--red-bd)]",
  blue: "bg-[var(--blue-bg)] text-[var(--blue-tx)] border-[var(--blue-bd)]",
  gray: "bg-[var(--fill)] text-[var(--text-2)] border-[var(--border)]",
  navy: "bg-[var(--navy-soft)] text-[var(--navy)] border-[var(--border-2)]",
};

export function Badge({ children, tone = "gray", dot = false, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-[5px] rounded-full border px-[9px] py-[2px] text-[12px] font-semibold leading-[18px] whitespace-nowrap",
        TONE_MAP[tone],
        className
      )}
    >
      {dot ? (
        <span aria-hidden="true" className="h-[6px] w-[6px] shrink-0 rounded-full bg-current" />
      ) : null}
      {children}
    </span>
  );
}
