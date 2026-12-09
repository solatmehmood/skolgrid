"use client";

import React, { useMemo, useState } from "react";
import { AlertCircle, BellRing, Clock } from "lucide-react";
import {
  challanBalance,
  useAccountant,
} from "@/lib/services/accountantStore";
import {
  downloadCSV,
  exportPrintPDF,
  formatDate,
  formatPKR,
} from "@/lib/utils/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { ExportButtons } from "@/components/ui/ExportButtons";
import { StatCard } from "@/components/ui/StatCard";
import { useToast } from "@/components/ui/ToastProvider";

interface DefaulterRow {
  studentId: string;
  studentName: string;
  className: string;
  guardianName: string;
  guardianPhone: string;
  challanId: string;
  dueDate: string;
  daysOverdue: number;
  balancePKR: number;
}

type AgingBucket = "all" | "1-30" | "31-60" | "60+";

export function DefaultersListView() {
  const { challans, getStudent, remindedIds, markReminded, recordPayment } =
    useAccountant();
  const { toast } = useToast();
  const [bucket, setBucket] = useState<AgingBucket>("all");

  const allDefaulters = useMemo<DefaulterRow[]>(() => {
    const today = new Date("2026-12-08T00:00:00").getTime();
    return challans
      .filter((c) => challanBalance(c) > 0)
      .map((c) => {
        const st = getStudent(c.student_id);
        const dueMs = new Date(`${c.dueDate}T00:00:00`).getTime();
        const diff = Math.max(1, Math.round((today - dueMs) / 86400000));
        return {
          studentId: c.student_id,
          studentName: st?.name ?? c.student_id,
          className: st?.className ?? "—",
          guardianName: st?.guardianName ?? "—",
          guardianPhone: st?.guardianPhone ?? "—",
          challanId: c.id,
          dueDate: c.dueDate,
          daysOverdue: diff,
          balancePKR: challanBalance(c),
        };
      });
  }, [challans, getStudent]);

  const filtered = useMemo(() => {
    return allDefaulters.filter((d) => {
      if (bucket === "1-30") return d.daysOverdue <= 30;
      if (bucket === "31-60") return d.daysOverdue > 30 && d.daysOverdue <= 60;
      if (bucket === "60+") return d.daysOverdue > 60;
      return true;
    });
  }, [allDefaulters, bucket]);

  const totalDue = filtered.reduce((a, d) => a + d.balancePKR, 0);

  const handleCSV = () => {
    downloadCSV("skolgrid-defaulters.csv", [
      ["Student", "Class", "Guardian", "Phone", "Challan", "Due Date", "Balance (PKR)"],
      ...filtered.map((d) => [
        d.studentName,
        d.className,
        d.guardianName,
        d.guardianPhone,
        d.challanId,
        d.dueDate,
        d.balancePKR,
      ]),
    ]);
    toast("Defaulters CSV exported.", "ok");
  };

  const handlePDF = () => {
    exportPrintPDF(
      "Fee Defaulters & Aging List",
      `Campus 1 — DHA · ${filtered.length} pending accounts · ${formatPKR(totalDue)}`,
      ["Student", "Class", "Guardian", "Challan", "Due Date", "Balance"],
      filtered.map((d) => [
        d.studentName,
        d.className,
        d.guardianName,
        d.challanId,
        formatDate(d.dueDate),
        formatPKR(d.balancePKR),
      ])
    );
  };

  const columns: Column<DefaulterRow>[] = [
    {
      key: "stu",
      header: "Student",
      render: (d) => (
        <div>
          <div className="font-semibold text-ink">{d.studentName}</div>
          <div className="text-[11.5px] text-ink-muted">{d.className}</div>
        </div>
      ),
    },
    {
      key: "guardian",
      header: "Guardian",
      render: (d) => (
        <div>
          <div className="text-[13px] font-medium text-ink">{d.guardianName}</div>
          <div className="font-mono text-[11px] text-ink-muted">{d.guardianPhone}</div>
        </div>
      ),
    },
    {
      key: "ch",
      header: "Challan",
      render: (d) => <span className="font-mono text-[12px] text-ink-2">{d.challanId}</span>,
    },
    {
      key: "due",
      header: "Due Date",
      render: (d) => <span className="text-[12.5px] text-ink-2">{formatDate(d.dueDate)}</span>,
    },
    {
      key: "bal",
      header: "Outstanding (PKR)",
      render: (d) => <span className="font-bold text-rose-700">{formatPKR(d.balancePKR)}</span>,
    },
    {
      key: "act",
      header: "Follow Up",
      render: (d) => (
        <div className="inline-flex items-center gap-1.5">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              markReminded(d.studentId);
              toast(`Reminder sent to ${d.guardianName}.`, "ok");
            }}
          >
            <BellRing className="h-3.5 w-3.5" />
            {remindedIds[d.studentId] ? "Reminded" : "Remind"}
          </Button>
          <Button
            size="sm"
            onClick={() => {
              recordPayment({
                challan_id: d.challanId,
                amount: d.balancePKR,
                method: "Cash",
                date: "2026-12-08",
              });
              toast(`Collected ${formatPKR(d.balancePKR)} from ${d.studentName}.`, "ok");
            }}
          >
            Collect
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            Defaulters List
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Clickable aging buckets to follow up on unpaid and overdue fee
            challans.
          </p>
        </div>
        <ExportButtons onCSV={handleCSV} onPDF={handlePDF} />
      </div>

      {/* Clickable Aging KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="All Pending / Overdue"
          value={formatPKR(
            allDefaulters.reduce((a, d) => a + d.balancePKR, 0)
          )}
          subtitle={`${allDefaulters.length} accounts`}
          icon={<AlertCircle className="h-4 w-4" />}
          tone="red"
          onClick={() => setBucket("all")}
        />
        <StatCard
          label="1–30 Days"
          value={`${allDefaulters.filter((d) => d.daysOverdue <= 30).length}`}
          subtitle="Recent due balances"
          icon={<Clock className="h-4 w-4" />}
          tone="amber"
          onClick={() => setBucket("1-30")}
        />
        <StatCard
          label="31–60 Days"
          value={`${allDefaulters.filter((d) => d.daysOverdue > 30 && d.daysOverdue <= 60).length}`}
          subtitle="Escalated follow-up"
          icon={<Clock className="h-4 w-4" />}
          tone="blue"
          onClick={() => setBucket("31-60")}
        />
        <StatCard
          label="60+ Days"
          value={`${allDefaulters.filter((d) => d.daysOverdue > 60).length}`}
          subtitle="Critical aging"
          icon={<AlertCircle className="h-4 w-4" />}
          tone="navy"
          onClick={() => setBucket("60+")}
        />
      </section>

      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <div className="mb-3 flex items-center justify-between">
          <Badge tone="navy">
            Active Filter: {bucket === "all" ? "All Pending" : `${bucket} Days`}
          </Badge>
          <span className="text-[12.5px] font-semibold text-ink-2">
            Total Shown: {formatPKR(totalDue)}
          </span>
        </div>
        <DataTable
          columns={columns}
          data={filtered}
          rowKey={(d) => d.challanId}
          emptyText="No defaulters in this aging bucket."
        />
      </section>
    </div>
  );
}
