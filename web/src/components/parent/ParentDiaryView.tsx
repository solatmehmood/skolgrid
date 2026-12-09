"use client";

import React from "react";
import { useParent } from "@/lib/services/parentStore";
import { formatDate } from "@/lib/utils/format";
import { ChildSwitcher } from "@/components/parent/ChildSwitcher";
import { Badge } from "@/components/ui/Badge";

export function ParentDiaryView() {
  const { activeChild, diaryList } = useParent();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            Daily Diary
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Homework and reading tasks posted by {activeChild.name}&apos;s
            teachers.
          </p>
        </div>
        <ChildSwitcher />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {diaryList.map((item) => (
          <article
            key={item.id}
            className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs"
          >
            <div className="mb-2 flex items-center justify-between">
              <Badge tone="blue">{item.subject}</Badge>
              <span className="text-[12px] text-ink-muted">
                {formatDate(item.date)}
              </span>
            </div>
            <h2 className="font-display text-[15.5px] font-bold text-ink">
              {item.title}
            </h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-ink-2">
              {item.details}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
