"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Calendar, Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import {
  MOBILE_BOTTOM_NAV_IDS,
  ROLE_NAV_ITEMS,
  type NavItem,
} from "@/lib/config/navigation";
import { ROLE_HOME_ROUTE, ROLE_LABELS } from "@/lib/services/authService";
import { DEFAULT_SESSION } from "@/lib/services/mockData";
import { useAuth } from "@/components/auth/AuthProvider";
import { BillingBannerAndGate } from "@/components/auth/LockoutGate";
import { BellMenu } from "@/components/layout/BellMenu";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { ProfileDrawer } from "@/components/layout/ProfileDrawer";
import { ProfileMenu } from "@/components/layout/ProfileMenu";
import { Sidebar } from "@/components/layout/Sidebar";
import { SkolGridAssistant } from "@/components/shared/SkolGridAssistant";
import type { Role } from "@/lib/types/domain";

const PATH_PREFIX_TO_ROLE: Array<{ prefix: string; role: Role }> = [
  { prefix: "/super-admin", role: "superadmin" },
  { prefix: "/executive", role: "group" },
  { prefix: "/admin", role: "admin" },
  { prefix: "/accountant", role: "accountant" },
  { prefix: "/teacher", role: "teacher" },
  { prefix: "/parent", role: "parent" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { hydrated, session, pendingRedirect, activeSchool, signOut } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDrawerOpen, setProfileDrawerOpen] = useState(false);

  const expectedRole = useMemo<Role | null>(() => {
    const match = PATH_PREFIX_TO_ROLE.find(
      (entry) =>
        pathname === entry.prefix || pathname.startsWith(`${entry.prefix}/`)
    );
    return match?.role ?? null;
  }, [pathname]);

  // Enforce authenticated session & strict role prefix isolation across all portal routes
  useEffect(() => {
    if (!hydrated) return;
    if (!session) {
      if (!pendingRedirect) {
        router.replace("/login");
      }
      return;
    }
    if (expectedRole && session.user.role !== expectedRole) {
      router.replace(ROLE_HOME_ROUTE[session.user.role]);
    }
  }, [expectedRole, hydrated, pendingRedirect, router, session]);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const navItems = useMemo<NavItem[]>(() => {
    if (!session) return [];
    const baseItems = ROLE_NAV_ITEMS[session.user.role];
    if (session.user.role === "superadmin" || !activeSchool) return baseItems;
    return baseItems.filter((item) => {
      if (!item.featureKey) return true;
      return activeSchool.features[item.featureKey] !== false;
    });
  }, [activeSchool, session]);

  const bottomNavItems = useMemo<NavItem[]>(() => {
    if (!session) return [];
    const targetIds = MOBILE_BOTTOM_NAV_IDS[session.user.role];
    const resolved = targetIds
      .map((id) => navItems.find((n) => n.id === id))
      .filter((x): x is NavItem => Boolean(x));
    return resolved.length >= 3 ? resolved : navItems.slice(0, 3);
  }, [navItems, session]);

  if (
    !hydrated ||
    !session ||
    (expectedRole && session.user.role !== expectedRole)
  ) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-canvas p-6">
        <div className="rounded-xl border border-line bg-surface px-5 py-4 text-[13.5px] font-medium text-ink-2 shadow-sg-xs">
          Verifying Session Boundaries…
        </div>
      </main>
    );
  }

  const isSuperAdmin = session.user.role === "superadmin";
  const accentColor = isSuperAdmin
    ? "#162B4D"
    : activeSchool?.accentColor || "#162B4D";
  const scopeTitle = isSuperAdmin
    ? "SkolGrid SaaS"
    : activeSchool?.name ?? "School Portal";
  const scopeSubtitle = isSuperAdmin
    ? "Platform Control"
    : !session.user.campus_id
    ? "All Campuses"
    : activeSchool?.campuses.find((c) => c.id === session.user.campus_id)
        ?.name ?? "Assigned Campus";

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Fixed Topbar (60px) */}
      <header className="fixed inset-x-0 top-0 z-40 flex h-[var(--header)] items-center justify-between gap-2 border-b border-line bg-surface/95 px-3 backdrop-blur-md sm:px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          {/* Desktop Collapse Button */}
          <button
            type="button"
            id="sg-sidebar-collapse-btn"
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="hidden h-9 w-9 place-items-center rounded-lg border border-line bg-surface text-ink-2 transition hover:border-line-2 hover:bg-fill-2 hover:text-ink lg:grid"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-[17px] w-[17px]" />
            ) : (
              <PanelLeftClose className="h-[17px] w-[17px]" />
            )}
          </button>

          {/* Mobile/Tablet Menu Button */}
          <button
            type="button"
            id="sg-mobile-menu-btn"
            aria-label="Open navigation menu"
            onClick={() => setMobileMenuOpen(true)}
            className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-surface text-ink-2 transition hover:border-line-2 hover:bg-fill-2 hover:text-ink lg:hidden"
          >
            <Menu className="h-[17px] w-[17px]" />
          </button>

          {/* Brand Mark */}
          <Link
            href={ROLE_HOME_ROUTE[session.user.role]}
            className="flex min-w-0 items-center gap-2.5"
          >
            <span
              className="grid h-8 w-8 shrink-0 place-items-center rounded-lg shadow-sg-xs"
              style={{ backgroundColor: accentColor }}
              aria-hidden="true"
            >
              <svg width="15" height="15" viewBox="0 0 14 14" fill="none">
                <rect x="1" y="1" width="5" height="5" rx="1" fill="#FBBF24" />
                <rect
                  x="8"
                  y="1"
                  width="5"
                  height="5"
                  rx="1"
                  fill="#fff"
                  opacity=".55"
                />
                <rect
                  x="1"
                  y="8"
                  width="5"
                  height="5"
                  rx="1"
                  fill="#fff"
                  opacity=".55"
                />
                <rect x="8" y="8" width="5" height="5" rx="1" fill="#fff" />
              </svg>
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="truncate font-display text-[15px] font-extrabold tracking-tight text-ink">
                  SkolGrid
                </span>
                <span className="hidden rounded-full bg-navy-soft px-2 py-0.5 text-[11px] font-semibold text-navy sm:inline-flex">
                  {ROLE_LABELS[session.user.role]}
                </span>
              </div>
            </div>
          </Link>
        </div>

        {/* Topbar Right Controls */}
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1.5 rounded-lg border border-line bg-fill-2 px-2.5 py-1.5 text-[12px] font-medium text-ink-2 xl:inline-flex">
            <Calendar className="h-3.5 w-3.5 text-ink-muted" />
            <span>Session {DEFAULT_SESSION.name}</span>
          </div>
          <BellMenu />
          <ProfileMenu onOpenProfile={() => setProfileDrawerOpen(true)} />
        </div>
      </header>

      {/* Sidebar (Desktop + Mobile Slide-Over) */}
      <Sidebar
        items={navItems}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        scopeTitle={scopeTitle}
        scopeSubtitle={scopeSubtitle}
        accentColor={accentColor}
      />

      {/* Main Content Area */}
      <div
        className={`min-h-screen pt-[var(--header)] pb-[74px] transition-[padding] duration-200 md:pb-8 ${
          sidebarCollapsed
            ? "lg:pl-[var(--side-c)]"
            : "lg:pl-[var(--side)]"
        }`}
      >
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
          <BillingBannerAndGate
            school={isSuperAdmin ? null : activeSchool}
            onSignOut={() => signOut()}
          >
            {children}
          </BillingBannerAndGate>
        </div>
      </div>

      {/* Self-Service Profile Drawer */}
      <ProfileDrawer
        open={profileDrawerOpen}
        onClose={() => setProfileDrawerOpen(false)}
      />

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav
        items={bottomNavItems}
        onOpenMore={() => setMobileMenuOpen(true)}
      />

      {/* Role-Scoped SkolGrid AI Assistant */}
      <SkolGridAssistant />
    </div>
  );
}
