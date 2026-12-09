"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  CalendarCheck,
  ClipboardList,
  GraduationCap,
} from "lucide-react";
import { useTeacher, type DiaryEntry } from "@/lib/services/teacherStore";
import { DEFAULT_SESSION } from "@/lib/services/mockData";
import { formatDate, getGreeting } from "@/lib/utils/format";
import { useAuth } from "@/components/auth/AuthProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { StatCard } from "@/components/ui/StatCard";

export function TeacherOverview() {
  const router = useRouter();
  const { session, activeSchool } = useAuth();
  const { students, attendance, diary, tests } = useTeacher();

  const presentCount = students.filter(
    (s) => (attendance[s.id] ?? "Present") === "Present"
  ).length;
  const attPct = Math.round((presentCount / Math.max(1, students.length)) * 100);
  const upcomingTests = tests.filter((t) => t.status === "Scheduled").length;

  const diaryCols: Column<DiaryEntry>[] = [
    {
      key: "date",
      header: "Date",
      render: (d) => <span className="text-[12.5px] text-ink-2">{formatDate(d.date)}</span>,
    },
    {
      key: "cls",
      header: "Class",
      render: (d) => <Badge tone="navy">{d.className}</Badge>,
    },
    {
      key: "subj",
      header: "Subject",
      render: (d) => <Badge tone="blue">{d.subject}</Badge>,
    },
    {
      key: "title",
      header: "Homework",
      render: (d) => <span className="font-semibold text-ink">{d.title}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge tone="navy">{activeSchool?.name ?? "Beaconwood Academy"}</Badge>
            <Badge tone="blue">Class One-A (Homeroom)</Badge>
            <Badge tone="gray">Session {DEFAULT_SESSION.name}</Badge>
          </div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            {getGreeting()}, {session?.user.name ?? "Teacher"}
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Daily homeroom attendance, homework diary, online classes, and Term
            2 assessments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/teacher/attendance">
            <Button id="sg-t-mark-att-btn">
              <CalendarCheck className="h-4 w-4" />
              Mark Attendance
            </Button>
          </Link>
          <Link href="/teacher/diary">
            <Button variant="secondary">
              <BookOpen className="h-4 w-4" />
              Daily Diary
            </Button>
          </Link>
        </div>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="My Students"
          value={`${students.length}`}
          subtitle="Class One-A & Nursery-A"
          icon={<GraduationCap className="h-4 w-4" />}
          tone="navy"
          onClick={() => router.push("/teacher/students")}
        />
        <StatCard
          label="Today's Attendance"
          value={`${attPct}%`}
          subtitle={`${presentCount} of ${students.length} present`}
          icon={<CalendarCheck className="h-4 w-4" />}
          tone="green"
          onClick={() => router.push("/teacher/attendance")}
        />
        <StatCard
          label="Homework Posted"
          value={`${diary.length}`}
          subtitle="Visible to parents instantly"
          icon={<BookOpen className="h-4 w-4" />}
          tone="blue"
          onClick={() => router.push("/teacher/diary")}
        />
        <StatCard
          label="Upcoming Tests"
          value={`${upcomingTests}`}
          subtitle={`${tests.length} Term 2 assessments`}
          icon={<ClipboardList className="h-4 w-4" />}
          tone="amber"
          onClick={() => router.push("/teacher/tests")}
        />
      </section>

      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-[16px] font-bold text-ink">
              Recent Daily Diary Entries
            </h2>
            <p className="text-[12.5px] text-ink-2">
              Latest homework published to your classes.
            </p>
          </div>
          <Link
            href="/teacher/diary"
            className="text-[12.5px] font-semibold text-brand hover:underline"
          >
            Open Diary
          </Link>
        </div>
        <DataTable columns={diaryCols} data={diary} rowKey={(d) => d.id} />
      </section>
    </div>
  );
}
