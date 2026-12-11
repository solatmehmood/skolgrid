"use client";

import React from "react";
import { cn } from "@/lib/utils/format";

export interface CardProps extends React.HTMLAttributes<HTMLElement> {
  as?: "section" | "div" | "article";
  /** Adds the shared card padding token (--card-pad). */
  padded?: boolean;
}

/**
 * Shared surface primitive. All card chrome (background, border, radius,
 * shadow, padding) comes from src/styles/tokens.css.
 */
export function Card({
  as = "section",
  padded = true,
  className,
  children,
  ...props
}: CardProps) {
  return React.createElement(
    as,
    {
      className: cn(
        "rounded-[var(--card-radius)] border border-[var(--card-border)] bg-[var(--card-bg)] shadow-[var(--card-shadow)]",
        padded && "px-[20px] py-[18px]",
        className
      ),
      ...props,
    },
    children
  );
}

export interface CardHeaderProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export function CardHeader({
  title,
  subtitle,
  icon,
  actions,
  className,
}: CardHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-start justify-between gap-3",
        className
      )}
    >
      <div>
        <h2 className="flex items-center gap-2 font-display text-[15px] font-semibold tracking-[-0.15px] text-[var(--heading)]">
          {icon}
          {title}
        </h2>
        {subtitle ? (
          <p className="text-[12.5px] text-ink-2">{subtitle}</p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex items-center gap-2">{actions}</div>
      ) : null}
    </div>
  );
}
