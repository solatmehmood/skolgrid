"use client";

import React from "react";
import { useParent, type ParentTestItem } from "@/lib/services/parentStore";
import { formatDate } from "@/lib/utils/format";
import { ChildSwitcher } from "@/components/parent/ChildSwitcher";
import { Badge } from "@/components/ui/Badge";
import { DataTable, type Column } from "@/components/ui/DataTable";

export function ParentExamsView() {
  const { activeChild, testsList } = useParent();

  const columns: Column<ParentTestItem>[] = [
    {
      key: "date",
      header: "Date",
      render: (t) => <span className="font-semibold text-ink">{formatDate(t.date)}</span>,
    },
    {
      key: "subj",
      header: "Subject",
      render: (t) => <Badge tone="blue">{t.subject}</Badge>,
    },
    {
      key: "title",
      header: "Test",
      render: (t) => <span className="font-semibold text-ink">{t.title}</span>,
    },
    {
      key: "marks",
      header: "Result",
      render: (t) => (
        <span className="font-mono font-semibold text-ink">
          {t.marks ?? "Upcoming"}
        </span>
      ),
    },
    {
      key: "st",
      header: "Status",
      render: (t) => (
        <Badge tone={t.status === "Graded" ? "green" : "amber"}>
          {t.status}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            Tests &amp; Exams
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Upcoming class tests and graded quiz results for{" "}
            <strong>{activeChild.name}</strong>.
          </p>
        </div>
        <ChildSwitcher />
      </div>

      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <DataTable columns={columns} data={testsList} rowKey={(t) => t.id} />
      </section>
    </div>
  );
}
