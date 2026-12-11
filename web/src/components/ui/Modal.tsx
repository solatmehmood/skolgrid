"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  icon,
  children,
  footer,
}: ModalProps) {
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
    <div className="fixed inset-0 z-[95] grid place-items-center p-3.5">
      <div
        className="fixed inset-0 bg-[var(--overlay)] backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative z-10 flex max-h-[90vh] w-[min(620px,calc(100vw-28px))] flex-col overflow-hidden rounded-[22px] border border-line bg-surface shadow-[var(--shadow-modal)]"
      >
        {/* Dark navy header (design-preview .m-head) */}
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
            aria-label="Close modal"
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
      </div>
    </div>
  );
}
