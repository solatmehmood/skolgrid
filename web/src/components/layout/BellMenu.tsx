"use client";

import React, { useEffect, useRef, useState } from "react";
import { Bell, Check, CheckCheck } from "lucide-react";
import { useShell } from "@/lib/services/shellStore";
import { useToast } from "@/components/ui/ToastProvider";
import type { NotificationItem } from "@/lib/types/domain";

const TONE_DOT: Record<NotificationItem["tone"], string> = {
  blue: "bg-brand",
  amber: "bg-amber-500",
  red: "bg-rose-600",
  green: "bg-emerald-600",
};

export function BellMenu() {
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useShell();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        id="sg-bell-btn"
        aria-label="Notifications"
        aria-expanded={open}
        aria-controls="bell-menu"
        onClick={() => setOpen((v) => !v)}
        className="relative grid h-[34px] w-[34px] place-items-center rounded-[8px] border border-transparent text-[var(--text-2)] transition hover:bg-fill hover:text-ink"
      >
        <Bell className="h-[18px] w-[18px]" strokeWidth={1.75} />
        {unreadCount > 0 ? (
          <span
            data-testid="bell-unread-count"
            className="absolute -right-[3px] -top-[3px] grid h-4 min-w-4 place-items-center rounded-full bg-[var(--topbar-dot)] px-1 text-[10px] font-bold leading-none text-white ring-2 ring-surface"
          >
            {unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          id="bell-menu"
          role="dialog"
          aria-label="Notifications Panel"
          className="sg-mobile-menu absolute right-0 top-[calc(100%+8px)] z-50 w-[360px] overflow-hidden rounded-xl border border-line bg-surface shadow-sg-lg"
        >
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="font-display text-[14px] font-bold text-ink">
                Notifications
              </span>
              {unreadCount > 0 ? (
                <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand">
                  {unreadCount} unread
                </span>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => {
                markAllNotificationsRead();
                toast("All notifications marked as read.", "info");
              }}
              disabled={unreadCount === 0}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-semibold text-brand transition hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-45"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark All Read
            </button>
          </div>

          <div className="max-h-[304px] divide-y divide-line overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="px-4 py-8 text-center text-[13px] text-ink-muted">
                You are all caught up.
              </div>
            ) : (
              notifications.map((item) => (
                <div
                  key={item.id}
                  className={`flex items-start gap-3 px-4 py-3 transition ${
                    item.read ? "bg-surface" : "bg-brand-soft/35"
                  }`}
                >
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${TONE_DOT[item.tone]}`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-semibold leading-snug text-ink">
                      {item.title}
                    </div>
                    <div className="mt-0.5 text-[12px] text-ink-2">
                      {item.detail}
                    </div>
                    <div className="mt-1 text-[11px] font-medium text-ink-muted">
                      {item.time}
                    </div>
                  </div>
                  {!item.read ? (
                    <button
                      type="button"
                      onClick={() => markNotificationRead(item.id)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-md border border-line bg-surface px-2 py-1 text-[11.5px] font-semibold text-ink-2 transition hover:border-brand hover:text-brand"
                    >
                      <Check className="h-3 w-3" />
                      Read
                    </button>
                  ) : (
                    <span className="shrink-0 text-[11px] font-medium text-ink-muted">
                      Read
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
