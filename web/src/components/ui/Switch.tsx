"use client";

import React from "react";
import { cn } from "@/lib/utils/format";

/** 42×24 toggle switch (design-preview .switch). */
export function Switch({
  checked,
  onChange,
  label,
  disabled = false,
  className,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-disabled={disabled || undefined}
      onClick={() => {
        if (!disabled) onChange();
      }}
      className={cn(
        "relative h-[24px] w-[42px] shrink-0 rounded-full transition-[background,box-shadow] duration-200",
        checked
          ? "bg-[var(--switch-on)] hover:shadow-[0_0_0_4px_var(--blue-soft)]"
          : "bg-[var(--switch-off)] hover:shadow-[0_0_0_4px_var(--fill)]",
        disabled && "cursor-not-allowed opacity-50",
        className
      )}
    >
      <span
        className={cn(
          "absolute left-[3px] top-[3px] h-[18px] w-[18px] rounded-full bg-white shadow-[0_1px_3px_rgba(15,23,42,0.25)] transition-transform duration-300",
          checked && "translate-x-[18px]"
        )}
      />
    </button>
  );
}
