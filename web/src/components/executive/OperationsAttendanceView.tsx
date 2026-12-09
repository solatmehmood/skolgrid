"use client";

import React from "react";
import { Activity, ClipboardCheck, Video } from "lucide-react";
import {
  useExecutive,
  type CampusFinanceSummary,
} from "@/lib/services/executiveStore";
import { Badge } from "@/components/ui/Badge";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { StatCard } from "@/components/ui/StatCard";

export function OperationsAttendanceView() {
  const { campusStats } = useExecutive();

  const avgAtt = (
    campusStats.reduce((a, c) => a + c.attendancePct, 0) /
    Math.max(1, campusStats.length)
  ).toFixed(1);
  const totalOnline = campusStats.reduce((a, c) => a + c.onlineClassesCount, 0);
  const totalTests = campusStats.reduce((a, c) => a + c.testsCompleted, 0);

  const columns: Column<CampusFinanceSummary>[] = [
    {
      key: "campus",
      header: "Campus",
      render: (c) => <span className="font-semibold text-ink">{c.campusName}</span>,
    },
    {
      key: "head",
      header: "School Admin",
      render: (c) => <span className="text-[13px] text-ink-2">{c.headName}</span>,
    },
    {
      key: "att",
      header: "Student Attendance",
      render: (c) => (
        <Badge tone={c.attendancePct >= 93 ? "green" : "amber"}>
          {c.attendancePct.toFixed(1)}%
        </Badge>
      ),
    },
    {
      key: "online",
      header: "Online Classes (Month)",
      render: (c) => <span className="font-semibold text-ink">{c.onlineClassesCount}</span>,
    },
    {
      key: "tests",
      header: "Tests Completed",
      render: (c) => <span className="font-semibold text-ink">{c.testsCompleted}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
          Operations &amp; Attendance
        </h1>
        <p className="mt-1 text-[13.5px] text-ink-2">
          Daily attendance compliance, online classes conducted, and assessment
          activity across campuses.
        </p>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Average Attendance"
          value={`${avgAtt}%`}
          subtitle="All 3 campuses combined"
          icon={<Activity className="h-4 w-4" />}
          tone="green"
        />
        <StatCard
          label="Online Classes Held"
          value={`${totalOnline}`}
          subtitle="December 2026 sessions"
          icon={<Video className="h-4 w-4" />}
          tone="blue"
        />
        <StatCard
          label="Tests Completed"
          value={`${totalTests}`}
          subtitle="Term 2 scheduled assessments"
          icon={<ClipboardCheck className="h-4 w-4" />}
          tone="navy"
        />
      </section>

      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <DataTable
          columns={columns}
          data={campusStats}
          rowKey={(c) => c.campus_id}
        />
      </section>
    </div>
  );
}
