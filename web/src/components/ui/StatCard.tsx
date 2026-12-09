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
  navy: "bg-[#E8EDF5] text-[#162B4D]",
  blue: "bg-[#EFF6FF] text-[#1D4ED8]",
  green: "bg-[#ECFDF5] text-[#047857]",
  amber: "bg-[#FFFBEB] text-[#B45309]",
  red: "bg-[#FEF2F2] text-[#B91C1C]",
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
        "flex w-full flex-col justify-between rounded-xl border border-line bg-surface p-4 text-left shadow-sg-xs transition-all duration-150",
        onClick &&
          "cursor-pointer hover:-translate-y-0.5 hover:border-[#93B4F8] hover:shadow-sg-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#93B4F8]",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-semibold uppercase tracking-[0.04em] text-ink-muted">
          {label}
        </span>
        {icon ? (
          <span
            className={cn(
              "grid h-7 w-7 shrink-0 place-items-center rounded-lg",
              ICON_TONE[tone]
            )}
          >
            {icon}
          </span>
        ) : null}
      </div>
      <div className="mt-2 font-display text-[22px] font-bold tracking-tight text-ink tabular-nums">
        {value}
      </div>
      {subtitle ? (
        <div className="mt-1 truncate text-[12px] text-ink-muted">{subtitle}</div>
      ) : null}
    </Tag>
  );
}
