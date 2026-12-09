"use client";

import React, { useMemo, useState } from "react";
import { useAdmin, type OnlineClassLog } from "@/lib/services/adminStore";
import { downloadCSV, exportPrintPDF, formatDate } from "@/lib/utils/format";
import { Badge } from "@/components/ui/Badge";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { DatePicker } from "@/components/ui/DatePicker";
import { ExportButtons } from "@/components/ui/ExportButtons";
import { useToast } from "@/components/ui/ToastProvider";

export function OnlineClassesView() {
  const { onlineClasses } = useAdmin();
  const { toast } = useToast();

  const [teacherFilter, setTeacherFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");

  const teachers = useMemo(
    () => Array.from(new Set(onlineClasses.map((o) => o.teacher))),
    [onlineClasses]
  );

  const filtered = useMemo(() => {
    return onlineClasses.filter((o) => {
      if (teacherFilter !== "All" && o.teacher !== teacherFilter) return false;
      if (dateFilter && o.date !== dateFilter) return false;
      return true;
    });
  }, [dateFilter, onlineClasses, teacherFilter]);

  const handleCSV = () => {
    downloadCSV("skolgrid-online-classes.csv", [
      ["Date", "Time", "Class", "Subject", "Teacher", "Platform", "Attendees", "Status"],
      ...filtered.map((o) => [
        o.date,
        o.time,
        o.className,
        o.subject,
        o.teacher,
        o.platform,
        o.attendees,
        o.status,
      ]),
    ]);
    toast("Online Classes CSV exported.", "ok");
  };

  const handlePDF = () => {
    exportPrintPDF(
      "Online Classes & History",
      `Campus 1 — DHA · ${filtered.length} sessions`,
      ["Date", "Time", "Class", "Subject", "Teacher", "Attendees", "Status"],
      filtered.map((o) => [
        formatDate(o.date),
        o.time,
        o.className,
        o.subject,
        o.teacher,
        o.attendees,
        o.status,
      ])
    );
  };

  const columns: Column<OnlineClassLog>[] = [
    {
      key: "date",
      header: "Date & Time",
      render: (o) => (
        <div>
          <div className="font-semibold text-ink">{formatDate(o.date)}</div>
          <div className="text-[11.5px] text-ink-muted">{o.time}</div>
        </div>
      ),
    },
    {
      key: "cls",
      header: "Class",
      render: (o) => <Badge tone="navy">{o.className}</Badge>,
    },
    {
      key: "subject",
      header: "Subject",
      render: (o) => <span className="font-semibold text-ink">{o.subject}</span>,
    },
    {
      key: "teacher",
      header: "Teacher",
      render: (o) => <span className="text-[13px] text-ink-2">{o.teacher}</span>,
    },
    {
      key: "platform",
      header: "Platform",
      render: (o) => <Badge tone="blue">{o.platform}</Badge>,
    },
    {
      key: "attendees",
      header: "Attendees",
      render: (o) => <span className="font-semibold text-ink">{o.attendees}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (o) => (
        <Badge tone={o.status === "Completed" ? "green" : "amber"}>
          {o.status}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            Online Classes &amp; History
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            View-only log of live online classes scheduled and conducted by
            campus teachers.
          </p>
        </div>
        <ExportButtons onCSV={handleCSV} onPDF={handlePDF} />
      </div>

      <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-line bg-surface p-4 shadow-sg-xs">
        <select
          aria-label="Filter by Teacher"
          value={teacherFilter}
          onChange={(e) => setTeacherFilter(e.target.value)}
          className="h-[38px] rounded-[10px] border border-[#DDE3EC] bg-[#FBFCFE] px-3 text-[13px] font-semibold text-ink focus:border-brand focus:outline-none"
        >
          <option value="All">All Teachers</option>
          {teachers.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <DatePicker
          mode="date"
          value={dateFilter}
          onChange={setDateFilter}
          placeholder="Select Date"
          ariaLabel="Filter online classes by date"
        />
      </div>

      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <DataTable
          columns={columns}
          data={filtered}
          rowKey={(o) => o.id}
          emptyText="No online classes match the selected filters."
        />
      </section>
    </div>
  );
}
