"use client";

import React, { useMemo, useState } from "react";
import { ChevronRight, Search } from "lucide-react";
import {
  challanBalance,
  challanTotal,
  useAccountant,
} from "@/lib/services/accountantStore";
import { downloadCSV, exportPrintPDF, formatPKR } from "@/lib/utils/format";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { DatePicker } from "@/components/ui/DatePicker";
import { ExportButtons } from "@/components/ui/ExportButtons";
import { useToast } from "@/components/ui/ToastProvider";

interface ClassSummaryRow {
  className: string;
  studentsCount: number;
  billed: number;
  collected: number;
  balance: number;
  rate: number;
}

interface ClassStudentRow {
  studentId: string;
  name: string;
  roll: number;
  challanId: string;
  total: number;
  paid: number;
  balance: number;
  status: "Paid" | "Partial" | "Unpaid" | "Overdue" | "Not Issued";
}

const ST_TONE: Record<ClassStudentRow["status"], BadgeTone> = {
  Paid: "green",
  Partial: "amber",
  Unpaid: "blue",
  Overdue: "red",
  "Not Issued": "gray",
};

export function ClassFeesView() {
  const { students, challans, recordPayment } = useAccountant();
  const { toast } = useToast();

  const [month, setMonth] = useState("2026-12");
  const [query, setQuery] = useState("");
  const [selectedClass, setSelectedClass] = useState<string | null>(null);

  const classRows = useMemo<ClassSummaryRow[]>(() => {
    const clsNames = Array.from(new Set(students.map((s) => s.className)));
    const q = query.trim().toLowerCase();
    return clsNames
      .filter((c) => !q || c.toLowerCase().includes(q))
      .map((className) => {
        const clsStudents = students.filter((s) => s.className === className);
        const ids = new Set(clsStudents.map((s) => s.id));
        const clsCh = challans.filter(
          (c) => (!month || c.month === month) && ids.has(c.student_id)
        );
        const billed = clsCh.reduce((a, c) => a + challanTotal(c), 0);
        const collected = clsCh.reduce(
          (a, c) => a + Math.min(c.paid, challanTotal(c)),
          0
        );
        const balance = clsCh.reduce((a, c) => a + challanBalance(c), 0);
        const rate = billed > 0 ? Math.round((collected / billed) * 100) : 0;
        return {
          className,
          studentsCount: clsStudents.length,
          billed,
          collected,
          balance,
          rate,
        };
      });
  }, [challans, month, query, students]);

  const studentRows = useMemo<ClassStudentRow[]>(() => {
    if (!selectedClass) return [];
    return students
      .filter((s) => s.className === selectedClass)
      .map((s) => {
        const ch = challans.find(
          (c) => c.student_id === s.id && (!month || c.month === month)
        );
        return {
          studentId: s.id,
          name: s.name,
          roll: s.roll,
          challanId: ch?.id ?? "—",
          total: ch ? challanTotal(ch) : 0,
          paid: ch?.paid ?? 0,
          balance: ch ? challanBalance(ch) : 0,
          status: ch?.status ?? "Not Issued",
        };
      });
  }, [challans, month, selectedClass, students]);

  const handleCSV = () => {
    if (!selectedClass) {
      downloadCSV("skolgrid-class-fees.csv", [
        ["Class", "Students", "Billed (PKR)", "Collected (PKR)", "Balance (PKR)", "Rate (%)"],
        ...classRows.map((r) => [
          r.className,
          r.studentsCount,
          r.billed,
          r.collected,
          r.balance,
          r.rate,
        ]),
      ]);
    } else {
      downloadCSV(`skolgrid-${selectedClass}-fees.csv`, [
        ["Roll", "Student", "Challan", "Total (PKR)", "Paid (PKR)", "Balance (PKR)", "Status"],
        ...studentRows.map((r) => [
          r.roll,
          r.name,
          r.challanId,
          r.total,
          r.paid,
          r.balance,
          r.status,
        ]),
      ]);
    }
    toast("Class Fees CSV exported.", "ok");
  };

  const handlePDF = () => {
    if (!selectedClass) {
      exportPrintPDF(
        "Class Fees Directory",
        `Campus 1 — DHA · ${month || "All Months"}`,
        ["Class", "Students", "Billed", "Collected", "Balance", "Rate"],
        classRows.map((r) => [
          r.className,
          r.studentsCount,
          formatPKR(r.billed),
          formatPKR(r.collected),
          formatPKR(r.balance),
          `${r.rate}%`,
        ])
      );
    } else {
      exportPrintPDF(
        `Class Fees · ${selectedClass}`,
        `Campus 1 — DHA · ${month || "All Months"}`,
        ["Roll", "Student", "Challan", "Total", "Paid", "Balance", "Status"],
        studentRows.map((r) => [
          `#${r.roll}`,
          r.name,
          r.challanId,
          formatPKR(r.total),
          formatPKR(r.paid),
          formatPKR(r.balance),
          r.status,
        ])
      );
    }
  };

  const level1Cols: Column<ClassSummaryRow>[] = [
    {
      key: "cls",
      header: "Class",
      render: (r) => <span className="font-semibold text-ink">{r.className}</span>,
    },
    {
      key: "stu",
      header: "Students",
      render: (r) => <span className="font-semibold text-ink">{r.studentsCount}</span>,
    },
    {
      key: "billed",
      header: "Billed (PKR)",
      render: (r) => <span className="font-semibold text-ink">{formatPKR(r.billed)}</span>,
    },
    {
      key: "got",
      header: "Collected (PKR)",
      render: (r) => <span className="font-bold text-emerald-700">{formatPKR(r.collected)}</span>,
    },
    {
      key: "bal",
      header: "Pending",
      render: (r) => <span className="font-semibold text-amber-700">{formatPKR(r.balance)}</span>,
    },
    {
      key: "rate",
      header: "Rate",
      render: (r) => <Badge tone={r.rate >= 90 ? "green" : "blue"}>{r.rate}%</Badge>,
    },
    {
      key: "open",
      header: "Drill Down",
      render: (r) => (
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setSelectedClass(r.className)}
        >
          Open Class
        </Button>
      ),
    },
  ];

  const level2Cols: Column<ClassStudentRow>[] = [
    {
      key: "roll",
      header: "Roll",
      render: (r) => <span className="font-mono font-semibold text-ink">#{r.roll}</span>,
    },
    {
      key: "name",
      header: "Student",
      render: (r) => <span className="font-semibold text-ink">{r.name}</span>,
    },
    {
      key: "ch",
      header: "Challan",
      render: (r) => <span className="font-mono text-[12px] text-ink-2">{r.challanId}</span>,
    },
    {
      key: "tot",
      header: "Payable",
      render: (r) => <span className="font-semibold text-ink">{formatPKR(r.total)}</span>,
    },
    {
      key: "paid",
      header: "Paid",
      render: (r) => <span className="font-semibold text-emerald-700">{formatPKR(r.paid)}</span>,
    },
    {
      key: "bal",
      header: "Balance",
      render: (r) => <span className="font-semibold text-amber-700">{formatPKR(r.balance)}</span>,
    },
    {
      key: "st",
      header: "Status",
      render: (r) => <Badge tone={ST_TONE[r.status]}>{r.status}</Badge>,
    },
    {
      key: "act",
      header: "Quick Collect",
      render: (r) =>
        r.balance > 0 && r.challanId !== "—" ? (
          <Button
            size="sm"
            onClick={() => {
              recordPayment({
                challan_id: r.challanId,
                amount: r.balance,
                method: "Cash",
                date: "2026-12-08",
              });
              toast(`Collected ${formatPKR(r.balance)} from ${r.name}.`, "ok");
            }}
          >
            Mark Paid
          </Button>
        ) : (
          <span className="text-[12px] text-ink-muted">Settled</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-1.5 flex items-center gap-1.5 text-[12.5px] font-semibold">
            <button
              type="button"
              onClick={() => setSelectedClass(null)}
              className={`rounded-md px-2 py-0.5 transition ${
                !selectedClass
                  ? "bg-navy-soft text-navy"
                  : "text-brand hover:bg-brand-soft"
              }`}
            >
              All Classes
            </button>
            {selectedClass ? (
              <>
                <ChevronRight className="h-3.5 w-3.5 text-ink-muted" />
                <span className="rounded-md bg-navy-soft px-2 py-0.5 text-navy">
                  {selectedClass}
                </span>
              </>
            ) : null}
          </div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            {selectedClass ? `Class Fees · ${selectedClass}` : "Class Fees"}
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            {selectedClass
              ? "Level 2 — Student-by-student fee status and instant collection."
              : "Level 1 — Scalable class-wise fee summary; open any class to inspect students."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <DatePicker
            mode="month"
            value={month}
            onChange={setMonth}
            placeholder="Select Month"
            ariaLabel="Filter Class Fees by Month"
          />
          <ExportButtons onCSV={handleCSV} onPDF={handlePDF} />
        </div>
      </div>

      {!selectedClass ? (
        <>
          <div className="rounded-2xl border border-line bg-surface p-4 shadow-sg-xs">
            <div className="relative max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search class…"
                className="h-9 w-full rounded-lg border border-line-2 bg-fill-2 pl-9 pr-3 text-[13px] text-ink focus:border-brand focus:bg-surface focus:outline-none"
              />
            </div>
          </div>

          <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
            <DataTable
              columns={level1Cols}
              data={classRows}
              rowKey={(r) => r.className}
            />
          </section>
        </>
      ) : (
        <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
          <DataTable
            columns={level2Cols}
            data={studentRows}
            rowKey={(r) => r.studentId}
          />
        </section>
      )}
    </div>
  );
}
