"use client";

import React, { useMemo } from "react";
import { ArrowDownRight, ArrowUpRight, Building2, Wallet } from "lucide-react";
import {
  REVENUE_SERIES,
  useSuperAdmin,
  type RevenuePoint,
} from "@/lib/services/superAdminStore";
import { downloadCSV, formatPKR } from "@/lib/utils/format";
import { Badge } from "@/components/ui/Badge";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { ExportButtons } from "@/components/ui/ExportButtons";
import { StatCard } from "@/components/ui/StatCard";
import { useToast } from "@/components/ui/ToastProvider";

export function RevenueGrowthView() {
  const { schools } = useSuperAdmin();
  const { toast } = useToast();

  const stats = useMemo(() => {
    const high = REVENUE_SERIES.reduce((a, b) =>
      b.mrrPKR > a.mrrPKR ? b : a
    );
    const low = REVENUE_SERIES.reduce((a, b) => (b.mrrPKR < a.mrrPKR ? b : a));
    const latest = REVENUE_SERIES[REVENUE_SERIES.length - 1];
    const prev = REVENUE_SERIES[REVENUE_SERIES.length - 2];
    const growthPct = Math.round(
      ((latest.mrrPKR - prev.mrrPKR) / prev.mrrPKR) * 100
    );
    const liveMrr = schools.reduce((a, s) => a + s.monthlyFeePKR, 0);
    return { high, low, latest, growthPct, liveMrr };
  }, [schools]);

  const maxVal = Math.max(...REVENUE_SERIES.map((p) => p.mrrPKR), 1);

  const handleExportCSV = () => {
    downloadCSV("skolgrid-revenue-growth.csv", [
      ["Month", "MRR (PKR)", "Active Schools", "Churn (PKR)", "Net MRR (PKR)"],
      ...REVENUE_SERIES.map((r) => [
        r.month,
        r.mrrPKR,
        r.schools,
        r.churnPKR,
        r.mrrPKR - r.churnPKR,
      ]),
    ]);
    toast("Revenue & Growth CSV exported.", "ok");
  };

  const columns: Column<RevenuePoint>[] = [
    {
      key: "month",
      header: "Month",
      render: (r) => <span className="font-mono font-semibold text-ink">{r.month}</span>,
    },
    {
      key: "schools",
      header: "Paying Schools",
      render: (r) => <span className="font-semibold text-ink">{r.schools}</span>,
    },
    {
      key: "mrr",
      header: "Gross MRR (PKR)",
      render: (r) => <span className="font-semibold text-ink">{formatPKR(r.mrrPKR)}</span>,
    },
    {
      key: "churn",
      header: "Churned (PKR)",
      render: (r) =>
        r.churnPKR > 0 ? (
          <Badge tone="red">{formatPKR(r.churnPKR)}</Badge>
        ) : (
          <Badge tone="green">PKR 0</Badge>
        ),
    },
    {
      key: "net",
      header: "Net MRR (PKR)",
      render: (r) => (
        <span className="font-bold text-emerald-700">
          {formatPKR(r.mrrPKR - r.churnPKR)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            Revenue &amp; Growth
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Monthly PKR recurring revenue trend, High/Low benchmarks, and net
            retention across SkolGrid.
          </p>
        </div>
        <ExportButtons onCSV={handleExportCSV} />
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Peak Month (High)"
          value={formatPKR(stats.high.mrrPKR)}
          subtitle={`${stats.high.short} 2026 · ${stats.high.schools} schools`}
          icon={<ArrowUpRight className="h-4 w-4" />}
          tone="green"
        />
        <StatCard
          label="Lowest Month (Low)"
          value={formatPKR(stats.low.mrrPKR)}
          subtitle={`${stats.low.short} 2026 · ${stats.low.schools} schools`}
          icon={<ArrowDownRight className="h-4 w-4" />}
          tone="amber"
        />
        <StatCard
          label="Month-Over-Month Growth"
          value={`+${stats.growthPct}%`}
          subtitle="Nov → Dec 2026"
          icon={<Wallet className="h-4 w-4" />}
          tone="blue"
        />
        <StatCard
          label="Active Directory Run-Rate"
          value={formatPKR(stats.liveMrr)}
          subtitle={`${schools.length} active tenants`}
          icon={<Building2 className="h-4 w-4" />}
          tone="navy"
        />
      </section>

      {/* High / Low Visual Bar Chart */}
      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-[16px] font-bold text-ink">
              Monthly Revenue High / Low Trend (PKR)
            </h2>
            <p className="text-[12.5px] text-ink-2">
              Green highlights peak monthly revenue; amber marks the period low.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone="green">High: {formatPKR(stats.high.mrrPKR)}</Badge>
            <Badge tone="amber">Low: {formatPKR(stats.low.mrrPKR)}</Badge>
          </div>
        </div>

        <div className="grid h-56 grid-cols-6 items-end gap-3 rounded-xl border border-line bg-fill-2 px-4 pb-4 pt-8 sm:gap-5">
          {REVENUE_SERIES.map((pt) => {
            const pct = Math.max(16, Math.round((pt.mrrPKR / maxVal) * 100));
            const isHigh = pt.month === stats.high.month;
            const isLow = pt.month === stats.low.month;
            const barColor = isHigh
              ? "bg-emerald-600"
              : isLow
              ? "bg-amber-500"
              : "bg-navy";
            return (
              <div
                key={pt.month}
                className="flex h-full flex-col items-center justify-end gap-2"
              >
                <span className="font-mono text-[11px] font-semibold text-ink-2">
                  {Math.round(pt.mrrPKR / 1000)}k
                </span>
                <div className="flex w-full flex-1 items-end justify-center">
                  <div
                    className={`w-full max-w-[44px] rounded-t-lg transition-all ${barColor}`}
                    style={{ height: `${pct}%` }}
                    title={`${pt.short} 2026: ${formatPKR(pt.mrrPKR)}`}
                  />
                </div>
                <span className="text-[12px] font-semibold text-ink">
                  {pt.short}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Monthly Ledger Table */}
      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <div className="mb-4">
          <h2 className="font-display text-[16px] font-bold text-ink">
            Monthly Revenue Ledger
          </h2>
          <p className="text-[12.5px] text-ink-2">
            Exportable monthly breakdown of recurring revenue and churn.
          </p>
        </div>
        <DataTable
          columns={columns}
          data={REVENUE_SERIES}
          rowKey={(r) => r.month}
        />
      </section>
    </div>
  );
}
