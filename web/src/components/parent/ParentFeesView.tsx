"use client";

import React, { useState } from "react";
import { Printer } from "lucide-react";
import type { FeeChallan } from "@/lib/types/domain";
import { useParent } from "@/lib/services/parentStore";
import {
  exportPrintPDF,
  formatDate,
  formatMonth,
  formatPKR,
} from "@/lib/utils/format";
import { ChildSwitcher } from "@/components/parent/ChildSwitcher";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

const ST_TONE: Record<FeeChallan["status"], BadgeTone> = {
  Paid: "green",
  Partial: "amber",
  Unpaid: "blue",
  Overdue: "red",
};

function calcTotal(c: FeeChallan): number {
  const extras = (c.extraCharges ?? []).reduce((a, x) => a + x.amount, 0);
  return Math.max(
    0,
    c.tuition + c.activity + c.computer + extras - c.discountAmount + c.fine
  );
}

export function ParentFeesView() {
  const { activeChild, challansList } = useParent();
  const [selected, setSelected] = useState<FeeChallan | null>(null);

  const handlePrintVoucherPDF = (c: FeeChallan) => {
    const rows: Array<Array<string | number>> = [
      ["Tuition Fee", formatPKR(c.tuition)],
      ...(c.activity > 0 ? [["Activity Fee", formatPKR(c.activity)]] : []),
      ...(c.computer > 0 ? [["Computer Lab", formatPKR(c.computer)]] : []),
      ...(c.extraCharges ?? []).map((x) => [x.label, formatPKR(x.amount)]),
      ...(c.discountAmount > 0
        ? [
            [
              `Discount (${c.discountReason ?? c.discountType ?? "Concession"})`,
              `- ${formatPKR(c.discountAmount)}`,
            ],
          ]
        : []),
      ["Total Payable", formatPKR(calcTotal(c))],
      ["Amount Paid", formatPKR(c.paid)],
      ["Balance Due", formatPKR(Math.max(0, calcTotal(c) - c.paid))],
    ];
    exportPrintPDF(
      `Fee Voucher · ${activeChild.name}`,
      `${c.id} · ${activeChild.className} · ${formatMonth(c.month)} · Due ${formatDate(c.dueDate)}`,
      ["Fee Item", "Amount (PKR)"],
      rows
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            Fees &amp; Challans
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Monthly fee vouchers and printable PDF receipts for{" "}
            <strong>{activeChild.name}</strong>.
          </p>
        </div>
        <ChildSwitcher />
      </div>

      {/* Ultra-Minimalist Non-Technical Fee Cards (Zero CSV buttons) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {challansList.map((c) => {
          const total = calcTotal(c);
          const balance = Math.max(0, total - c.paid);
          return (
            <article
              key={c.id}
              className="flex flex-col rounded-2xl border border-line bg-surface p-5 shadow-sg-xs"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <div>
                  <div className="font-display text-[16px] font-bold text-ink">
                    {formatMonth(c.month)} Fee Voucher
                  </div>
                  <div className="font-mono text-[12px] text-ink-muted">
                    {c.id} · Due {formatDate(c.dueDate)}
                  </div>
                </div>
                <Badge tone={ST_TONE[c.status]}>{c.status}</Badge>
              </div>

              <div className="flex-1 divide-y divide-line rounded-xl border border-line bg-fill-2 px-3.5 py-2 text-[13px]">
                <div className="flex justify-between py-1.5">
                  <span className="text-ink-2">Tuition Fee</span>
                  <span className="font-mono font-semibold text-ink">
                    {formatPKR(c.tuition)}
                  </span>
                </div>
                {c.activity > 0 ? (
                  <div className="flex justify-between py-1.5">
                    <span className="text-ink-2">Activity Fee</span>
                    <span className="font-mono font-semibold text-ink">
                      {formatPKR(c.activity)}
                    </span>
                  </div>
                ) : null}
                {(c.extraCharges ?? []).map((x) => (
                  <div key={x.id} className="flex justify-between py-1.5">
                    <span className="font-medium text-brand">{x.label}</span>
                    <span className="font-mono font-semibold text-brand">
                      {formatPKR(x.amount)}
                    </span>
                  </div>
                ))}
                {c.discountAmount > 0 ? (
                  <div className="flex justify-between py-1.5 text-emerald-700">
                    <span>{c.discountReason ?? "Fee Concession"}</span>
                    <span className="font-mono font-semibold">
                      − {formatPKR(c.discountAmount)}
                    </span>
                  </div>
                ) : null}
                <div className="flex justify-between py-2 text-[14px] font-bold text-ink">
                  <span>{balance > 0 ? "Amount Due" : "Total Paid"}</span>
                  <span className="font-mono">
                    {formatPKR(balance > 0 ? balance : total)}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setSelected(c)}
                >
                  View Details
                </Button>
                <Button
                  size="sm"
                  onClick={() => handlePrintVoucherPDF(c)}
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print / Save PDF
                </Button>
              </div>
            </article>
          );
        })}
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Fee Voucher · ${selected ? formatMonth(selected.month) : ""}`}
        subtitle={
          selected
            ? `${activeChild.name} · ${activeChild.className} · Voucher ${selected.id}`
            : undefined
        }
        footer={
          selected ? (
            <>
              <Button variant="secondary" onClick={() => setSelected(null)}>
                Close
              </Button>
              <Button onClick={() => handlePrintVoucherPDF(selected)}>
                <Printer className="h-3.5 w-3.5" />
                Print / Save PDF
              </Button>
            </>
          ) : null
        }
      >
        {selected ? (
          <div className="space-y-2 rounded-xl border border-line bg-fill-2 p-4 text-[13px]">
            <div className="flex justify-between">
              <span className="text-ink-2">Due Date</span>
              <span className="font-semibold text-ink">
                {formatDate(selected.dueDate)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-2">Total Payable</span>
              <span className="font-mono font-bold text-ink">
                {formatPKR(calcTotal(selected))}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-2">Paid So Far</span>
              <span className="font-mono font-semibold text-emerald-700">
                {formatPKR(selected.paid)}
              </span>
            </div>
            <div className="flex justify-between border-t border-line pt-2 font-bold text-ink">
              <span>Remaining Balance</span>
              <span className="font-mono">
                {formatPKR(Math.max(0, calcTotal(selected) - selected.paid))}
              </span>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
