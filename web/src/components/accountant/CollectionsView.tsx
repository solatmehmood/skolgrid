"use client";

import React, { useMemo, useState } from "react";
import { Printer, Receipt, Wallet } from "lucide-react";
import type { FeePayment } from "@/lib/types/domain";
import { useAccountant } from "@/lib/services/accountantStore";
import {
  downloadCSV,
  exportPrintPDF,
  formatDate,
  formatPKR,
} from "@/lib/utils/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { DatePicker } from "@/components/ui/DatePicker";
import { ExportButtons } from "@/components/ui/ExportButtons";
import { Modal } from "@/components/ui/Modal";
import { StatCard } from "@/components/ui/StatCard";
import { useToast } from "@/components/ui/ToastProvider";

export function CollectionsView() {
  const { payments, getStudent } = useAccountant();
  const { toast } = useToast();

  const [month, setMonth] = useState("");
  const [methodFilter, setMethodFilter] = useState<FeePayment["method"] | "All">("All");
  const [activeReceipt, setActiveReceipt] = useState<FeePayment | null>(null);

  const filtered = useMemo(() => {
    return payments.filter((p) => {
      if (month && !p.date.startsWith(month)) return false;
      if (methodFilter !== "All" && p.method !== methodFilter) return false;
      return true;
    });
  }, [methodFilter, month, payments]);

  const totalCollected = filtered.reduce((a, p) => a + p.amount, 0);

  const handleCSV = () => {
    downloadCSV("skolgrid-collections.csv", [
      ["Receipt", "Challan", "Student", "Date", "Method", "Amount (PKR)"],
      ...filtered.map((p) => [
        p.id,
        p.challan_id,
        getStudent(p.student_id)?.name ?? p.student_id,
        p.date,
        p.method,
        p.amount,
      ]),
    ]);
    toast("Collections CSV exported.", "ok");
  };

  const handlePDF = () => {
    exportPrintPDF(
      "Fee Collections & Receipts",
      `Campus 1 — DHA · ${filtered.length} receipts · Total ${formatPKR(totalCollected)}`,
      ["Receipt", "Challan", "Student", "Date", "Method", "Amount"],
      filtered.map((p) => [
        p.id,
        p.challan_id,
        getStudent(p.student_id)?.name ?? p.student_id,
        formatDate(p.date),
        p.method,
        formatPKR(p.amount),
      ])
    );
  };

  const columns: Column<FeePayment>[] = [
    {
      key: "id",
      header: "Receipt No.",
      render: (p) => (
        <button
          type="button"
          onClick={() => setActiveReceipt(p)}
          className="font-mono text-[12.5px] font-bold text-brand hover:underline"
        >
          {p.id}
        </button>
      ),
    },
    {
      key: "ch",
      header: "Challan",
      render: (p) => <span className="font-mono text-[12px] text-ink-2">{p.challan_id}</span>,
    },
    {
      key: "stu",
      header: "Student",
      render: (p) => {
        const st = getStudent(p.student_id);
        return (
          <div>
            <div className="font-semibold text-ink">{st?.name ?? p.student_id}</div>
            <div className="text-[11.5px] text-ink-muted">{st?.className}</div>
          </div>
        );
      },
    },
    {
      key: "date",
      header: "Date",
      render: (p) => <span className="text-[12.5px] text-ink-2">{formatDate(p.date)}</span>,
    },
    {
      key: "method",
      header: "Method",
      render: (p) => <Badge tone="blue">{p.method}</Badge>,
    },
    {
      key: "amt",
      header: "Amount (PKR)",
      render: (p) => <span className="font-bold text-emerald-700">{formatPKR(p.amount)}</span>,
    },
    {
      key: "act",
      header: "Receipt",
      render: (p) => (
        <Button size="sm" variant="secondary" onClick={() => setActiveReceipt(p)}>
          View
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            Collections &amp; Receipts
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Verified PKR fee payments and printable student receipts.
          </p>
        </div>
        <ExportButtons onCSV={handleCSV} onPDF={handlePDF} />
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard
          label="Total Collected"
          value={formatPKR(totalCollected)}
          subtitle={`${filtered.length} matching receipts`}
          icon={<Wallet className="h-4 w-4" />}
          tone="green"
        />
        <StatCard
          label="Receipts Issued"
          value={`${filtered.length}`}
          subtitle="Click any receipt ID to print"
          icon={<Receipt className="h-4 w-4" />}
          tone="navy"
        />
      </section>

      <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-line bg-surface p-4 shadow-sg-xs">
        <DatePicker
          mode="month"
          value={month}
          onChange={setMonth}
          placeholder="Select Month"
          ariaLabel="Filter collections by month"
        />
        <select
          aria-label="Filter by Payment Method"
          value={methodFilter}
          onChange={(e) =>
            setMethodFilter(e.target.value as FeePayment["method"] | "All")
          }
          className="h-[38px] rounded-[10px] border border-[#DDE3EC] bg-[#FBFCFE] px-3 text-[13px] font-semibold text-ink focus:border-brand focus:outline-none"
        >
          <option value="All">All Methods</option>
          <option value="Bank Transfer">Bank Transfer</option>
          <option value="Cash">Cash</option>
          <option value="Online (1Link)">Online (1Link)</option>
          <option value="Card">Card</option>
          <option value="Cheque">Cheque</option>
        </select>
      </div>

      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <DataTable
          columns={columns}
          data={filtered}
          rowKey={(p) => p.id}
          emptyText="No payments recorded for the selected filters."
        />
      </section>

      <Modal
        open={Boolean(activeReceipt)}
        onClose={() => setActiveReceipt(null)}
        title={`Official Fee Receipt · ${activeReceipt?.id ?? ""}`}
        subtitle="Beaconwood Academy · Campus 1 — DHA · Session 2026–27"
        footer={
          <>
            <Button variant="secondary" onClick={() => setActiveReceipt(null)}>
              Close
            </Button>
            <Button onClick={() => window.print()}>
              <Printer className="h-3.5 w-3.5" />
              Print Receipt
            </Button>
          </>
        }
      >
        {activeReceipt ? (
          <div className="space-y-2 rounded-xl border border-line bg-fill-2 p-4 text-[13px]">
            <div className="flex justify-between">
              <span className="text-ink-2">Student</span>
              <span className="font-semibold text-ink">
                {getStudent(activeReceipt.student_id)?.name}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-2">Challan Reference</span>
              <span className="font-mono font-semibold text-ink">
                {activeReceipt.challan_id}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-2">Payment Date</span>
              <span className="font-semibold text-ink">
                {formatDate(activeReceipt.date)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-2">Method</span>
              <Badge tone="blue">{activeReceipt.method}</Badge>
            </div>
            <div className="flex justify-between border-t border-line pt-2.5 text-[15px] font-bold text-emerald-700">
              <span>Amount Received</span>
              <span className="font-mono">{formatPKR(activeReceipt.amount)}</span>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
