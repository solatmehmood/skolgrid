"use client";

import React, { useMemo, useState } from "react";
import { CalendarCheck, CheckCircle2, Clock, XCircle } from "lucide-react";
import { useAdmin, type AdminStudent } from "@/lib/services/adminStore";
import { Badge } from "@/components/ui/Badge";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { DatePicker } from "@/components/ui/DatePicker";
import { StatCard } from "@/components/ui/StatCard";
import { useToast } from "@/components/ui/ToastProvider";

type AttState = "Present" | "Absent" | "Late";

export function AttendanceView() {
  const { students, classes } = useAdmin();
  const { toast } = useToast();

  const [date, setDate] = useState("2026-12-08");
  const [classFilter, setClassFilter] = useState("All");
  const [marks, setMarks] = useState<Record<string, AttState>>({
    "ST-2601": "Present",
    "ST-2602": "Present",
    "ST-2603": "Late",
    "ST-2604": "Present",
  });

  const classOptions = classes.map((c) => `${c.grade}-${c.section}`);
  const filtered = useMemo(
    () =>
      students.filter(
        (s) => classFilter === "All" || s.className === classFilter
      ),
    [classFilter, students]
  );

  const counts = useMemo(() => {
    let p = 0;
    let a = 0;
    let l = 0;
    filtered.forEach((s) => {
      const m = marks[s.id] ?? "Present";
      if (m === "Present") p++;
      else if (m === "Absent") a++;
      else l++;
    });
    return { p, a, l };
  }, [filtered, marks]);

  const setMark = (sid: string, next: AttState) => {
    setMarks((prev) => ({ ...prev, [sid]: next }));
    toast(`Marked ${next}.`, "info");
  };

  const columns: Column<AdminStudent>[] = [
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
      key: "status",
      header: "Attendance Status",
      render: (s) => {
        const cur = marks[s.id] ?? "Present";
        return (
          <div className="inline-flex items-center gap-1">
            {(["Present", "Late", "Absent"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setMark(s.id, st)}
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
      <div>
        <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
          Attendance
        </h1>
        <p className="mt-1 text-[13.5px] text-ink-2">
          Daily campus attendance monitoring and quick status updates by class.
        </p>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Present"
          value={`${counts.p}`}
          subtitle={`${filtered.length} students in view`}
          icon={<CheckCircle2 className="h-4 w-4" />}
          tone="green"
        />
        <StatCard
          label="Late"
          value={`${counts.l}`}
          subtitle="Arrived after assembly"
          icon={<Clock className="h-4 w-4" />}
          tone="amber"
        />
        <StatCard
          label="Absent"
          value={`${counts.a}`}
          subtitle="Guardian SMS alerts ready"
          icon={<XCircle className="h-4 w-4" />}
          tone="red"
        />
      </section>

      <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-line bg-surface p-4 shadow-sg-xs">
        <DatePicker
          mode="date"
          value={date}
          onChange={setDate}
          placeholder="Select Date"
          ariaLabel="Attendance Date"
        />
        <select
          aria-label="Filter Attendance by Class"
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
          className="h-[38px] rounded-[10px] border border-[#DDE3EC] bg-[#FBFCFE] px-3 text-[13px] font-semibold text-ink focus:border-brand focus:outline-none"
        >
          <option value="All">All Classes</option>
          {classOptions.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <div className="ml-auto hidden items-center gap-1.5 text-[12px] font-semibold text-ink-muted sm:flex">
          <CalendarCheck className="h-4 w-4 text-brand" />
          <span>Campus 1 — DHA</span>
        </div>
      </div>

      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <DataTable columns={columns} data={filtered} rowKey={(s) => s.id} />
      </section>
    </div>
  );
}
