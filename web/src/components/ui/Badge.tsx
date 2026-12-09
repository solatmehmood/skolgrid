import React from "react";
import { cn } from "@/lib/utils/format";

export type BadgeTone = "green" | "amber" | "red" | "blue" | "gray" | "navy";

export interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}

const TONE_MAP: Record<BadgeTone, string> = {
  green: "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]",
  amber: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]",
  red: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
  blue: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]",
  gray: "bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]",
  navy: "bg-[#E8EDF5] text-[#162B4D] border-[#CBD5E1]",
};

export function Badge({ children, tone = "gray", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold leading-5 whitespace-nowrap",
        TONE_MAP[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
