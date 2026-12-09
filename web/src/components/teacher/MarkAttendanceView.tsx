"use client";

import React, { useMemo, useState } from "react";
import { CheckCheck } from "lucide-react";
import type { Student } from "@/lib/types/domain";
import {
  useTeacher,
  type AttendanceStatus,
} from "@/lib/services/teacherStore";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { DatePicker } from "@/components/ui/DatePicker";
import { useToast } from "@/components/ui/ToastProvider";

export function MarkAttendanceView() {
  const { students, attendance, setStudentAttendance, markAllPresent } =
    useTeacher();
  const { toast } = useToast();

  const [date, setDate] = useState("2026-12-08");
  const [clsFilter, setClsFilter] = useState("All");

  const filtered = useMemo(
    () =>
      students.filter(
        (s) => clsFilter === "All" || s.className === clsFilter
      ),
    [clsFilter, students]
  );

  const columns: Column<Student>[] = [
    {
      key: "roll",
      header: "Roll",
      render: (s) => <span className="font-mono font-semibold text-ink">#{s.roll}</span>,
    },
    {
      key: "name",
      header: "Student",
      render: (s) => <span className="font-semibold text-ink">{s.name}</span>,
    },
    {
      key: "cls",
      header: "Class",
      render: (s) => <Badge tone="navy">{s.className}</Badge>,
    },
    {
      key: "mark",
      header: "Status",
      render: (s) => {
        const cur: AttendanceStatus = attendance[s.id] ?? "Present";
        return (
          <div className="inline-flex items-center gap-1">
            {(["Present", "Late", "Absent"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStudentAttendance(s.id, st)}
                className={`rounded-md px-2.5 py-1 text-[11.5px] font-semibold transition ${
                  cur === st
                    ? st === "Present"
                      ? "bg-emerald-600 text-white"
                      : st === "Late"
                      ? "bg-amber-500 text-white"
                      : "bg-rose-600 text-white"
                    : "bg-fill-2 text-ink-2 hover:bg-fill"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            Mark Attendance
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Mark daily homeroom attendance and submit directly to parents and
            campus records.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            onClick={() => {
              markAllPresent(filtered.map((s) => s.id));
              toast("All students marked Present.", "info");
            }}
          >
            <CheckCheck className="h-4 w-4" />
            Mark All Present
          </Button>
          <Button
            id="sg-save-att-btn"
            onClick={() =>
              toast(`Attendance saved for ${filtered.length} students.`, "ok")
            }
          >
            Save Attendance
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-line bg-surface p-4 shadow-sg-xs">
        <DatePicker
          mode="date"
          value={date}
          onChange={setDate}
          placeholder="Select Date"
          ariaLabel="Attendance Date"
        />
        <select
          aria-label="Filter Class"
          value={clsFilter}
          onChange={(e) => setClsFilter(e.target.value)}
          className="h-[38px] rounded-[10px] border border-[#DDE3EC] bg-[#FBFCFE] px-3 text-[13px] font-semibold text-ink focus:border-brand focus:outline-none"
        >
          <option value="All">All My Classes</option>
          <option value="Class One-A">Class One-A</option>
          <option value="Nursery-A">Nursery-A</option>
        </select>
      </div>

      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <DataTable columns={columns} data={filtered} rowKey={(s) => s.id} />
      </section>
    </div>
  );
}
