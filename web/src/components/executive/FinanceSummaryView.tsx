"use client";

import React, { useMemo } from "react";
import { AlertCircle, CheckCircle2, Wallet } from "lucide-react";
import {
  useExecutive,
  type CampusFinanceSummary,
} from "@/lib/services/executiveStore";
import { downloadCSV, exportPrintPDF, formatPKR } from "@/lib/utils/format";
import { Badge } from "@/components/ui/Badge";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { ExportButtons } from "@/components/ui/ExportButtons";
import { StatCard } from "@/components/ui/StatCard";
import { useToast } from "@/components/ui/ToastProvider";

export function FinanceSummaryView() {
  const { campusStats } = useExecutive();
  const { toast } = useToast();

  const totals = useMemo(() => {
    const billed = campusStats.reduce((a, c) => a + c.billedPKR, 0);
    const collected = campusStats.reduce((a, c) => a + c.collectedPKR, 0);
    const overdue = campusStats.reduce((a, c) => a + c.overduePKR, 0);
    const rate = billed > 0 ? Math.round((collected / billed) * 100) : 0;
    return { billed, collected, overdue, rate };
  }, [campusStats]);

  const handleCSV = () => {
    downloadCSV("skolgrid-executive-finance.csv", [
      ["Campus", "Students", "Billed (PKR)", "Collected (PKR)", "Overdue (PKR)", "Rate (%)"],
      ...campusStats.map((c) => [
        c.campusName,
        c.studentsCount,
        c.billedPKR,
        c.collectedPKR,
        c.overduePKR,
        Math.round((c.collectedPKR / c.billedPKR) * 100),
      ]),
    ]);
    toast("Network Finance CSV exported.", "ok");
  };

  const handlePDF = () => {
    exportPrintPDF(
      "Executive Finance Summary",
      "Network-wide PKR Billed vs. Collected across all campuses",
      ["Campus", "Students", "Billed", "Collected", "Overdue"],
      campusStats.map((c) => [
        c.campusName,
        c.studentsCount,
        formatPKR(c.billedPKR),
        formatPKR(c.collectedPKR),
        formatPKR(c.overduePKR),
      ])
    );
  };

  const columns: Column<CampusFinanceSummary>[] = [
    {
      key: "campus",
      header: "Campus",
      render: (c) => <span className="font-semibold text-ink">{c.campusName}</span>,
    },
    {
      key: "billed",
      header: "Total Billed (PKR)",
      render: (c) => <span className="font-semibold text-ink">{formatPKR(c.billedPKR)}</span>,
    },
    {
      key: "collected",
      header: "Collected (PKR)",
      render: (c) => (
        <span className="font-bold text-emerald-700">
          {formatPKR(c.collectedPKR)}
        </span>
      ),
    },
    {
      key: "overdue",
      header: "Pending / Overdue",
      render: (c) => (
        <span className="font-semibold text-amber-700">
          {formatPKR(c.overduePKR)}
        </span>
      ),
    },
    {
      key: "rate",
      header: "Collection Rate",
      render: (c) => {
        const pct = Math.round((c.collectedPKR / c.billedPKR) * 100);
        return <Badge tone={pct >= 90 ? "green" : "amber"}>{pct}%</Badge>;
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            Finance Summary
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Consolidated PKR billing, fee collections, and pending dues across
            all campuses.
          </p>
        </div>
        <ExportButtons onCSV={handleCSV} onPDF={handlePDF} />
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Network Billed"
          value={formatPKR(totals.billed)}
          subtitle="December 2026 billing cycle"
          icon={<Wallet className="h-4 w-4" />}
          tone="navy"
        />
        <StatCard
          label="Total Collected"
          value={formatPKR(totals.collected)}
          subtitle={`${totals.rate}% overall collection rate`}
          icon={<CheckCircle2 className="h-4 w-4" />}
          tone="green"
        />
        <StatCard
          label="Pending & Overdue"
          value={formatPKR(totals.overdue)}
          subtitle="Across 3 campuses"
          icon={<AlertCircle className="h-4 w-4" />}
          tone="amber"
        />
      </section>

      {/* Progress Bars by Campus */}
      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <h2 className="mb-4 font-display text-[16px] font-bold text-ink">
          Campus Collection Progress
        </h2>
        <div className="space-y-4">
          {campusStats.map((c) => {
            const pct = Math.round((c.collectedPKR / c.billedPKR) * 100);
            return (
              <div key={c.campus_id}>
                <div className="mb-1.5 flex items-center justify-between text-[13px]">
                  <span className="font-semibold text-ink">{c.campusName}</span>
                  <span className="font-mono font-semibold text-ink-2">
                    {formatPKR(c.collectedPKR)} / {formatPKR(c.billedPKR)} ({pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-fill">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <DataTable
          columns={columns}
          data={campusStats}
          rowKey={(c) => c.campus_id}
        />
      </section>
    </div>
  );
}
