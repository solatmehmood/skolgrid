"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Layers,
  Wallet,
} from "lucide-react";
import {
  challanBalance,
  challanTotal,
  useAccountant,
} from "@/lib/services/accountantStore";
import { DEFAULT_SESSION } from "@/lib/services/mockData";
import { formatDate, formatPKR, getGreeting } from "@/lib/utils/format";
import { useAuth } from "@/components/auth/AuthProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { StatCard } from "@/components/ui/StatCard";
import type { FeePayment } from "@/lib/types/domain";

export function AccountantOverview() {
  const router = useRouter();
  const { session, activeSchool } = useAuth();
  const { challans, payments, students, getStudent } = useAccountant();

  const metrics = useMemo(() => {
    const decChallans = challans.filter((c) => c.month === "2026-12");
    const billed = decChallans.reduce((a, c) => a + challanTotal(c), 0);
    const collected = decChallans.reduce(
      (a, c) => a + Math.min(c.paid, challanTotal(c)),
      0
    );
    const outstanding = decChallans.reduce((a, c) => a + challanBalance(c), 0);
    const overdueCount = challans.filter((c) => c.status === "Overdue").length;
    const rate = billed > 0 ? Math.round((collected / billed) * 100) : 0;
    return { billed, collected, outstanding, overdueCount, rate };
  }, [challans]);

  const classBars = useMemo(() => {
    const classes = Array.from(new Set(students.map((s) => s.className)));
    return classes.map((cls) => {
      const clsStudentIds = new Set(
        students.filter((s) => s.className === cls).map((s) => s.id)
      );
      const clsChallans = challans.filter(
        (c) => c.month === "2026-12" && clsStudentIds.has(c.student_id)
      );
      const billed = clsChallans.reduce((a, c) => a + challanTotal(c), 0);
      const got = clsChallans.reduce(
        (a, c) => a + Math.min(c.paid, challanTotal(c)),
        0
      );
      const pct = billed > 0 ? Math.round((got / billed) * 100) : 0;
      return { cls, billed, got, pct };
    });
  }, [challans, students]);

  const payColumns: Column<FeePayment>[] = [
    {
      key: "id",
      header: "Receipt",
      render: (p) => <span className="font-mono text-[12px] font-semibold text-ink">{p.id}</span>,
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
      render: (p) => (
        <span className="font-bold text-emerald-700">{formatPKR(p.amount)}</span>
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
            {getGreeting()}, {session?.user.name ?? "Accountant"}
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Monthly PKR fee billing, collections, concession tracking, and
            overdue defaulters.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/accountant/class-fees">
            <Button variant="secondary">
              <Layers className="h-4 w-4" />
              Class Fees
            </Button>
          </Link>
          <Link href="/accountant/challans">
            <Button id="sg-ac-open-challans-btn">
              <FileText className="h-4 w-4" />
              Fees &amp; Challans
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 Clickable KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="December Billed"
          value={formatPKR(metrics.billed)}
          subtitle="Active monthly challans"
          icon={<Wallet className="h-4 w-4" />}
          tone="navy"
          onClick={() => router.push("/accountant/challans")}
        />
        <StatCard
          label="Collected (Dec)"
          value={formatPKR(metrics.collected)}
          subtitle={`${metrics.rate}% collection rate`}
          icon={<CheckCircle2 className="h-4 w-4" />}
          tone="green"
          onClick={() => router.push("/accountant/collections")}
        />
        <StatCard
          label="Outstanding Balance"
          value={formatPKR(metrics.outstanding)}
          subtitle="Pending December dues"
          icon={<FileText className="h-4 w-4" />}
          tone="amber"
          onClick={() => router.push("/accountant/challans")}
        />
        <StatCard
          label="Overdue Defaulters"
          value={`${metrics.overdueCount}`}
          subtitle="Past due date unpaid"
          icon={<AlertCircle className="h-4 w-4" />}
          tone="red"
          onClick={() => router.push("/accountant/defaulters")}
        />
      </section>

      {/* Class Progress + Recent Payments */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-[16px] font-bold text-ink">
              Collection By Class
            </h2>
            <Link
              href="/accountant/class-fees"
              className="text-[12.5px] font-semibold text-brand hover:underline"
            >
              Drill Down
            </Link>
          </div>
          <div className="space-y-4">
            {classBars.map((row) => (
              <div key={row.cls}>
                <div className="mb-1.5 flex items-center justify-between text-[13px]">
                  <span className="font-semibold text-ink">{row.cls}</span>
                  <span className="font-mono text-[12px] font-semibold text-ink-2">
                    {formatPKR(row.got)} / {formatPKR(row.billed)} ({row.pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-fill">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all"
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-[16px] font-bold text-ink">
                Recent Fee Payments
              </h2>
              <p className="text-[12.5px] text-ink-2">
                Latest verified receipts recorded at Campus 1 — DHA.
              </p>
            </div>
            <Link
              href="/accountant/collections"
              className="text-[12.5px] font-semibold text-brand hover:underline"
            >
              All Receipts
            </Link>
          </div>
          <DataTable
            columns={payColumns}
            data={payments.slice(0, 5)}
            rowKey={(p) => p.id}
          />
        </section>
      </div>
    </div>
  );
}
