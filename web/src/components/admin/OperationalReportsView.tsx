"use client";

import React, { useMemo, useState } from "react";
import { Activity, GraduationCap, Receipt, Users } from "lucide-react";
import { useAdmin } from "@/lib/services/adminStore";
import {
  downloadCSV,
  exportPrintPDF,
  formatMonth,
  formatPKR,
} from "@/lib/utils/format";
import { DatePicker } from "@/components/ui/DatePicker";
import { ExportButtons } from "@/components/ui/ExportButtons";
import { StatCard } from "@/components/ui/StatCard";
import { useToast } from "@/components/ui/ToastProvider";

export function OperationalReportsView() {
  const { students, staff, expenses, tests } = useAdmin();
  const { toast } = useToast();
  const [month, setMonth] = useState("2026-12");

  const stats = useMemo(() => {
    const monthExp = expenses
      .filter((e) => !month || e.month === month)
      .reduce((a, e) => a + e.amountPKR, 0);
    const monthAdmissions = students.filter(
      (s) => !month || s.admittedMonth === month
    ).length;
    const avgAtt = (
      students.reduce((a, s) => a + s.attendancePct, 0) /
      Math.max(1, students.length)
    ).toFixed(1);
    return { monthExp, monthAdmissions, avgAtt };
  }, [expenses, month, students]);

  const handleCSV = () => {
    downloadCSV("skolgrid-operational-report.csv", [
      ["Metric", "Period", "Value"],
      ["Enrolled Students", month || "All Months", students.length],
      ["New Admissions", month || "All Months", stats.monthAdmissions],
      ["Average Attendance (%)", month || "All Months", stats.avgAtt],
      ["Active Staff", month || "All Months", staff.filter((s) => s.status === "Active").length],
      ["Campus Expenses (PKR)", month || "All Months", stats.monthExp],
      ["Tests Logged", month || "All Months", tests.length],
    ]);
    toast("Operational Report CSV exported.", "ok");
  };

  const handlePDF = () => {
    exportPrintPDF(
      "Campus Operational Report",
      `Campus 1 — DHA · ${month ? formatMonth(month) : "All Months"}`,
      ["Metric", "Value"],
      [
        ["Enrolled Students", students.length],
        ["New Admissions", stats.monthAdmissions],
        ["Average Attendance", `${stats.avgAtt}%`],
        ["Active Staff", staff.filter((s) => s.status === "Active").length],
        ["Campus Expenses", formatPKR(stats.monthExp)],
      ]
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            Operational Reports
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Monthly summary of campus admissions, attendance, staff, and
            expenses.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <DatePicker
            mode="month"
            value={month}
            onChange={setMonth}
            placeholder="Select Month"
            ariaLabel="Report Month"
          />
          <ExportButtons onCSV={handleCSV} onPDF={handlePDF} />
        </div>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="New Admissions"
          value={`${stats.monthAdmissions}`}
          subtitle={month ? formatMonth(month) : "All months"}
          icon={<GraduationCap className="h-4 w-4" />}
          tone="navy"
        />
        <StatCard
          label="Attendance Rate"
          value={`${stats.avgAtt}%`}
          subtitle="Campus average"
          icon={<Activity className="h-4 w-4" />}
          tone="green"
        />
        <StatCard
          label="Active Staff"
          value={`${staff.filter((s) => s.status === "Active").length}`}
          subtitle="Admins, Accountant & Teachers"
          icon={<Users className="h-4 w-4" />}
          tone="blue"
        />
        <StatCard
          label="Campus Expenses"
          value={formatPKR(stats.monthExp)}
          subtitle={month ? formatMonth(month) : "All months"}
          icon={<Receipt className="h-4 w-4" />}
          tone="amber"
        />
      </section>
    </div>
  );
}
