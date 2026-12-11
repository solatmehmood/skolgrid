import React from "react";
import { cn } from "@/lib/utils/format";

export interface StatCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  tone?: "navy" | "blue" | "green" | "amber" | "red";
  onClick?: () => void;
  className?: string;
}

const ICON_TONE: Record<NonNullable<StatCardProps["tone"]>, string> = {
  navy: "bg-[var(--stat-ic-navy-bg)] text-[var(--stat-ic-navy-fg)]",
  blue: "bg-[var(--stat-ic-blue-bg)] text-[var(--stat-ic-blue-fg)]",
  green: "bg-[var(--stat-ic-green-bg)] text-[var(--stat-ic-green-fg)]",
  amber: "bg-[var(--stat-ic-amber-bg)] text-[var(--stat-ic-amber-fg)]",
  red: "bg-[var(--stat-ic-red-bg)] text-[var(--stat-ic-red-fg)]",
};

export function StatCard({
  label,
  value,
  subtitle,
  icon,
  tone = "navy",
  onClick,
  className,
}: StatCardProps) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={cn(
        "flex w-full flex-col justify-between rounded-[var(--card-radius)] border border-[var(--card-border)] bg-[var(--card-bg)] px-[20px] py-[18px] text-left shadow-[var(--card-shadow)] transition-all duration-150",
        onClick &&
          "cursor-pointer hover:-translate-y-[3px] hover:border-[var(--border-2)] hover:shadow-[var(--shadow-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]",
        className
      )}
    >
      <div className="flex items-start justify-between gap-[10px]">
        <span className="text-[13px] font-medium leading-[1.35] text-[var(--text-2)]">
          {label}
        </span>
        {icon ? (
          <span
            className={cn(
              "-mr-[4px] -mt-[4px] grid h-[36px] w-[36px] shrink-0 place-items-center rounded-[9px]",
              ICON_TONE[tone]
            )}
          >
            {icon}
          </span>
        ) : null}
      </div>
      <div className="mt-[10px] font-display text-[26px] font-bold tracking-[-0.02em] text-ink tabular-nums">
        {value}
      </div>
      {subtitle ? (
        <div className="mt-[4px] text-[12.5px] leading-[18.75px] text-ink-muted">
          {subtitle}
        </div>
      ) : null}
    </Tag>
  );
}
