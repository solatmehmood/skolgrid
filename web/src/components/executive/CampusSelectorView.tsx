"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  ChevronRight,
  MapPin,
  MessageSquare,
  Users,
  Wallet,
} from "lucide-react";
import {
  useExecutive,
  type ExecutiveIssue,
  type ExecutiveStaffMember,
} from "@/lib/services/executiveStore";
import { formatDate, formatPKR } from "@/lib/utils/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { StatCard } from "@/components/ui/StatCard";

type SubView = "staff" | "finance" | "issues";

export function CampusSelectorView() {
  const { campusStats, staff, issues } = useExecutive();
  const [selectedCampusId, setSelectedCampusId] = useState<string | null>(null);
  const [subView, setSubView] = useState<SubView | null>(null);

  const selectedCampus = useMemo(
    () => campusStats.find((c) => c.campus_id === selectedCampusId) ?? null,
    [campusStats, selectedCampusId]
  );

  const campusStaff = useMemo(
    () => staff.filter((s) => s.campus_id === selectedCampusId),
    [selectedCampusId, staff]
  );

  const campusIssues = useMemo(
    () => issues.filter((i) => i.campus_id === selectedCampusId),
    [issues, selectedCampusId]
  );

  const staffColumns: Column<ExecutiveStaffMember>[] = [
    {
      key: "name",
      header: "Staff Member",
      render: (s) => (
        <div>
          <div className="font-semibold text-ink">{s.name}</div>
          <div className="font-mono text-[11.5px] text-ink-muted">{s.email}</div>
        </div>
      ),
    },
    {
      key: "role",
      header: "Role",
      render: (s) => (
        <Badge tone={s.role === "School Admin" ? "navy" : s.role === "Accountant" ? "green" : "amber"}>
          {s.role}
        </Badge>
      ),
    },
    {
      key: "assign",
      header: "Assignment",
      render: (s) => <span className="text-[13px] text-ink-2">{s.assignment}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (s) => (
        <Badge tone={s.status === "Active" ? "green" : "amber"}>{s.status}</Badge>
      ),
    },
  ];

  const issueColumns: Column<ExecutiveIssue>[] = [
    {
      key: "type",
      header: "Type",
      render: (i) => (
        <Badge tone={i.type === "Complaint" ? "red" : i.type === "Suggestion" ? "blue" : "green"}>
          {i.type}
        </Badge>
      ),
    },
    {
      key: "subject",
      header: "Subject",
      render: (i) => <span className="font-semibold text-ink">{i.subject}</span>,
    },
    {
      key: "reporter",
      header: "Reporter",
      render: (i) => (
        <span className="text-[12.5px] text-ink-2">
          {i.reporterName} ({i.reporterRole})
        </span>
      ),
    },
    {
      key: "date",
      header: "Date",
      render: (i) => <span className="text-[12.5px] text-ink-2">{formatDate(i.date)}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (i) => (
        <Badge tone={i.status === "Resolved" ? "green" : i.status === "In Review" ? "blue" : "amber"}>
          {i.status}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header + 3-Level Breadcrumb */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-1.5 text-[12.5px] font-semibold">
            <button
              type="button"
              onClick={() => {
                setSelectedCampusId(null);
                setSubView(null);
              }}
              className={`rounded-md px-2 py-0.5 transition ${
                !selectedCampus
                  ? "bg-navy-soft text-navy"
                  : "text-brand hover:bg-brand-soft"
              }`}
            >
              All Campuses
            </button>
            {selectedCampus ? (
              <>
                <ChevronRight className="h-3.5 w-3.5 text-ink-muted" />
                <button
                  type="button"
                  onClick={() => setSubView(null)}
                  className={`rounded-md px-2 py-0.5 transition ${
                    !subView
                      ? "bg-navy-soft text-navy"
                      : "text-brand hover:bg-brand-soft"
                  }`}
                >
                  {selectedCampus.campusName}
                </button>
              </>
            ) : null}
            {selectedCampus && subView ? (
              <>
                <ChevronRight className="h-3.5 w-3.5 text-ink-muted" />
                <span className="rounded-md bg-navy-soft px-2 py-0.5 text-navy">
                  {subView === "staff"
                    ? "Staff Roster"
                    : subView === "finance"
                    ? "Fee Collection"
                    : "Campus Issues"}
                </span>
              </>
            ) : null}
          </div>

          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            {!selectedCampus
              ? "Campus Selector"
              : !subView
              ? selectedCampus.campusName
              : `${selectedCampus.campusName} · ${
                  subView === "staff"
                    ? "Staff Roster"
                    : subView === "finance"
                    ? "Fee Collection"
                    : "Campus Issues"
                }`}
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            {!selectedCampus
              ? "Level 1 — Choose a campus to inspect its isolated operations, staff, and finances."
              : !subView
              ? `Level 2 — Campus Head: ${selectedCampus.headName}. Select a section below to drill into Level 3 details.`
              : "Level 3 — Detailed campus-scoped records."}
          </p>
        </div>

        {selectedCampus ? (
          <Button
            variant="secondary"
            onClick={() => {
              if (subView) setSubView(null);
              else setSelectedCampusId(null);
            }}
          >
            Back One Level
          </Button>
        ) : null}
      </div>

      {/* LEVEL 1: Campus Directory */}
      {!selectedCampus ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {campusStats.map((cmp) => {
            const pct = Math.round((cmp.collectedPKR / cmp.billedPKR) * 100);
            return (
              <section
                key={cmp.campus_id}
                className="flex flex-col rounded-2xl border border-line bg-surface p-5 shadow-sg-xs transition hover:border-brand/50 hover:shadow-sg-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-navy text-white">
                      <MapPin className="h-4 w-4" />
                    </span>
                    <div>
                      <h2 className="font-display text-[15.5px] font-bold text-ink">
                        {cmp.campusName}
                      </h2>
                      <div className="text-[12px] text-ink-muted">
                        School Admin: {cmp.headName}
                      </div>
                    </div>
                  </div>
                  <Badge tone="green">Active</Badge>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-line bg-fill-2 p-3 text-center">
                  <div>
                    <div className="text-[11px] font-semibold text-ink-muted">
                      Students
                    </div>
                    <div className="mt-0.5 font-mono text-[14px] font-bold text-ink">
                      {cmp.studentsCount}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-ink-muted">
                      Attendance
                    </div>
                    <div className="mt-0.5 font-mono text-[14px] font-bold text-emerald-700">
                      {cmp.attendancePct}%
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-ink-muted">
                      Collected
                    </div>
                    <div className="mt-0.5 font-mono text-[14px] font-bold text-brand">
                      {pct}%
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between text-[12.5px] text-ink-2">
                  <span>Monthly Collected</span>
                  <span className="font-mono font-bold text-ink">
                    {formatPKR(cmp.collectedPKR)}
                  </span>
                </div>

                <div className="mt-4 border-t border-line pt-4">
                  <Button
                    className="w-full"
                    onClick={() => {
                      setSelectedCampusId(cmp.campus_id);
                      setSubView(null);
                    }}
                  >
                    Inspect Campus
                  </Button>
                </div>
              </section>
            );
          })}
        </div>
      ) : null}

      {/* LEVEL 2: Campus Snapshot */}
      {selectedCampus && !subView ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Students Enrolled"
              value={`${selectedCampus.studentsCount}`}
              subtitle="Session 2026–27"
              icon={<Users className="h-4 w-4" />}
              tone="navy"
            />
            <StatCard
              label="Daily Attendance"
              value={`${selectedCampus.attendancePct}%`}
              subtitle={`${selectedCampus.onlineClassesCount} online classes this month`}
              icon={<Activity className="h-4 w-4" />}
              tone="green"
            />
            <StatCard
              label="Collected (PKR)"
              value={formatPKR(selectedCampus.collectedPKR)}
              subtitle={`Overdue: ${formatPKR(selectedCampus.overduePKR)}`}
              icon={<Wallet className="h-4 w-4" />}
              tone="blue"
            />
            <StatCard
              label="Campus Issues"
              value={`${campusIssues.length}`}
              subtitle={`${campusStaff.length} staff listed`}
              icon={<MessageSquare className="h-4 w-4" />}
              tone="amber"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <button
              type="button"
              onClick={() => setSubView("staff")}
              className="rounded-2xl border border-line bg-surface p-5 text-left shadow-sg-xs transition hover:border-brand hover:shadow-sg-md"
            >
              <div className="font-display text-[15.5px] font-bold text-ink">
                Staff Roster ({campusStaff.length})
              </div>
              <p className="mt-1 text-[12.5px] text-ink-2">
                View School Admins, Accountants, and Teachers assigned to{" "}
                {selectedCampus.campusName}.
              </p>
            </button>
            <button
              type="button"
              onClick={() => setSubView("finance")}
              className="rounded-2xl border border-line bg-surface p-5 text-left shadow-sg-xs transition hover:border-brand hover:shadow-sg-md"
            >
              <div className="font-display text-[15.5px] font-bold text-ink">
                Fee Collection Breakdown
              </div>
              <p className="mt-1 text-[12.5px] text-ink-2">
                Inspect billed vs. collected PKR figures and pending dues for
                this campus.
              </p>
            </button>
            <button
              type="button"
              onClick={() => setSubView("issues")}
              className="rounded-2xl border border-line bg-surface p-5 text-left shadow-sg-xs transition hover:border-brand hover:shadow-sg-md"
            >
              <div className="font-display text-[15.5px] font-bold text-ink">
                Campus Issues ({campusIssues.length})
              </div>
              <p className="mt-1 text-[12.5px] text-ink-2">
                Review parent &amp; teacher complaints, suggestions, and
                feedback for this branch.
              </p>
            </button>
          </div>
        </div>
      ) : null}

      {/* LEVEL 3: Sub-View Detail */}
      {selectedCampus && subView === "staff" ? (
        <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
          <DataTable
            columns={staffColumns}
            data={campusStaff}
            rowKey={(s) => s.id}
            emptyText="No staff assigned to this campus yet."
          />
        </section>
      ) : null}

      {selectedCampus && subView === "finance" ? (
        <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-line bg-fill-2 p-4 text-center">
              <div className="text-[12px] font-semibold text-ink-muted">
                Total Billed (PKR)
              </div>
              <div className="mt-1 font-display text-[20px] font-bold text-ink">
                {formatPKR(selectedCampus.billedPKR)}
              </div>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-center">
              <div className="text-[12px] font-semibold text-emerald-800">
                Collected (PKR)
              </div>
              <div className="mt-1 font-display text-[20px] font-bold text-emerald-700">
                {formatPKR(selectedCampus.collectedPKR)}
              </div>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-center">
              <div className="text-[12px] font-semibold text-amber-800">
                Pending / Overdue (PKR)
              </div>
              <div className="mt-1 font-display text-[20px] font-bold text-amber-700">
                {formatPKR(selectedCampus.overduePKR)}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {selectedCampus && subView === "issues" ? (
        <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
          <DataTable
            columns={issueColumns}
            data={campusIssues}
            rowKey={(i) => i.id}
            emptyText="No complaints or feedback recorded for this campus."
          />
        </section>
      ) : null}
    </div>
  );
}
