"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, X } from "lucide-react";
import type { NavBadgeTone, NavItem } from "@/lib/config/navigation";
import { NavIcon } from "@/components/layout/NavIcon";
import { SchoolCrest } from "@/components/layout/SchoolCrest";

export interface SidebarProps {
  items: NavItem[];
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  scopeTitle: string;
  scopeSubtitle: string;
  scopeMeta?: string;
  isPlatform?: boolean;
  logoUrl?: string;
  /** Live count overrides per nav item id (design-preview .nav-count). */
  navCounts?: Record<string, number>;
}

// Visual spec measured from design-preview/*-locked.html (.sidebar, .nav-item, .nav-ind, .nav-grp).
// Colors resolve to --shell-* tokens in src/styles/tokens.css.
const BADGE_TONE: Record<NavBadgeTone, string> = {
  neutral: "bg-[var(--shell-nav-count-bg)] text-[var(--shell-nav-count-text)]",
  red: "bg-[var(--shell-nav-count-red)] text-white",
  amber: "bg-[var(--shell-nav-count-amber)] text-[var(--shell-nav-count-amber-text)]",
};

export function Sidebar({
  items,
  collapsed,
  mobileOpen,
  onCloseMobile,
  scopeTitle,
  scopeSubtitle,
  scopeMeta,
  isPlatform = false,
  logoUrl,
  navCounts,
}: SidebarProps) {
  const pathname = usePathname();

  const groups = items.reduce<{ label?: string; items: NavItem[] }[]>(
    (acc, item) => {
      const last = acc[acc.length - 1];
      if (last && last.label === item.group) last.items.push(item);
      else acc.push({ label: item.group, items: [item] });
      return acc;
    },
    []
  );

  const isItemActive = (item: NavItem) => {
    const segments = item.href.split("/").filter(Boolean);
    if (segments.length === 1) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  const badgeFor = (item: NavItem) => {
    const live = navCounts?.[item.id];
    if (typeof live === "number") {
      return live > 0 ? { text: String(live), tone: "neutral" as const } : null;
    }
    return item.badge ?? null;
  };

  const crest = isPlatform ? (
    <span className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-[9px] bg-[var(--shell-sidebar-crest)] font-display text-[12.5px] font-extrabold text-white">
      SG
    </span>
  ) : (
    <SchoolCrest name={scopeTitle} logoUrl={logoUrl} />
  );

  const tenantText = (
    <div className="min-w-0">
      <b className="block truncate font-display text-[13.5px] font-bold leading-[20.25px] text-white">
        {scopeTitle}
      </b>
      <span className="block truncate text-[11.5px] leading-[17.25px] text-[var(--shell-sidebar-muted)]">
        {scopeSubtitle}
      </span>
      {scopeMeta && !isPlatform ? (
        <span className="mt-px flex items-center gap-1 truncate font-mono text-[10.5px] leading-[15.75px] text-[var(--shell-sidebar-domain)]">
          <Globe className="h-[11px] w-[11px] shrink-0" strokeWidth={1.75} />
          <span className="truncate">{scopeMeta}</span>
        </span>
      ) : null}
    </div>
  );

  const renderLink = (item: NavItem, isMobile: boolean) => {
    const active = isItemActive(item);
    const hideLabel = collapsed && !isMobile;
    const badge = badgeFor(item);

    return (
      <Link
        key={item.id}
        href={item.href}
        onClick={isMobile ? onCloseMobile : undefined}
        title={hideLabel ? item.label : undefined}
        aria-current={active ? "page" : undefined}
        className={`group relative mb-[3px] flex h-[42px] items-center gap-[10px] rounded-[8px] px-[6px] text-[13.5px] font-medium tracking-[-0.005em] transition-colors duration-150 ${
          active
            ? "bg-[var(--shell-sidebar-active)] text-white shadow-[inset_3px_0_0_var(--shell-sidebar-active-bar)]"
            : "text-[var(--shell-sidebar-link)] hover:bg-[var(--shell-sidebar-hover)] hover:text-white"
        } ${hideLabel ? "justify-center px-0" : ""}`}
      >
        <span
          className={`grid h-[30px] w-[30px] shrink-0 place-items-center rounded-[9px] ${
            active
              ? "text-white"
              : "text-[var(--shell-sidebar-icon)] group-hover:text-white"
          }`}
        >
          <NavIcon name={item.icon} />
        </span>
        {!hideLabel ? <span className="flex-1 truncate">{item.label}</span> : null}
        {!hideLabel && badge ? (
          <span
            className={`grid h-[18px] min-w-[18px] shrink-0 place-items-center rounded-full px-[5px] text-[11px] font-bold tabular-nums ${BADGE_TONE[badge.tone]}`}
          >
            {badge.text}
          </span>
        ) : null}
      </Link>
    );
  };

  const renderNav = (isMobile: boolean) =>
    groups.map((group) => (
      <div key={group.label ?? group.items[0].id} className="mb-[10px]">
        {group.label && (!collapsed || isMobile) ? (
          <div className="px-[10px] pb-[8px] pt-[4px] text-[11px] font-bold uppercase leading-[16.5px] tracking-[0.08em] text-[var(--shell-sidebar-label)]">
            {group.label}
          </div>
        ) : null}
        {group.items.map((item) => renderLink(item, isMobile))}
      </div>
    ));

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside
        aria-label="Primary Navigation"
        className={`fixed bottom-0 left-0 top-[var(--header)] z-30 hidden flex-col bg-[var(--shell-sidebar-bg)] text-[var(--shell-sidebar-text)] transition-[width] duration-200 lg:flex ${
          collapsed ? "w-[var(--side-c)]" : "w-[var(--side)]"
        }`}
      >
        <nav className="flex-1 overflow-y-auto px-[10px] pb-[14px] pt-[14px]">
          <div
            className={`mb-[18px] flex items-center gap-[10px] whitespace-nowrap rounded-[10px] border ${
              collapsed
                ? "justify-center border-transparent px-0 py-2"
                : "border-[var(--shell-sidebar-border)] bg-[var(--shell-sidebar-pill)] p-[10px]"
            }`}
          >
            {crest}
            {!collapsed ? tenantText : null}
          </div>
          {renderNav(false)}
        </nav>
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
          <aside className="relative z-10 flex h-full w-[272px] max-w-[85vw] flex-col bg-[var(--shell-sidebar-bg)] text-[var(--shell-sidebar-text)] shadow-sg-lg">
            <div className="flex h-[var(--header)] items-center justify-end border-b border-[var(--shell-sidebar-border)] px-3">
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation"
                className="grid h-8 w-8 place-items-center rounded-lg text-[var(--shell-sidebar-link)] hover:bg-[var(--shell-sidebar-hover)] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-[10px] py-[14px]">
              <div className="mb-[18px] flex items-center gap-[10px] rounded-[10px] border border-[var(--shell-sidebar-border)] bg-[var(--shell-sidebar-pill)] p-[10px]">
                {crest}
                {tenantText}
              </div>
              {renderNav(true)}
            </nav>
          </aside>
        </div>
      ) : null}
    </>
  );
}
