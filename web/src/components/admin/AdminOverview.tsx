"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarCheck,
  ClipboardList,
  GraduationCap,
  MessageSquare,
  Plus,
  Users,
  Wallet,
} from "lucide-react";
import { useAdmin, type AdminStudent } from "@/lib/services/adminStore";
import { DEFAULT_SESSION } from "@/lib/services/mockData";
import { formatPKR, getGreeting } from "@/lib/utils/format";
import { useAuth } from "@/components/auth/AuthProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { StatCard } from "@/components/ui/StatCard";

export function AdminOverview() {
  const router = useRouter();
  const { session, activeSchool } = useAuth();
  const { students, staff, tests, issues, expenses } = useAdmin();

  const activeTeachers = staff.filter(
    (s) => s.role === "Teacher" && s.status === "Active"
  ).length;
  const openIssues = issues.filter((i) => i.status !== "Resolved").length;
  const scheduledTests = tests.filter((t) => t.status === "Scheduled").length;
  const avgAtt = (
    students.reduce((a, s) => a + s.attendancePct, 0) /
    Math.max(1, students.length)
  ).toFixed(1);
  const decExpenses = expenses
    .filter((e) => e.month === "2026-12")
    .reduce((a, e) => a + e.amountPKR, 0);

  const studentColumns: Column<AdminStudent>[] = [
    {
      key: "name",
      header: "Student",
      render: (s) => (
        <div>
          <div className="font-semibold text-ink">{s.name}</div>
          <div className="font-mono text-[11.5px] text-ink-muted">{s.id}</div>
        </div>
      ),
    },
    {
      key: "class",
      header: "Class",
      render: (s) => <Badge tone="navy">{s.className}</Badge>,
    },
    {
      key: "concession",
      header: "Fee Concession",
      render: (s) =>
        s.concessionType && s.concessionType !== "None" ? (
          <Badge tone="green">
            {s.concessionType}
            {s.concessionValue ? ` (${s.concessionValue}%)` : ""}
          </Badge>
        ) : (
          <span className="text-[12.5px] text-ink-muted">Standard</span>
        ),
    },
    {
      key: "guardian",
      header: "Guardian",
      render: (s) => (
        <span className="text-[12.5px] text-ink-2">{s.guardianName}</span>
      ),
    },
    {
      key: "att",
      header: "Attendance",
      render: (s) => (
        <Badge tone={s.attendancePct >= 90 ? "green" : "amber"}>
          {s.attendancePct.toFixed(1)}%
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge tone="navy">{activeSchool?.name ?? "Beaconwood Academy"}</Badge>
            <Badge tone="blue">Campus 1 — DHA</Badge>
            <Badge tone="gray">Session {DEFAULT_SESSION.name}</Badge>
          </div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            {getGreeting()}, {session?.user.name ?? "School Admin"}
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Campus operations, admissions, attendance, discount rules, and staff
            coordination.
          </p>
        </div>

        <Link href="/admin/students">
          <Button id="sg-admin-admit-btn">
            <Plus className="h-4 w-4" />
            Admit Student
          </Button>
        </Link>
      </div>

      {/* Clean 3x2 Clickable KPI Grid (Term Progress excluded per locked spec) */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Students Enrolled"
          value={`${students.length}`}
          subtitle="Campus 1 — DHA · Active roster"
          icon={<GraduationCap className="h-4 w-4" />}
          tone="navy"
          onClick={() => router.push("/admin/students")}
        />
        <StatCard
          label="Campus Attendance"
          value={`${avgAtt}%`}
          subtitle="Daily homeroom average"
          icon={<CalendarCheck className="h-4 w-4" />}
          tone="green"
          onClick={() => router.push("/admin/attendance")}
        />
        <StatCard
          label="Active Teachers"
          value={`${activeTeachers}`}
          subtitle={`${staff.length} total campus staff`}
          icon={<Users className="h-4 w-4" />}
          tone="blue"
          onClick={() => router.push("/admin/setup")}
        />
        <StatCard
          label="Upcoming Tests"
          value={`${scheduledTests}`}
          subtitle={`${tests.length} total Term 2 tests`}
          icon={<ClipboardList className="h-4 w-4" />}
          tone="blue"
          onClick={() => router.push("/admin/test-schedule")}
        />
        <StatCard
          label="December Expenses"
          value={formatPKR(decExpenses)}
          subtitle="Campus operational spend"
          icon={<Wallet className="h-4 w-4" />}
          tone="amber"
          onClick={() => router.push("/admin/expenses")}
        />
        <StatCard
          label="Open Complaints"
          value={`${openIssues}`}
          subtitle="Parent & teacher feedback"
          icon={<MessageSquare className="h-4 w-4" />}
          tone="amber"
          onClick={() => router.push("/admin/complaints")}
        />
      </section>

      {/* Recent Admissions */}
      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-[16px] font-bold text-ink">
              Enrolled Students &amp; Concessions
            </h2>
            <p className="text-[12.5px] text-ink-2">
              Recurring student discounts are auto-inherited by Accountant fee
              challans.
            </p>
          </div>
          <Link
            href="/admin/students"
            className="text-[12.5px] font-semibold text-brand hover:underline"
          >
            Manage Students
          </Link>
        </div>
        <DataTable
          columns={studentColumns}
          data={students}
          rowKey={(s) => s.id}
        />
      </section>
    </div>
  );
}
