import React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/format";

export type HeadIconTone = "navy" | "blue" | "green" | "amber" | "red";

const TONE: Record<HeadIconTone, string> = {
  navy: "bg-[var(--h-ic-navy-bg)] text-[var(--h-ic-navy-fg)]",
  blue: "bg-[var(--stat-ic-blue-bg)] text-[var(--stat-ic-blue-fg)]",
  green: "bg-[var(--stat-ic-green-bg)] text-[var(--stat-ic-green-fg)]",
  amber: "bg-[var(--stat-ic-amber-bg)] text-[var(--stat-ic-amber-fg)]",
  red: "bg-[var(--stat-ic-red-bg)] text-[var(--stat-ic-red-fg)]",
};

/** 30px rounded icon tile used before card titles (design-preview .h-ic). */
export function HeadIcon({
  icon: Icon,
  tone = "navy",
  className,
}: {
  icon: LucideIcon;
  tone?: HeadIconTone;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid h-[30px] w-[30px] shrink-0 place-items-center rounded-[8px]",
        TONE[tone],
        className
      )}
    >
      <Icon className="h-[15px] w-[15px]" strokeWidth={1.9} />
    </span>
  );
}
