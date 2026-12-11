"use client";

import React from "react";
import { useParent, type ParentTestItem } from "@/lib/services/parentStore";
import { formatDate } from "@/lib/utils/format";
import { ChildSwitcher } from "@/components/parent/ChildSwitcher";
import { Badge } from "@/components/ui/Badge";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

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
    <div className="space-y-[18px]">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-[4px]">
        <div>
          <Breadcrumbs items={["Beaconwood Academy", "DHA Campus", "Parent Portal"]} />
          <h1 className="font-display text-[26px] font-bold leading-[1.2] tracking-[-0.02em] text-ink">
            Tests &amp; Exams
          </h1>
          <p className="mt-[6px] max-w-[760px] text-[14px] leading-[21px] text-[var(--text-2)]">
            Upcoming class tests and graded quiz results for{" "}
            <strong>{activeChild.name}</strong>.
          </p>
        </div>
        <ChildSwitcher />
      </div>

      <section className="rounded-[var(--card-radius)] border border-line bg-surface px-[20px] py-[18px] shadow-sg-xs">
        <DataTable columns={columns} data={testsList} rowKey={(t) => t.id} />
      </section>
    </div>
  );
}
