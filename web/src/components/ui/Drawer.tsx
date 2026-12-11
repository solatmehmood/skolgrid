"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  icon,
  children,
  footer,
}: DrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex justify-end">
      <div
        className="fixed inset-0 bg-[var(--overlay-soft)] backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative z-10 flex h-full w-full sm:my-2.5 sm:mr-2.5 sm:h-[calc(100vh-20px)] sm:w-[min(580px,calc(100vw-20px))] sm:rounded-[18px] flex-col overflow-hidden border border-line bg-surface shadow-[var(--shadow-drawer)]"
      >
        {/* Dark navy header (design-preview .d-head) */}
        <div className="flex items-start justify-between gap-3 bg-[var(--overlay-head-bg)] px-[22px] py-[18px] text-white">
          <div className="flex min-w-0 items-start gap-3">
            {icon ? (
              <span className="grid h-[40px] w-[40px] shrink-0 place-items-center rounded-[12px] bg-[var(--overlay-icon-bg)] text-white">
                {icon}
              </span>
            ) : null}
            <div className="min-w-0">
              <h2 className="truncate font-display text-[19px] font-extrabold leading-[1.3] text-white">
                {title}
              </h2>
              {subtitle ? (
                <p className="mt-[2px] text-[12.5px] leading-[1.4] text-[var(--overlay-sub)]">
                  {subtitle}
                </p>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="grid h-[32px] w-[32px] shrink-0 place-items-center rounded-[8px] text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-[17px] w-[17px]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto bg-[var(--overlay-body-bg)] px-[22px] py-[20px]">
          {children}
        </div>

        {footer ? (
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-line bg-surface px-[22px] py-[14px] [&_button]:h-[40px] [&_button]:px-[16px]">
            {footer}
          </div>
        ) : null}
      </aside>
    </div>
  );
}
