import React from "react";
import { cn } from "@/lib/utils/format";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md";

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
        "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#93B4F8] focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-50",
        size === "sm" ? "h-8 px-3 text-[12.5px]" : "h-9 px-3.5 text-[13px]",
        variant === "primary" &&
          "bg-brand text-white shadow-sg-xs hover:bg-brand-hover active:scale-[0.98]",
        variant === "secondary" &&
          "border border-line bg-surface text-ink shadow-sg-xs hover:border-line-2 hover:bg-fill-2 active:scale-[0.98]",
        variant === "ghost" &&
          "bg-transparent text-ink-2 hover:bg-fill hover:text-ink",
        variant === "danger" &&
          "border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] hover:bg-[#FEE2E2]",
        className
      )}
      {...props}
    />
  );
}
