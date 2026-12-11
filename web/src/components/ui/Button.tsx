import React from "react";
import { cn } from "@/lib/utils/format";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  variant = "secondary",
  size = "md",
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-[8px] font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-50",
        size === "sm"
          ? "h-[32px] px-[12px] text-[13px]"
          : size === "lg"
          ? "h-[40px] px-[16px] text-[13.5px]"
          : "h-[36px] px-[14px] text-[13.5px]",
        variant === "primary" &&
          "border border-[var(--blue)] bg-[var(--blue)] text-white shadow-sg-xs hover:bg-[var(--blue-h)] hover:border-[var(--blue-h)] active:scale-[0.98]",
        variant === "secondary" &&
          "border border-[var(--border-2)] bg-surface text-[var(--btn-text)] shadow-sg-xs hover:bg-fill-2 active:scale-[0.98]",
        variant === "ghost" &&
          "bg-transparent text-ink-2 hover:bg-fill hover:text-ink",
        variant === "danger" &&
          "border border-[var(--red-bd)] bg-[var(--red-bg)] text-[var(--red-tx)] hover:bg-[var(--red-bg-hover)]",
        className
      )}
      {...props}
    />
  );
}
