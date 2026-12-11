"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, LogOut, Palette, Settings, UserCog } from "lucide-react";
import { BACKGROUND_PRESETS } from "@/lib/types/domain";
import { ROLE_HOME_ROUTE, ROLE_LABELS } from "@/lib/services/authService";
import { getInitials } from "@/lib/utils/format";
import { useAuth } from "@/components/auth/AuthProvider";
import { useShell } from "@/lib/services/shellStore";

export interface ProfileMenuProps {
  onOpenProfile: () => void;
}

export function ProfileMenu({ onOpenProfile }: ProfileMenuProps) {
  const { session, activeSchool, signOut } = useAuth();
  const { bgColor, setBgColor } = useShell();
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

  if (!session) return null;

  const roleLabel = ROLE_LABELS[session.user.role];
  const settingsHref = `${ROLE_HOME_ROUTE[session.user.role]}/settings`;
  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        id="sg-profile-menu-btn"
        aria-expanded={open}
        aria-controls="profile-menu"
        onClick={() => setOpen((v) => !v)}
        className="flex h-[38px] items-center gap-[9px] rounded-full border border-line bg-surface pl-[5px] pr-[10px] text-left transition hover:border-line-2 hover:bg-fill-2"
      >
        {session.user.avatarUrl ? (
          <img
            src={session.user.avatarUrl}
            alt={session.user.name}
            className="h-7 w-7 rounded-full object-cover"
          />
        ) : (
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--topbar-avatar-bg)] font-display text-[11px] font-bold text-[var(--topbar-avatar-text)]">
            {getInitials(session.user.name)}
          </span>
        )}
        <span className="hidden min-w-0 flex-col leading-[1.15] sm:flex">
          <b className="max-w-[140px] truncate text-[13px] font-semibold text-ink">
            {session.user.name}
          </b>
          <span className="max-w-[140px] truncate text-[11.5px] text-[var(--muted)]">
            {roleLabel}
          </span>
        </span>
        <ChevronDown className="h-3.5 w-3.5 text-ink-muted" />
      </button>

      {open ? (
        <div
          id="profile-menu"
          role="menu"
          className="sg-mobile-menu absolute right-0 top-[calc(100%+8px)] z-50 w-[280px] overflow-hidden rounded-xl border border-line bg-surface shadow-sg-lg"
        >
          <div className="border-b border-line bg-fill-2 px-4 py-3">
            <div className="truncate font-display text-[14px] font-bold text-ink">
              {session.user.name}
            </div>
            <div className="truncate font-mono text-[11.5px] text-ink-muted">
              {session.user.email}
            </div>
            <div className="mt-1.5 inline-flex items-center rounded-full bg-navy-soft px-2.5 py-0.5 text-[11px] font-semibold text-navy">
              {roleLabel}
            </div>
          </div>

          <div className="p-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onOpenProfile();
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-ink transition hover:bg-fill-2"
            >
              <UserCog className="h-4 w-4 text-ink-2" />
              My Profile
            </button>
            <Link
              href={settingsHref}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-ink transition hover:bg-fill-2"
            >
              <Settings className="h-4 w-4 text-ink-2" />
              Account Settings
            </Link>
          </div>

          <div className="border-t border-line px-4 py-3">
            <div className="mb-2 flex items-center gap-1.5 text-[11.5px] font-semibold text-ink-2">
              <Palette className="h-3.5 w-3.5 text-brand" />
              Background Theme (Canvas Only)
            </div>
            <div className="flex items-center gap-2">
              {BACKGROUND_PRESETS.map((preset) => {
                const active =
                  bgColor.toLowerCase() === preset.hex.toLowerCase();
                return (
                  <button
                    key={preset.id}
                    type="button"
                    title={preset.name}
                    aria-label={`Set background to ${preset.name}`}
                    onClick={() => setBgColor(preset.hex)}
                    className={`h-6 w-6 rounded-full border transition ${
                      active
                        ? "border-brand ring-2 ring-brand/30"
                        : "border-line-2 hover:scale-105"
                    }`}
                    style={{ backgroundColor: preset.hex }}
                  />
                );
              })}
              <label
                title="Custom Background Color"
                className="ml-auto flex cursor-pointer items-center gap-1 rounded-md border border-line bg-fill-2 px-2 py-0.5 text-[11px] font-semibold text-ink-2 hover:border-brand"
              >
                <span>Custom</span>
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
                  aria-label="Custom background color picker"
                />
              </label>
            </div>
          </div>

          <div className="border-t border-line p-1.5">
            <button
              type="button"
              role="menuitem"
              id="sg-profile-signout-btn"
              onClick={() => {
                setOpen(false);
                signOut();
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-rose-700 transition hover:bg-rose-50"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
