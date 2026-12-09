"use client";

import React from "react";
import { Calendar } from "lucide-react";
import { cn, formatDate, formatMonth } from "@/lib/utils/format";

export interface DatePickerProps {
  mode?: "date" | "month";
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  max?: string;
  min?: string;
  ariaLabel?: string;
  className?: string;
}

export function DatePicker({
  mode = "date",
  value,
  onChange,
  placeholder,
  max,
  min,
  ariaLabel,
  className,
}: DatePickerProps) {
  const display = value
    ? mode === "month"
      ? formatMonth(value)
      : formatDate(value)
    : placeholder ?? (mode === "month" ? "Select Month" : "Select Date");

  return (
    <div className={cn("sg-date-wrap gap-2", className)}>
      <Calendar className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
      <span className={cn("sg-date-ph", value && "has-val")}>{display}</span>
      <input
        type={mode}
        value={value}
        max={max}
        min={min}
        aria-label={ariaLabel ?? display}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
