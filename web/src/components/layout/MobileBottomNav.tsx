"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import type { NavItem } from "@/lib/config/navigation";
import { NavIcon } from "@/components/layout/NavIcon";

export interface MobileBottomNavProps {
  items: NavItem[];
  onOpenMore: () => void;
}

export function MobileBottomNav({ items, onOpenMore }: MobileBottomNavProps) {
  const pathname = usePathname();

  const isItemActive = (item: NavItem) => {
    const segments = item.href.split("/").filter(Boolean);
    if (segments.length === 1) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  return (
    <nav
      aria-label="Mobile Quick Navigation"
      className="fixed inset-x-0 bottom-0 z-40 grid h-[58px] grid-cols-4 border-t border-line bg-surface/95 backdrop-blur-md md:hidden"
    >
      {items.slice(0, 3).map((item) => {
        const active = isItemActive(item);
        return (
          <Link
            key={item.id}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition ${
              active ? "text-brand" : "text-ink-muted hover:text-ink"
            }`}
          >
            <NavIcon name={item.icon} className="h-[18px] w-[18px]" />
            <span className="truncate">{item.shortLabel}</span>
          </Link>
        );
      })}
      <button
        type="button"
        onClick={onOpenMore}
        className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-ink-muted transition hover:text-ink"
      >
        <Menu className="h-[18px] w-[18px]" />
        <span>More</span>
      </button>
    </nav>
  );
}
