"use client";

import React from "react";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import {
  useParent,
  type ParentAttendanceDay,
} from "@/lib/services/parentStore";
import { formatDate } from "@/lib/utils/format";
import { ChildSwitcher } from "@/components/parent/ChildSwitcher";
import { Badge } from "@/components/ui/Badge";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { StatCard } from "@/components/ui/StatCard";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export function ParentAttendanceView() {
  const { activeChild, attendanceLog } = useParent();

  const present = attendanceLog.filter((d) => d.status === "Present").length;
  const late = attendanceLog.filter((d) => d.status === "Late").length;
  const absent = attendanceLog.filter((d) => d.status === "Absent").length;

  const columns: Column<ParentAttendanceDay>[] = [
    {
      key: "date",
      header: "Date",
      render: (d) => <span className="font-semibold text-ink">{formatDate(d.date)}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (d) => (
        <Badge
          tone={
            d.status === "Present"
              ? "green"
              : d.status === "Late"
              ? "amber"
              : "red"
          }
        >
          {d.status}
        </Badge>
      ),
    },
    {
      key: "note",
      header: "Teacher Note",
      render: (d) => (
        <span className="text-[12.5px] text-ink-2">{d.note ?? "On time"}</span>
      ),
    },
  ];

  return (
    <div className="space-y-[18px]">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-[4px]">
        <div>
          <Breadcrumbs items={["Beaconwood Academy", "DHA Campus", "Parent Portal"]} />
          <h1 className="font-display text-[26px] font-bold leading-[1.2] tracking-[-0.02em] text-ink">
            Attendance
          </h1>
          <p className="mt-[6px] max-w-[760px] text-[14px] leading-[21px] text-[var(--text-2)]">
            Daily school attendance record for <strong>{activeChild.name}</strong>.
          </p>
        </div>
        <ChildSwitcher />
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Days Present"
          value={`${present}`}
          subtitle={`${activeChild.attendancePct.toFixed(1)}% overall`}
          icon={<CheckCircle2 className="h-4 w-4" />}
          tone="green"
        />
        <StatCard
          label="Days Late"
          value={`${late}`}
          subtitle="Recent school week"
          icon={<Clock className="h-4 w-4" />}
          tone="amber"
        />
        <StatCard
          label="Days Absent"
          value={`${absent}`}
          subtitle="Recent school week"
          icon={<XCircle className="h-4 w-4" />}
          tone="red"
        />
      </section>

      <section className="rounded-[var(--card-radius)] border border-line bg-surface px-[20px] py-[18px] shadow-sg-xs">
        <DataTable columns={columns} data={attendanceLog} rowKey={(d) => d.date} />
      </section>
    </div>
  );
}
