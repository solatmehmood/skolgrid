import React from "react";
import type { PlanTier } from "@/lib/types/domain";
import { cn } from "@/lib/utils/format";

const TONE: Record<PlanTier, string> = {
  Starter:
    "bg-[var(--plan-starter-bg)] text-[var(--plan-starter-tx)] border-[var(--plan-starter-bd)]",
  Growth:
    "bg-[var(--plan-growth-bg)] text-[var(--plan-growth-tx)] border-[var(--plan-growth-bd)]",
  Enterprise:
    "bg-[var(--plan-enterprise-bg)] text-[var(--plan-enterprise-tx)] border-[var(--plan-enterprise-bd)]",
};

/** Subscription tier pill (design-preview .sg-plan-badge). */
export function PlanBadge({ plan, className }: { plan: PlanTier; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-[22px] items-center whitespace-nowrap rounded-full border px-[9px] text-[11.5px] font-bold tracking-[0.01em]",
        TONE[plan],
        className
      )}
    >
      {plan}
    </span>
  );
}
