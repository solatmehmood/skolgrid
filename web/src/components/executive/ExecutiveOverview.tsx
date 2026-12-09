"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  GraduationCap,
  MapPin,
  MessageSquare,
  Wallet,
} from "lucide-react";
import {
  useExecutive,
  type CampusFinanceSummary,
} from "@/lib/services/executiveStore";
import { DEFAULT_SESSION } from "@/lib/services/mockData";
import { formatPKR, getGreeting } from "@/lib/utils/format";
import { useAuth } from "@/components/auth/AuthProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { StatCard } from "@/components/ui/StatCard";

export function ExecutiveOverview() {
  const router = useRouter();
  const { session, activeSchool } = useAuth();
  const { campusStats, issues, notices } = useExecutive();

  const totals = useMemo(() => {
    const students = campusStats.reduce((a, c) => a + c.studentsCount, 0);
    const billed = campusStats.reduce((a, c) => a + c.billedPKR, 0);
    const collected = campusStats.reduce((a, c) => a + c.collectedPKR, 0);
    const avgAtt =
      campusStats.reduce((a, c) => a + c.attendancePct, 0) /
      Math.max(1, campusStats.length);
    const openIssues = issues.filter((i) => i.status !== "Resolved").length;
    const collectionPct = billed > 0 ? Math.round((collected / billed) * 100) : 0;
    return { students, billed, collected, avgAtt, openIssues, collectionPct };
  }, [campusStats, issues]);

  const campusColumns: Column<CampusFinanceSummary>[] = [
    {
      key: "campus",
      header: "Campus",
      render: (c) => (
        <div>
          <div className="font-semibold text-ink">{c.campusName}</div>
          <div className="text-[11.5px] text-ink-muted">Head: {c.headName}</div>
        </div>
      ),
    },
    {
      key: "students",
      header: "Students",
      render: (c) => (
        <span className="font-semibold text-ink">
          {c.studentsCount.toLocaleString("en-PK")}
        </span>
      ),
    },
    {
      key: "attendance",
      header: "Attendance",
      render: (c) => (
        <Badge tone={c.attendancePct >= 93 ? "green" : "amber"}>
          {c.attendancePct.toFixed(1)}%
        </Badge>
      ),
    },
    {
      key: "collected",
      header: "Collected (PKR)",
      render: (c) => (
        <span className="font-semibold text-ink">
          {formatPKR(c.collectedPKR)}
        </span>
      ),
    },
    {
      key: "rate",
      header: "Collection Rate",
      render: (c) => {
        const pct = Math.round((c.collectedPKR / c.billedPKR) * 100);
        return (
          <Badge tone={pct >= 90 ? "green" : "blue"}>{pct}% Collected</Badge>
        );
      },
    },
    {
      key: "action",
      header: "Inspect",
      render: (c) => (
        <Link href={`/executive/campuses?campus=${c.campus_id}`}>
          <Button size="sm" variant="secondary">
            Open Campus
          </Button>
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge tone="navy">{activeSchool?.name ?? "Beaconwood Academy"}</Badge>
            <Badge tone="blue">All {campusStats.length} Campuses</Badge>
            <Badge tone="gray">Session {DEFAULT_SESSION.name}</Badge>
          </div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            {getGreeting()}, {session?.user.name ?? "Executive Principal"}
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Multi-campus network oversight across attendance, PKR fee
            collections, staff, and parent escalations.
          </p>
        </div>

        <Link href="/executive/campuses">
          <Button id="sg-ex-open-campuses-btn">
            <MapPin className="h-4 w-4" />
            Campus Selector
          </Button>
        </Link>
      </div>

      {/* 4 Clickable Network KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Network Students"
          value={totals.students.toLocaleString("en-PK")}
          subtitle={`Across ${campusStats.length} active campuses`}
          icon={<GraduationCap className="h-4 w-4" />}
          tone="navy"
          onClick={() => router.push("/executive/campuses")}
        />
        <StatCard
          label="Network Attendance"
          value={`${totals.avgAtt.toFixed(1)}%`}
          subtitle="Today's combined campus average"
          icon={<Activity className="h-4 w-4" />}
          tone="green"
          onClick={() => router.push("/executive/ops")}
        />
        <StatCard
          label="Monthly Collected (PKR)"
          value={formatPKR(totals.collected)}
          subtitle={`${totals.collectionPct}% of ${formatPKR(totals.billed)}`}
          icon={<Wallet className="h-4 w-4" />}
          tone="blue"
          onClick={() => router.push("/executive/finance")}
        />
        <StatCard
          label="Open Issues & Feedback"
          value={`${totals.openIssues}`}
          subtitle={`${notices.length} active network notices`}
          icon={<MessageSquare className="h-4 w-4" />}
          tone="amber"
          onClick={() => router.push("/executive/complaints")}
        />
      </section>

      {/* Campus Comparison Table */}
      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-[16px] font-bold text-ink">
              Campus Performance Comparison
            </h2>
            <p className="text-[12.5px] text-ink-2">
              Strict campus-isolated metrics aggregated for Executive Principal
              review.
            </p>
          </div>
          <Link
            href="/executive/finance"
            className="text-[12.5px] font-semibold text-brand hover:underline"
          >
            Full Finance Summary
          </Link>
        </div>
        <DataTable
          columns={campusColumns}
          data={campusStats}
          rowKey={(c) => c.campus_id}
        />
      </section>
    </div>
  );
}
