"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import type { NavItem } from "@/lib/config/navigation";
import { DEFAULT_SESSION } from "@/lib/services/mockData";
import { NavIcon } from "@/components/layout/NavIcon";

export interface SidebarProps {
  items: NavItem[];
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  scopeTitle: string;
  scopeSubtitle: string;
  accentColor: string;
}

export function Sidebar({
  items,
  collapsed,
  mobileOpen,
  onCloseMobile,
  scopeTitle,
  scopeSubtitle,
  accentColor,
}: SidebarProps) {
  const pathname = usePathname();
  const mainItems = items.filter((i) => i.section !== "system");
  const systemItems = items.filter((i) => i.section === "system");

  const isItemActive = (item: NavItem) => {
    // Overview links (exact match only) vs sub-routes (prefix match)
    const segments = item.href.split("/").filter(Boolean);
    if (segments.length === 1) {
      return pathname === item.href;
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  const renderLink = (item: NavItem, isMobile = false) => {
    const active = isItemActive(item);
    const hideLabel = collapsed && !isMobile;

    return (
      <Link
        key={item.id}
        href={item.href}
        onClick={isMobile ? onCloseMobile : undefined}
        title={hideLabel ? item.label : undefined}
        aria-current={active ? "page" : undefined}
        className={`group relative flex h-[38px] items-center gap-2.5 rounded-lg px-2.5 text-[13.5px] transition ${
          active
            ? "bg-brand-soft font-semibold text-brand"
            : "font-medium text-ink-2 hover:bg-fill-2 hover:text-ink"
        } ${hideLabel ? "justify-center px-0" : ""}`}
      >
        {active ? (
          <span
            aria-hidden="true"
            className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-brand"
          />
        ) : null}
        <span
          className={`shrink-0 ${
            active ? "text-brand" : "text-ink-muted group-hover:text-ink"
          }`}
        >
          <NavIcon name={item.icon} />
        </span>
        {!hideLabel ? <span className="truncate">{item.label}</span> : null}
      </Link>
    );
  };

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside
        aria-label="Primary Navigation"
        className={`fixed bottom-0 left-0 top-[var(--header)] z-30 hidden flex-col border-r border-line bg-surface transition-[width] duration-200 lg:flex ${
          collapsed ? "w-[var(--side-c)]" : "w-[var(--side)]"
        }`}
      >
        {/* Tenant Scope Pill */}
        <div
          className={`border-b border-line px-3 py-3 ${
            collapsed ? "flex justify-center px-2" : ""
          }`}
        >
          <div
            className={`flex items-center gap-2.5 rounded-xl bg-fill-2 p-2 ${
              collapsed ? "justify-center p-1.5" : ""
            }`}
          >
            <span
              className="grid h-7 w-7 shrink-0 place-items-center rounded-lg font-display text-[11px] font-extrabold text-white"
              style={{ backgroundColor: accentColor }}
            >
              {scopeTitle.slice(0, 2).toUpperCase()}
            </span>
            {!collapsed ? (
              <div className="min-w-0">
                <div className="truncate text-[12.5px] font-bold text-ink">
                  {scopeTitle}
                </div>
                <div className="truncate text-[11px] text-ink-muted">
                  {scopeSubtitle}
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-3">
          {mainItems.map((item) => renderLink(item, false))}

          {systemItems.length > 0 ? (
            <div className="mt-3 border-t border-line pt-3">
              {!collapsed ? (
                <div className="mb-1.5 px-2.5 text-[10.5px] font-bold uppercase tracking-wider text-ink-muted">
                  Support &amp; Account
                </div>
              ) : null}
              <div className="space-y-1">
                {systemItems.map((item) => renderLink(item, false))}
              </div>
            </div>
          ) : null}
        </nav>

        {/* Session Footer */}
        {!collapsed ? (
          <div className="border-t border-line px-3.5 py-2.5 text-[11.5px] text-ink-muted">
            <div className="flex items-center justify-between">
              <span>Session</span>
              <span className="font-mono font-semibold text-ink-2">
                {DEFAULT_SESSION.name}
              </span>
            </div>
          </div>
        ) : null}
      </aside>

      {/* Mobile / Tablet Slide-Over Drawer */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 flex h-full w-[272px] max-w-[85vw] flex-col border-r border-line bg-surface shadow-sg-lg">
            <div className="flex h-[var(--header)] items-center justify-between border-b border-line px-4">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-lg font-display text-[11px] font-extrabold text-white"
                  style={{ backgroundColor: accentColor }}
                >
                  {scopeTitle.slice(0, 2).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <div className="truncate font-display text-[13.5px] font-bold text-ink">
                    {scopeTitle}
                  </div>
                  <div className="truncate text-[11px] text-ink-muted">
                    {scopeSubtitle}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation"
                className="grid h-8 w-8 place-items-center rounded-lg text-ink-2 hover:bg-fill-2 hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
              {mainItems.map((item) => renderLink(item, true))}
              {systemItems.length > 0 ? (
                <div className="mt-3 border-t border-line pt-3">
                  <div className="mb-1.5 px-2.5 text-[10.5px] font-bold uppercase tracking-wider text-ink-muted">
                    Support &amp; Account
                  </div>
                  <div className="space-y-1">
                    {systemItems.map((item) => renderLink(item, true))}
                  </div>
                </div>
              ) : null}
            </nav>

            <div className="border-t border-line px-4 py-3 text-[12px] text-ink-muted">
              Session{" "}
              <span className="font-mono font-semibold text-ink">
                {DEFAULT_SESSION.name}
              </span>
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
}
