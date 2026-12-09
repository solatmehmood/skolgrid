"use client";

import React from "react";
import { Award, Printer } from "lucide-react";
import { useParent, type ReportCardRow } from "@/lib/services/parentStore";
import { DEFAULT_SESSION } from "@/lib/services/mockData";
import { exportPrintPDF } from "@/lib/utils/format";
import { ChildSwitcher } from "@/components/parent/ChildSwitcher";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";

export function ParentReportCardView() {
  const { activeChild, reportRows } = useParent();

  const totalObtained = reportRows.reduce((a, r) => a + r.obtained, 0);
  const totalMax = reportRows.reduce((a, r) => a + r.total, 0);
  const overallPct =
    totalMax > 0 ? Math.round((totalObtained / totalMax) * 100) : 0;

  const handlePrintPDF = () => {
    exportPrintPDF(
      `Term 2 Report Card · ${activeChild.name}`,
      `${activeChild.className} · Roll #${activeChild.roll} · Session ${DEFAULT_SESSION.name} · Overall ${overallPct}%`,
      ["Subject", "Marks Obtained", "Total Marks", "Grade", "Teacher Remark"],
      reportRows.map((r) => [
        r.subject,
        r.obtained,
        r.total,
        r.grade,
        r.remark,
      ])
    );
  };

  const columns: Column<ReportCardRow>[] = [
    {
      key: "subj",
      header: "Subject",
      render: (r) => <span className="font-semibold text-ink">{r.subject}</span>,
    },
    {
      key: "marks",
      header: "Marks",
      render: (r) => (
        <span className="font-mono font-semibold text-ink">
          {r.obtained} / {r.total}
        </span>
      ),
    },
    {
      key: "grade",
      header: "Grade",
      render: (r) => <Badge tone="green">{r.grade}</Badge>,
    },
    {
      key: "rem",
      header: "Teacher Remark",
      render: (r) => <span className="text-[12.5px] text-ink-2">{r.remark}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            Report Card
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Term 2 academic performance summary for{" "}
            <strong>{activeChild.name}</strong>.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ChildSwitcher />
          <Button id="sg-print-report-pdf-btn" onClick={handlePrintPDF}>
            <Printer className="h-4 w-4" />
            Save Report Card (PDF)
          </Button>
        </div>
      </div>

      {/* Overall Summary Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-navy text-white">
            <Award className="h-5 w-5" />
          </span>
          <div>
            <div className="font-display text-[17px] font-bold text-ink">
              {activeChild.name} · {activeChild.className}
            </div>
            <div className="text-[12.5px] text-ink-2">
              Session {DEFAULT_SESSION.name} · Attendance{" "}
              {activeChild.attendancePct.toFixed(1)}%
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-[11.5px] font-semibold uppercase tracking-wider text-ink-muted">
              Overall Result
            </div>
            <div className="font-mono text-[22px] font-extrabold text-emerald-700">
              {overallPct}%
            </div>
          </div>
          <Badge tone="green">
            {overallPct >= 90 ? "Grade A+" : "Grade A"}
          </Badge>
        </div>
      </div>

      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <DataTable
          columns={columns}
          data={reportRows}
          rowKey={(r) => r.subject}
        />
      </section>
    </div>
  );
}
