"use client";

import React from "react";
import { useAdmin, type CampusTest } from "@/lib/services/adminStore";
import { downloadCSV, exportPrintPDF, formatDate } from "@/lib/utils/format";
import { Badge } from "@/components/ui/Badge";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { ExportButtons } from "@/components/ui/ExportButtons";
import { useToast } from "@/components/ui/ToastProvider";

export function TestReportsView() {
  const { tests } = useAdmin();
  const { toast } = useToast();
  const completed = tests.filter((t) => t.status === "Completed");

  const handleCSV = () => {
    downloadCSV("skolgrid-test-reports.csv", [
      ["Date", "Class", "Subject", "Title", "Total Marks", "Avg Score", "Pass %"],
      ...completed.map((t) => [
        t.date,
        t.className,
        t.subject,
        t.title,
        t.totalMarks,
        t.avgScore ?? 0,
        t.passPct ?? 0,
      ]),
    ]);
    toast("Test Reports CSV exported.", "ok");
  };

  const handlePDF = () => {
    exportPrintPDF(
      "Campus Test Reports",
      `Campus 1 — DHA · ${completed.length} completed assessments`,
      ["Date", "Class", "Subject", "Title", "Average", "Pass Rate"],
      completed.map((t) => [
        formatDate(t.date),
        t.className,
        t.subject,
        t.title,
        `${t.avgScore ?? "—"} / ${t.totalMarks}`,
        `${t.passPct ?? 0}%`,
      ])
    );
  };

  const columns: Column<CampusTest>[] = [
    {
      key: "date",
      header: "Date",
      render: (t) => <span className="text-[12.5px] text-ink-2">{formatDate(t.date)}</span>,
    },
    {
      key: "cls",
      header: "Class",
      render: (t) => <Badge tone="navy">{t.className}</Badge>,
    },
    {
      key: "subj",
      header: "Subject",
      render: (t) => <Badge tone="blue">{t.subject}</Badge>,
    },
    {
      key: "title",
      header: "Assessment",
      render: (t) => <span className="font-semibold text-ink">{t.title}</span>,
    },
    {
      key: "avg",
      header: "Average Score",
      render: (t) => (
        <span className="font-mono font-semibold text-ink">
          {t.avgScore ?? "—"} / {t.totalMarks}
        </span>
      ),
    },
    {
      key: "pass",
      header: "Pass Rate",
      render: (t) => <Badge tone="green">{t.passPct ?? 0}% Pass</Badge>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            Test Reports
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Completed assessment scores, class averages, and pass rates.
          </p>
        </div>
        <ExportButtons onCSV={handleCSV} onPDF={handlePDF} />
      </div>

      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <DataTable
          columns={columns}
          data={completed}
          rowKey={(t) => t.id}
          emptyText="No completed test reports yet."
        />
      </section>
    </div>
  );
}
