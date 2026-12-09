"use client";

import React, { useMemo, useState } from "react";
import {
  Award,
  Calendar,
  FileText,
  Layers,
  Pencil,
  Plus,
  Printer,
  Search,
  Sliders,
  Trash2,
  Wallet,
} from "lucide-react";
import type {
  FeeChallan,
  FeeDiscountType,
  FeePayment,
} from "@/lib/types/domain";
import {
  challanBalance,
  challanTotal,
  useAccountant,
  type ClassFeeRule,
} from "@/lib/services/accountantStore";
import {
  downloadCSV,
  exportPrintPDF,
  formatDate,
  formatMonth,
  formatPKR,
} from "@/lib/utils/format";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { DatePicker } from "@/components/ui/DatePicker";
import { ExportButtons } from "@/components/ui/ExportButtons";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";

const STATUS_TONE: Record<FeeChallan["status"], BadgeTone> = {
  Paid: "green",
  Partial: "amber",
  Unpaid: "blue",
  Overdue: "red",
};

export function FeesChallansView() {
  const {
    students,
    classFees,
    discountRules,
    lateFinePKR,
    monthlyActivities,
    challans,
    updateClassFee,
    updateDiscountRules,
    addMonthlyActivity,
    removeMonthlyActivity,
    generateBulkChallans,
    customizeChallan,
    recordPayment,
    getStudent,
  } = useAccountant();
  const { toast } = useToast();

  const [tab, setTab] = useState<"challans" | "structure">("challans");
  const [statusFilter, setStatusFilter] = useState<FeeChallan["status"] | "All">("All");
  const [monthFilter, setMonthFilter] = useState("");
  const [query, setQuery] = useState("");

  // Active Voucher Modal
  const [voucherId, setVoucherId] = useState<string | null>(null);
  const activeVoucher = useMemo(
    () => challans.find((c) => c.id === voucherId) ?? null,
    [challans, voucherId]
  );

  // Customize Voucher Modal
  const [customOpen, setCustomOpen] = useState(false);
  const [cDiscType, setCDiscType] = useState<FeeDiscountType>("None");
  const [cDiscAmt, setCDiscAmt] = useState(0);
  const [cDiscReason, setCDiscReason] = useState("");
  const [cExtraLabel, setCExtraLabel] = useState("");
  const [cExtraAmt, setCExtraAmt] = useState(0);
  const [cInstCount, setCInstCount] = useState<1 | 2 | 3>(1);

  // Add Activity Charge Modal
  const [actOpen, setActOpen] = useState(false);
  const [actMonth, setActMonth] = useState("2026-12");
  const [actClass, setActClass] = useState("All");
  const [actLabel, setActLabel] = useState("");
  const [actAmount, setActAmount] = useState(1500);

  // Bulk Generate Modal
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkMonth, setBulkMonth] = useState("2027-01");
  const [bulkDue, setBulkDue] = useState("2027-01-10");
  const [bulkExtraLabel, setBulkExtraLabel] = useState("");
  const [bulkExtraAmt, setBulkExtraAmt] = useState(0);
  const [bulkApplyDisc, setBulkApplyDisc] = useState(true);

  // Record Payment Modal
  const [payChallan, setPayChallan] = useState<FeeChallan | null>(null);
  const [payAmount, setPayAmount] = useState(0);
  const [payMethod, setPayMethod] = useState<FeePayment["method"]>("Bank Transfer");

  // Edit Class Fee Modal
  const [editFee, setEditFee] = useState<ClassFeeRule | null>(null);
  const [fTuition, setFTuition] = useState(0);
  const [fActivity, setFActivity] = useState(0);
  const [fComputer, setFComputer] = useState(0);

  // Edit Discount Rules Modal
  const [rulesOpen, setRulesOpen] = useState(false);
  const [rSib, setRSib] = useState(discountRules.siblingSecondChildPct);
  const [rStaff, setRStaff] = useState(discountRules.teacherChildPct);
  const [rMerit, setRMerit] = useState(discountRules.meritDefaultPct);
  const [rRef, setRRef] = useState(discountRules.referenceDefaultPct);
  const [rCap, setRCap] = useState(discountRules.customMaxPct);
  const [rFine, setRFine] = useState(lateFinePKR);

  const classOptions = Array.from(new Set(students.map((s) => s.className)));

  const filteredChallans = useMemo(() => {
    const q = query.trim().toLowerCase();
    return challans.filter((c) => {
      if (statusFilter !== "All" && c.status !== statusFilter) return false;
      if (monthFilter && c.month !== monthFilter) return false;
      if (q) {
        const st = getStudent(c.student_id);
        const match =
          c.id.toLowerCase().includes(q) ||
          (st?.name.toLowerCase().includes(q) ?? false);
        if (!match) return false;
      }
      return true;
    });
  }, [challans, getStudent, monthFilter, query, statusFilter]);

  const openCustomize = (c: FeeChallan) => {
    setCDiscType(c.discountType ?? "None");
    setCDiscAmt(c.discountAmount);
    setCDiscReason(c.discountReason ?? "");
    const firstExtra = c.extraCharges?.[0];
    setCExtraLabel(firstExtra?.label ?? "");
    setCExtraAmt(firstExtra?.amount ?? 0);
    const inst = c.installments?.length;
    setCInstCount(inst === 2 || inst === 3 ? inst : 1);
    setCustomOpen(true);
  };

  const handleDiscTypeChange = (next: FeeDiscountType, tuition: number) => {
    setCDiscType(next);
    const pctMap: Partial<Record<FeeDiscountType, number>> = {
      None: 0,
      Sibling: discountRules.siblingSecondChildPct,
      "Teacher Child": discountRules.teacherChildPct,
      Merit: discountRules.meritDefaultPct,
      Reference: discountRules.referenceDefaultPct,
    };
    if (next in pctMap) {
      setCDiscAmt(Math.round((tuition * (pctMap[next] ?? 0)) / 100));
    }
  };

  const handleSaveCustomize = () => {
    if (!activeVoucher) return;
    if (
      (cDiscType === "Custom" || cDiscType === "Reference") &&
      cDiscAmt > 0 &&
      !cDiscReason.trim()
    ) {
      toast(
        "Please enter a Reason or Reference Name for Custom/Reference discounts.",
        "error"
      );
      return;
    }
    customizeChallan(activeVoucher.id, {
      discountType: cDiscType,
      discountAmount: cDiscAmt,
      discountReason: cDiscReason,
      extraCharges:
        cExtraLabel.trim() && cExtraAmt > 0
          ? [{ id: `ext-${Date.now()}`, label: cExtraLabel.trim(), amount: cExtraAmt }]
          : [],
      installmentCount: cInstCount,
    });
    setCustomOpen(false);
    toast("Voucher updated with discounts, activity charges & installments.", "ok");
  };

  const handleApplyActivity = () => {
    if (!actLabel.trim() || actAmount <= 0) {
      toast("Enter an activity name and valid PKR amount.", "error");
      return;
    }
    const count = addMonthlyActivity({
      month: actMonth,
      className: actClass,
      label: actLabel.trim(),
      amount: actAmount,
    });
    setActLabel("");
    setActOpen(false);
    toast(
      `${actLabel.trim()} (${formatPKR(actAmount)}) applied to ${count} existing challans + auto-applied to future ${formatMonth(actMonth)} vouchers.`,
      "ok"
    );
  };

  const handleBulkGenerate = () => {
    const count = generateBulkChallans({
      month: bulkMonth,
      dueDate: bulkDue,
      grades: classFees.map((f) => f.grade),
      applyDiscounts: bulkApplyDisc,
      extraLabel: bulkExtraLabel,
      extraAmount: bulkExtraAmt,
    });
    if (count === 0) {
      toast(`Challans for ${formatMonth(bulkMonth)} already exist.`, "warn");
      return;
    }
    setBulkOpen(false);
    setBulkExtraLabel("");
    setBulkExtraAmt(0);
    toast(`Generated ${count} challans for ${formatMonth(bulkMonth)}.`, "ok");
  };

  const handleRecordPayment = () => {
    if (!payChallan || payAmount <= 0) {
      toast("Enter a valid payment amount.", "error");
      return;
    }
    const rc = recordPayment({
      challan_id: payChallan.id,
      amount: payAmount,
      method: payMethod,
      date: "2026-12-08",
    });
    if (rc) {
      toast(`Receipt ${rc.id} recorded for ${formatPKR(rc.amount)}.`, "ok");
      setPayChallan(null);
    }
  };

  const handleCSV = () => {
    downloadCSV("skolgrid-challans.csv", [
      ["Challan", "Student", "Month", "Due Date", "Payable (PKR)", "Paid (PKR)", "Balance (PKR)", "Status"],
      ...filteredChallans.map((c) => [
        c.id,
        getStudent(c.student_id)?.name ?? c.student_id,
        c.month,
        c.dueDate,
        challanTotal(c),
        c.paid,
        challanBalance(c),
        c.status,
      ]),
    ]);
    toast("Challans CSV exported.", "ok");
  };

  const handlePDF = () => {
    exportPrintPDF(
      "Fee Challan Register",
      `Campus 1 — DHA · ${filteredChallans.length} challans`,
      ["Challan", "Student", "Month", "Payable", "Paid", "Balance", "Status"],
      filteredChallans.map((c) => [
        c.id,
        getStudent(c.student_id)?.name ?? c.student_id,
        formatMonth(c.month),
        formatPKR(challanTotal(c)),
        formatPKR(c.paid),
        formatPKR(challanBalance(c)),
        c.status,
      ])
    );
  };

  const challanCols: Column<FeeChallan>[] = [
    {
      key: "id",
      header: "Challan",
      render: (c) => (
        <button
          type="button"
          onClick={() => setVoucherId(c.id)}
          className="font-mono text-[12.5px] font-bold text-brand hover:underline"
        >
          {c.id}
        </button>
      ),
    },
    {
      key: "stu",
      header: "Student",
      render: (c) => {
        const st = getStudent(c.student_id);
        return (
          <div>
            <div className="font-semibold text-ink">{st?.name ?? c.student_id}</div>
            <div className="text-[11.5px] text-ink-muted">{st?.className}</div>
          </div>
        );
      },
    },
    {
      key: "month",
      header: "Month",
      render: (c) => <span className="text-[12.5px] text-ink-2">{formatMonth(c.month)}</span>,
    },
    {
      key: "payable",
      header: "Payable",
      render: (c) => <span className="font-semibold text-ink">{formatPKR(challanTotal(c))}</span>,
    },
    {
      key: "paid",
      header: "Paid",
      render: (c) => <span className="font-semibold text-emerald-700">{formatPKR(c.paid)}</span>,
    },
    {
      key: "bal",
      header: "Balance",
      render: (c) => <span className="font-semibold text-amber-700">{formatPKR(challanBalance(c))}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (c) => <Badge tone={STATUS_TONE[c.status]}>{c.status}</Badge>,
    },
    {
      key: "act",
      header: "Action",
      render: (c) => (
        <div className="inline-flex items-center gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => setVoucherId(c.id)}>
            Voucher
          </Button>
          {challanBalance(c) > 0 ? (
            <Button
              size="sm"
              onClick={() => {
                setPayChallan(c);
                setPayAmount(challanBalance(c));
              }}
            >
              Pay
            </Button>
          ) : null}
        </div>
      ),
    },
  ];

  const feeCols: Column<ClassFeeRule>[] = [
    {
      key: "grade",
      header: "Class",
      render: (f) => <span className="font-semibold text-ink">{f.grade}</span>,
    },
    {
      key: "tuition",
      header: "Tuition",
      render: (f) => <span className="font-mono text-[12.5px]">{formatPKR(f.tuition)}</span>,
    },
    {
      key: "act",
      header: "Activity",
      render: (f) => <span className="font-mono text-[12.5px]">{formatPKR(f.activity)}</span>,
    },
    {
      key: "comp",
      header: "Computer",
      render: (f) => (
        <span className="font-mono text-[12.5px]">
          {f.computer ? formatPKR(f.computer) : "—"}
        </span>
      ),
    },
    {
      key: "tot",
      header: "Monthly Total",
      render: (f) => (
        <span className="font-mono font-bold text-ink">
          {formatPKR(f.tuition + f.activity + f.computer)}
        </span>
      ),
    },
    {
      key: "edit",
      header: "Edit",
      render: (f) => (
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            setEditFee(f);
            setFTuition(f.tuition);
            setFActivity(f.activity);
            setFComputer(f.computer);
          }}
        >
          Edit
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Clean Page Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            Fees &amp; Challans
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Issued fee challans, custom voucher concessions, monthly event
            charges, installments, and fee structure rules.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {tab === "challans" ? (
            <ExportButtons onCSV={handleCSV} onPDF={handlePDF} />
          ) : null}
          <Button id="sg-bulk-challans-btn" onClick={() => setBulkOpen(true)}>
            <FileText className="h-4 w-4" />
            Generate Bulk Challans
          </Button>
        </div>
      </div>

      {/* Tab Bar + Right-Aligned Add Activity Charge */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab("challans")}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-[13px] font-semibold transition ${
              tab === "challans"
                ? "bg-navy text-white shadow-sg-xs"
                : "border border-line bg-surface text-ink-2 hover:text-ink"
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            Challan Register ({challans.length})
          </button>
          <button
            type="button"
            id="sg-fee-rules-tab-btn"
            onClick={() => setTab("structure")}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-[13px] font-semibold transition ${
              tab === "structure"
                ? "bg-navy text-white shadow-sg-xs"
                : "border border-line bg-surface text-ink-2 hover:text-ink"
            }`}
          >
            <Sliders className="h-3.5 w-3.5" />
            Fee Structure &amp; Rules
          </button>
        </div>

        <Button
          size="sm"
          variant="secondary"
          id="sg-add-activity-charge-btn"
          onClick={() => setActOpen(true)}
        >
          <Plus className="h-3.5 w-3.5" />
          Add Activity Charge
        </Button>
      </div>

      {/* TAB 1: Challan Register */}
      {tab === "challans" ? (
        <>
          <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-line bg-surface p-4 shadow-sg-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              {(["All", "Paid", "Partial", "Unpaid", "Overdue"] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-lg px-2.5 py-1.5 text-[12px] font-semibold transition ${
                      statusFilter === st
                        ? "bg-navy text-white"
                        : "bg-fill-2 text-ink-2 hover:bg-fill"
                    }`}
                  >
                    {st}
                  </button>
                )
              )}
            </div>

            <DatePicker
              mode="month"
              value={monthFilter}
              onChange={setMonthFilter}
              placeholder="Select Month"
              ariaLabel="Filter challans by month"
            />

            <div className="relative min-w-[190px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search student or challan…"
                className="h-[38px] w-full rounded-[10px] border border-[#DDE3EC] bg-[#FBFCFE] pl-9 pr-3 text-[13px] text-ink focus:border-brand focus:bg-surface focus:outline-none"
              />
            </div>
          </div>

          <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
            <DataTable
              columns={challanCols}
              data={filteredChallans}
              rowKey={(c) => c.id}
              emptyText="No challans match the selected filters."
            />
          </section>
        </>
      ) : (
        /* TAB 2: Fee Structure & Rules + Monthly Activities */
        <div className="space-y-6">
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
              <div className="mb-4 flex items-center gap-2">
                <Layers className="h-4 w-4 text-brand" />
                <div>
                  <h2 className="font-display text-[16px] font-bold text-ink">
                    Class Fee Structure
                  </h2>
                  <p className="text-[12.5px] text-ink-2">
                    Base monthly charges per student (PKR).
                  </p>
                </div>
              </div>
              <DataTable
                columns={feeCols}
                data={classFees}
                rowKey={(f) => f.grade}
              />
            </section>

            <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-amber-600" />
                  <div>
                    <h2 className="font-display text-[16px] font-bold text-ink">
                      Discount &amp; Concession Rules
                    </h2>
                    <p className="text-[12.5px] text-ink-2">
                      Default percentages synced with School Admin setup.
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  id="sg-ac-edit-rules-btn"
                  onClick={() => {
                    setRSib(discountRules.siblingSecondChildPct);
                    setRStaff(discountRules.teacherChildPct);
                    setRMerit(discountRules.meritDefaultPct);
                    setRRef(discountRules.referenceDefaultPct);
                    setRCap(discountRules.customMaxPct);
                    setRFine(lateFinePKR);
                    setRulesOpen(true);
                  }}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit Rules
                </Button>
              </div>

              <div className="divide-y divide-line text-[13.5px]">
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-ink-2">Sibling Discount</span>
                  <Badge tone="blue">{discountRules.siblingSecondChildPct}% off</Badge>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-ink-2">Teacher / Staff Child</span>
                  <Badge tone="green">{discountRules.teacherChildPct}% off</Badge>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-ink-2">Merit Scholarship</span>
                  <Badge tone="blue">{discountRules.meritDefaultPct}% off</Badge>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-ink-2">Reference-Based Discount</span>
                  <Badge tone="amber">{discountRules.referenceDefaultPct}% off</Badge>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-ink-2">Custom Discount Cap</span>
                  <Badge tone="gray">Up to {discountRules.customMaxPct}%</Badge>
                </div>
                <div className="flex items-center justify-between pt-3 font-semibold text-ink">
                  <span>Late Payment Fine</span>
                  <span className="font-mono">{formatPKR(lateFinePKR)} flat</span>
                </div>
              </div>
            </section>
          </div>

          {/* Monthly Activities & Event Charges Card */}
          <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-emerald-600" />
                <div>
                  <h2 className="font-display text-[16px] font-bold text-ink">
                    Monthly Activities &amp; Event Charges
                  </h2>
                  <p className="text-[12.5px] text-ink-2">
                    One-off charges (e.g. Sports Week, Field Trip) auto-applied
                    to all challans of the selected class &amp; month.
                  </p>
                </div>
              </div>
              <Button size="sm" onClick={() => setActOpen(true)}>
                <Plus className="h-3.5 w-3.5" />
                Add Activity Charge
              </Button>
            </div>

            {monthlyActivities.length === 0 ? (
              <p className="rounded-xl border border-dashed border-line-2 bg-fill-2 px-4 py-6 text-center text-[13px] text-ink-muted">
                No monthly event charges scheduled yet. Click{" "}
                <strong>+ Add Activity Charge</strong> to apply an event fee
                (such as Sports Week) across an entire class automatically.
              </p>
            ) : (
              <div className="divide-y divide-line">
                {monthlyActivities.map((act) => (
                  <div
                    key={act.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-semibold text-ink">{act.label}</span>
                      <Badge tone="blue">
                        {act.className === "All" ? "All Classes" : act.className}
                      </Badge>
                      <Badge tone="gray">{formatMonth(act.month)}</Badge>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-ink">
                        {formatPKR(act.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          removeMonthlyActivity(act.id);
                          toast(`Removed ${act.label}.`, "info");
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1 text-[12px] font-semibold text-ink-2 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* 3-Copy Fee Voucher Modal */}
      <Modal
        open={Boolean(activeVoucher) && !customOpen}
        onClose={() => setVoucherId(null)}
        title={`Fee Voucher · ${
          activeVoucher
            ? getStudent(activeVoucher.student_id)?.name ?? activeVoucher.student_id
            : ""
        }`}
        subtitle={
          activeVoucher
            ? `${activeVoucher.id} · ${formatMonth(activeVoucher.month)} · Due ${formatDate(activeVoucher.dueDate)}`
            : undefined
        }
        footer={
          activeVoucher ? (
            <>
              <Button variant="secondary" onClick={() => setVoucherId(null)}>
                Close
              </Button>
              <Button
                variant="secondary"
                id="sg-open-customize-voucher-btn"
                onClick={() => openCustomize(activeVoucher)}
              >
                <Sliders className="h-3.5 w-3.5" />
                Customize Voucher
              </Button>
              {challanBalance(activeVoucher) > 0 ? (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setPayChallan(activeVoucher);
                    setPayAmount(challanBalance(activeVoucher));
                    setVoucherId(null);
                  }}
                >
                  <Wallet className="h-3.5 w-3.5" />
                  Record Payment
                </Button>
              ) : null}
              <Button onClick={() => window.print()}>
                <Printer className="h-3.5 w-3.5" />
                Print Voucher
              </Button>
            </>
          ) : null
        }
      >
        {activeVoucher ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-line bg-fill-2 p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-[12px] font-bold text-navy">
                  {activeVoucher.id} · Bank / School / Parent Copy
                </span>
                <Badge tone={STATUS_TONE[activeVoucher.status]}>
                  {activeVoucher.status}
                </Badge>
              </div>
              <div className="divide-y divide-line text-[13px]">
                <div className="flex justify-between py-1.5">
                  <span className="text-ink-2">Tuition Fee</span>
                  <span className="font-mono font-semibold text-ink">
                    {formatPKR(activeVoucher.tuition)}
                  </span>
                </div>
                {activeVoucher.activity > 0 ? (
                  <div className="flex justify-between py-1.5">
                    <span className="text-ink-2">Activity Fee</span>
                    <span className="font-mono font-semibold text-ink">
                      {formatPKR(activeVoucher.activity)}
                    </span>
                  </div>
                ) : null}
                {activeVoucher.computer > 0 ? (
                  <div className="flex justify-between py-1.5">
                    <span className="text-ink-2">Computer Lab</span>
                    <span className="font-mono font-semibold text-ink">
                      {formatPKR(activeVoucher.computer)}
                    </span>
                  </div>
                ) : null}
                {(activeVoucher.extraCharges ?? []).map((ext) => (
                  <div key={ext.id} className="flex justify-between py-1.5">
                    <span className="font-medium text-brand">{ext.label}</span>
                    <span className="font-mono font-semibold text-brand">
                      {formatPKR(ext.amount)}
                    </span>
                  </div>
                ))}
                {activeVoucher.discountAmount > 0 ? (
                  <div className="flex justify-between py-1.5 text-emerald-700">
                    <span>
                      Discount ({activeVoucher.discountType ?? "Concession"}
                      {activeVoucher.discountReason
                        ? ` · ${activeVoucher.discountReason}`
                        : ""}
                      )
                    </span>
                    <span className="font-mono font-semibold">
                      − {formatPKR(activeVoucher.discountAmount)}
                    </span>
                  </div>
                ) : null}
                {activeVoucher.fine > 0 ? (
                  <div className="flex justify-between py-1.5 text-rose-700">
                    <span>Late Payment Fine</span>
                    <span className="font-mono font-semibold">
                      {formatPKR(activeVoucher.fine)}
                    </span>
                  </div>
                ) : null}
                <div className="flex justify-between pt-2.5 text-[14px] font-bold text-ink">
                  <span>Payable By Due Date</span>
                  <span className="font-mono">
                    {formatPKR(challanTotal(activeVoucher))}
                  </span>
                </div>
              </div>

              {activeVoucher.installments &&
              activeVoucher.installments.length > 1 ? (
                <div className="mt-3 rounded-lg border border-blue-200 bg-blue-50/60 p-3 text-[12px]">
                  <div className="mb-1.5 font-bold text-navy">
                    Installment Plan ({activeVoucher.installments.length} parts)
                  </div>
                  <div className="space-y-1">
                    {activeVoucher.installments.map((ins) => (
                      <div key={ins.id} className="flex justify-between">
                        <span className="text-ink-2">
                          {ins.label} · Due {formatDate(ins.dueDate)}
                        </span>
                        <span className="font-mono font-semibold text-ink">
                          {formatPKR(ins.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Customize Voucher Modal */}
      <Modal
        open={customOpen && Boolean(activeVoucher)}
        onClose={() => setCustomOpen(false)}
        title="Customize Fee Voucher"
        subtitle="Apply Custom/Reference/Teacher Child discounts, extra activity charges, or installment splits."
        footer={
          <>
            <Button variant="secondary" onClick={() => setCustomOpen(false)}>
              Back To Voucher
            </Button>
            <Button id="sg-save-customize-voucher-btn" onClick={handleSaveCustomize}>
              Save &amp; Preview Voucher
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="sg-cv-type"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Concession Type
              </label>
              <select
                id="sg-cv-type"
                value={cDiscType}
                onChange={(e) =>
                  handleDiscTypeChange(
                    e.target.value as FeeDiscountType,
                    activeVoucher?.tuition ?? 14000
                  )
                }
                className="sg-modal-input"
              >
                <option value="None">None</option>
                <option value="Sibling">
                  Sibling ({discountRules.siblingSecondChildPct}%)
                </option>
                <option value="Teacher Child">
                  Teacher Child ({discountRules.teacherChildPct}%)
                </option>
                <option value="Merit">
                  Merit ({discountRules.meritDefaultPct}%)
                </option>
                <option value="Reference">
                  Reference ({discountRules.referenceDefaultPct}%)
                </option>
                <option value="Custom">Custom Discount</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="sg-cv-amt"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Discount Amount (PKR)
              </label>
              <input
                id="sg-cv-amt"
                type="number"
                min={0}
                value={cDiscAmt}
                onChange={(e) => setCDiscAmt(Number(e.target.value))}
                className="sg-modal-input font-mono"
              />
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="sg-cv-reason"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Reason / Reference Name
              </label>
              <input
                id="sg-cv-reason"
                type="text"
                value={cDiscReason}
                onChange={(e) => setCDiscReason(e.target.value)}
                className="sg-modal-input"
                placeholder="Required for Custom or Reference discounts"
              />
            </div>
            <div>
              <label
                htmlFor="sg-cv-extra-lbl"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Activity / Event Name
              </label>
              <input
                id="sg-cv-extra-lbl"
                type="text"
                value={cExtraLabel}
                onChange={(e) => setCExtraLabel(e.target.value)}
                className="sg-modal-input"
                placeholder="e.g. Sports Week"
              />
            </div>
            <div>
              <label
                htmlFor="sg-cv-extra-amt"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Activity Amount (PKR)
              </label>
              <input
                id="sg-cv-extra-amt"
                type="number"
                min={0}
                step={100}
                value={cExtraAmt}
                onChange={(e) => setCExtraAmt(Number(e.target.value))}
                className="sg-modal-input font-mono"
              />
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="sg-cv-inst"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Installment Payment Plan
              </label>
              <select
                id="sg-cv-inst"
                value={cInstCount}
                onChange={(e) =>
                  setCInstCount(Number(e.target.value) as 1 | 2 | 3)
                }
                className="sg-modal-input"
              >
                <option value={1}>Single Payment (Full Amount)</option>
                <option value={2}>2 Installments (50% / 50%)</option>
                <option value={3}>3 Installments (Equal Split)</option>
              </select>
            </div>
          </div>
        </div>
      </Modal>

      {/* Add Monthly Activity Charge Modal */}
      <Modal
        open={actOpen}
        onClose={() => setActOpen(false)}
        title="Add Monthly Activity / Event Charge"
        subtitle="Auto-applies to every student's challan in the selected class and month."
        footer={
          <>
            <Button variant="secondary" onClick={() => setActOpen(false)}>
              Cancel
            </Button>
            <Button id="sg-apply-activity-btn" onClick={handleApplyActivity}>
              Add To Challans
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="sg-act-month"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Billing Month
            </label>
            <select
              id="sg-act-month"
              value={actMonth}
              onChange={(e) => setActMonth(e.target.value)}
              className="sg-modal-input"
            >
              <option value="2026-12">Dec 2026</option>
              <option value="2027-01">Jan 2027</option>
              <option value="2027-02">Feb 2027</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="sg-act-cls"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Apply To Class
            </label>
            <select
              id="sg-act-cls"
              value={actClass}
              onChange={(e) => setActClass(e.target.value)}
              className="sg-modal-input"
            >
              <option value="All">All Classes</option>
              {classOptions.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="sg-act-label"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Activity / Event Name
            </label>
            <input
              id="sg-act-label"
              type="text"
              value={actLabel}
              onChange={(e) => setActLabel(e.target.value)}
              className="sg-modal-input"
              placeholder="e.g. Sports Week"
            />
          </div>
          <div>
            <label
              htmlFor="sg-act-amt"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Amount (PKR)
            </label>
            <input
              id="sg-act-amt"
              type="number"
              min={100}
              step={100}
              value={actAmount}
              onChange={(e) => setActAmount(Number(e.target.value))}
              className="sg-modal-input font-mono"
            />
          </div>
        </div>
      </Modal>

      {/* Generate Bulk Challans Modal */}
      <Modal
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        title="Generate Bulk Challans"
        subtitle="Create monthly vouchers for all classes with automatic discounts and optional event charges."
        footer={
          <>
            <Button variant="secondary" onClick={() => setBulkOpen(false)}>
              Cancel
            </Button>
            <Button id="sg-confirm-bulk-btn" onClick={handleBulkGenerate}>
              Generate Challans
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="sg-bulk-month"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Billing Month
            </label>
            <select
              id="sg-bulk-month"
              value={bulkMonth}
              onChange={(e) => setBulkMonth(e.target.value)}
              className="sg-modal-input"
            >
              <option value="2027-01">Jan 2027</option>
              <option value="2027-02">Feb 2027</option>
              <option value="2027-03">Mar 2027</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="sg-bulk-due"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Due Date
            </label>
            <input
              id="sg-bulk-due"
              type="date"
              value={bulkDue}
              onChange={(e) => setBulkDue(e.target.value)}
              className="sg-modal-input"
            />
          </div>
          <div>
            <label
              htmlFor="sg-bulk-ext-lbl"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Activity / Event (Optional)
            </label>
            <input
              id="sg-bulk-ext-lbl"
              type="text"
              value={bulkExtraLabel}
              onChange={(e) => setBulkExtraLabel(e.target.value)}
              className="sg-modal-input"
              placeholder="e.g. Sports Week"
            />
          </div>
          <div>
            <label
              htmlFor="sg-bulk-ext-amt"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Activity Amount (PKR)
            </label>
            <input
              id="sg-bulk-ext-amt"
              type="number"
              min={0}
              step={100}
              value={bulkExtraAmt}
              onChange={(e) => setBulkExtraAmt(Number(e.target.value))}
              className="sg-modal-input font-mono"
            />
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-[13px] font-medium text-ink sm:col-span-2">
            <input
              type="checkbox"
              checked={bulkApplyDisc}
              onChange={(e) => setBulkApplyDisc(e.target.checked)}
              className="h-4 w-4 accent-brand"
            />
            Apply student concessions (Sibling, Teacher Child, Merit, Reference)
          </label>
        </div>
      </Modal>

      {/* Record Payment Modal */}
      <Modal
        open={Boolean(payChallan)}
        onClose={() => setPayChallan(null)}
        title={`Record Payment · ${payChallan?.id ?? ""}`}
        subtitle={
          payChallan
            ? `Balance due: ${formatPKR(challanBalance(payChallan))} (supports full or installment payment)`
            : undefined
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setPayChallan(null)}>
              Cancel
            </Button>
            <Button id="sg-confirm-pay-btn" onClick={handleRecordPayment}>
              Confirm Payment
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="sg-pay-amt"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Amount Received (PKR)
            </label>
            <input
              id="sg-pay-amt"
              type="number"
              min={100}
              value={payAmount}
              onChange={(e) => setPayAmount(Number(e.target.value))}
              className="sg-modal-input font-mono"
            />
          </div>
          <div>
            <label
              htmlFor="sg-pay-method"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Payment Method
            </label>
            <select
              id="sg-pay-method"
              value={payMethod}
              onChange={(e) =>
                setPayMethod(e.target.value as FeePayment["method"])
              }
              className="sg-modal-input"
            >
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Cash">Cash</option>
              <option value="Online (1Link)">Online (1Link)</option>
              <option value="Card">Card</option>
              <option value="Cheque">Cheque</option>
            </select>
          </div>
        </div>
      </Modal>

      {/* Edit Class Fee Modal */}
      <Modal
        open={Boolean(editFee)}
        onClose={() => setEditFee(null)}
        title={`Edit Fee Structure · ${editFee?.grade ?? ""}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditFee(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!editFee) return;
                updateClassFee(editFee.grade, {
                  tuition: fTuition,
                  activity: fActivity,
                  computer: fComputer,
                });
                toast(`${editFee.grade} fee structure updated.`, "ok");
                setEditFee(null);
              }}
            >
              Save Structure
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-[12.5px] font-semibold text-ink-2">
              Tuition (PKR)
            </label>
            <input
              type="number"
              min={0}
              value={fTuition}
              onChange={(e) => setFTuition(Number(e.target.value))}
              className="sg-modal-input font-mono"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] font-semibold text-ink-2">
              Activity (PKR)
            </label>
            <input
              type="number"
              min={0}
              value={fActivity}
              onChange={(e) => setFActivity(Number(e.target.value))}
              className="sg-modal-input font-mono"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] font-semibold text-ink-2">
              Computer (PKR)
            </label>
            <input
              type="number"
              min={0}
              value={fComputer}
              onChange={(e) => setFComputer(Number(e.target.value))}
              className="sg-modal-input font-mono"
            />
          </div>
        </div>
      </Modal>

      {/* Edit Discount Rules Modal */}
      <Modal
        open={rulesOpen}
        onClose={() => setRulesOpen(false)}
        title="Discount & Concession Rules"
        subtitle="Default % rules synced with School Admin admission concessions."
        footer={
          <>
            <Button variant="secondary" onClick={() => setRulesOpen(false)}>
              Cancel
            </Button>
            <Button
              id="sg-ac-save-rules-btn"
              onClick={() => {
                updateDiscountRules(
                  {
                    siblingSecondChildPct: rSib,
                    teacherChildPct: rStaff,
                    meritDefaultPct: rMerit,
                    referenceDefaultPct: rRef,
                    customMaxPct: rCap,
                  },
                  rFine
                );
                setRulesOpen(false);
                toast("Discount & Concession rules saved.", "ok");
              }}
            >
              Save Rules
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[12.5px] font-semibold text-ink-2">
              Sibling Discount (%)
            </label>
            <input
              type="number"
              min={0}
              max={100}
              value={rSib}
              onChange={(e) => setRSib(Number(e.target.value))}
              className="sg-modal-input font-mono"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] font-semibold text-ink-2">
              Teacher / Staff Child (%)
            </label>
            <input
              type="number"
              min={0}
              max={100}
              value={rStaff}
              onChange={(e) => setRStaff(Number(e.target.value))}
              className="sg-modal-input font-mono"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] font-semibold text-ink-2">
              Merit Scholarship (%)
            </label>
            <input
              type="number"
              min={0}
              max={100}
              value={rMerit}
              onChange={(e) => setRMerit(Number(e.target.value))}
              className="sg-modal-input font-mono"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] font-semibold text-ink-2">
              Reference-Based (%)
            </label>
            <input
              type="number"
              min={0}
              max={100}
              value={rRef}
              onChange={(e) => setRRef(Number(e.target.value))}
              className="sg-modal-input font-mono"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] font-semibold text-ink-2">
              Custom Max Cap (%)
            </label>
            <input
              type="number"
              min={0}
              max={100}
              value={rCap}
              onChange={(e) => setRCap(Number(e.target.value))}
              className="sg-modal-input font-mono"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] font-semibold text-ink-2">
              Late Fine (PKR)
            </label>
            <input
              type="number"
              min={0}
              step={100}
              value={rFine}
              onChange={(e) => setRFine(Number(e.target.value))}
              className="sg-modal-input font-mono"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
