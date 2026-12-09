"use client";

import React from "react";
import { useParent } from "@/lib/services/parentStore";

export function ChildSwitcher() {
  const { childrenList, activeChild, setActiveChildId } = useParent();

  return (
    <div
      role="tablist"
      aria-label="Select Child"
      className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-line bg-surface p-1 shadow-sg-xs"
    >
      {childrenList.map((child) => {
        const active = child.id === activeChild.id;
        return (
          <button
            key={child.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => setActiveChildId(child.id)}
            className={`rounded-lg px-3 py-1.5 text-[12.5px] font-semibold transition ${
              active
                ? "bg-navy text-white shadow-sg-xs"
                : "text-ink-2 hover:bg-fill-2 hover:text-ink"
            }`}
          >
            {child.name} · {child.className}
          </button>
        );
      })}
    </div>
  );
}
