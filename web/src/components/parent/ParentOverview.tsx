"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  CalendarCheck,
  ClipboardList,
  Receipt,
} from "lucide-react";
import { useParent } from "@/lib/services/parentStore";
import { DEFAULT_SESSION } from "@/lib/services/mockData";
import { formatDate, formatPKR, getGreeting } from "@/lib/utils/format";
import { useAuth } from "@/components/auth/AuthProvider";
import { ChildSwitcher } from "@/components/parent/ChildSwitcher";
import { Badge } from "@/components/ui/Badge";
import { StatCard } from "@/components/ui/StatCard";

export function ParentOverview() {
  const router = useRouter();
  const { session } = useAuth();
  const { activeChild, diaryList, testsList, challansList } = useParent();

  const feeDue = challansList.reduce((acc, c) => {
    const extras = (c.extraCharges ?? []).reduce((a, x) => a + x.amount, 0);
    const tot = c.tuition + c.activity + c.computer + extras - c.discountAmount + c.fine;
    return acc + Math.max(0, tot - c.paid);
  }, 0);

  const upcomingTests = testsList.filter((t) => t.status === "Upcoming").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge tone="navy">Beaconwood Academy</Badge>
            <Badge tone="blue">Session {DEFAULT_SESSION.name}</Badge>
          </div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            {getGreeting()}, {session?.user.name ?? "Parent"}
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Viewing updates for <strong>{activeChild.name}</strong> (
            {activeChild.className} · Roll #{activeChild.roll}).
          </p>
        </div>

        <ChildSwitcher />
      </div>

      {/* 4 Plain-English Clickable Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Attendance"
          value={`${activeChild.attendancePct.toFixed(1)}%`}
          subtitle="Term 2 attendance record"
          icon={<CalendarCheck className="h-4 w-4" />}
          tone="green"
          onClick={() => router.push("/parent/attendance")}
        />
        <StatCard
          label="Homework Diary"
          value={`${diaryList.length}`}
          subtitle="Recent homework tasks"
          icon={<BookOpen className="h-4 w-4" />}
          tone="blue"
          onClick={() => router.push("/parent/diary")}
        />
        <StatCard
          label="Upcoming Tests"
          value={`${upcomingTests}`}
          subtitle="Scheduled class quizzes"
          icon={<ClipboardList className="h-4 w-4" />}
          tone="navy"
          onClick={() => router.push("/parent/exams")}
        />
        <StatCard
          label="Fee Balance Due"
          value={formatPKR(feeDue)}
          subtitle={feeDue > 0 ? "Tap to view fee voucher" : "All fees paid"}
          icon={<Receipt className="h-4 w-4" />}
          tone={feeDue > 0 ? "amber" : "green"}
          onClick={() => router.push("/parent/fees")}
        />
      </section>

      {/* Today's Homework Snapshot */}
      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-[16px] font-bold text-ink">
            Latest Homework For {activeChild.name}
          </h2>
          <Link
            href="/parent/diary"
            className="text-[12.5px] font-semibold text-brand hover:underline"
          >
            View All Homework
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {diaryList.map((d) => (
            <div
              key={d.id}
              className="rounded-xl border border-line bg-fill-2 p-4"
            >
              <div className="mb-1.5 flex items-center justify-between">
                <Badge tone="blue">{d.subject}</Badge>
                <span className="text-[11.5px] text-ink-muted">
                  {formatDate(d.date)}
                </span>
              </div>
              <div className="font-display text-[14.5px] font-bold text-ink">
                {d.title}
              </div>
              <p className="mt-1 text-[12.5px] text-ink-2">{d.details}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
