"use client";

import React, { useState } from "react";
import { Check } from "lucide-react";

type RoleKey = "exec" | "admin" | "accountant" | "teacher" | "parent";

type RoleView = {
  key: RoleKey;
  tab: string;
  short: string;
  title: string;
  statement: string;
  points: string[];
  previewLabel: string;
  kpis: Array<{ label: string; value: string }>;
  rows: Array<{ label: string; value: string; meta: string }>;
};

const ROLES: RoleView[] = [
  {
    key: "exec",
    tab: "CEO / Executive Principal",
    short: "CEO",
    title: "See The Whole Group Without Chasing Reports.",
    statement: "One view across every campus, with the detail still owned by each campus team.",
    points: [
      "Compare fee collection across campuses",
      "Review staffing and expenses at a glance",
      "Open issues and complaints in one queue",
      "Switch campuses without mixing their data",
    ],
    previewLabel: "Group Overview",
    kpis: [
      { label: "Campuses", value: "3" },
      { label: "Students", value: "1,240" },
      { label: "Collected", value: "92%" },
    ],
    rows: [
      { label: "Campus 1 — DHA", value: "94%", meta: "On track" },
      { label: "Campus 2 — Clifton", value: "91%", meta: "On track" },
      { label: "Campus 3 — Gulberg", value: "88%", meta: "Watch" },
    ],
  },
  {
    key: "admin",
    tab: "School Admin / Principal",
    short: "Admin",
    title: "Run Admissions And Daily Operations From One Screen.",
    statement: "The school day, without switching between registers and spreadsheets.",
    points: [
      "Admit students and link siblings",
      "Set classes, staff and concession rules",
      "Track attendance, tests and reports",
      "Post notices parents can see",
    ],
    previewLabel: "Campus Overview",
    kpis: [
      { label: "Students", value: "1,240" },
      { label: "Attendance", value: "94.2%" },
      { label: "Open issues", value: "3" },
    ],
    rows: [
      { label: "New admissions", value: "12", meta: "This month" },
      { label: "Staff on leave", value: "2", meta: "Today" },
      { label: "Tests this week", value: "4", meta: "Scheduled" },
    ],
  },
  {
    key: "accountant",
    tab: "Accountant",
    short: "Accounts",
    title: "Send Vouchers And Recover Fees Without Spreadsheets.",
    statement: "The month’s billing in one workspace, from voucher to receipt.",
    points: [
      "Generate monthly fee vouchers",
      "Apply approved concessions and installments",
      "Record payments and print receipts",
      "Track defaulters by days overdue",
    ],
    previewLabel: "Fee Desk",
    kpis: [
      { label: "Billed", value: "PKR 1.86M" },
      { label: "Collected", value: "PKR 1.71M" },
      { label: "Defaulters", value: "38" },
    ],
    rows: [
      { label: "Overdue 1–30 days", value: "17", meta: "Follow-up" },
      { label: "Overdue 31–60 days", value: "12", meta: "Follow-up" },
      { label: "Overdue 60+ days", value: "9", meta: "Escalate" },
    ],
  },
  {
    key: "teacher",
    tab: "Teacher",
    short: "Teacher",
    title: "Handle Class Work In A Few Taps.",
    statement: "Attendance, homework, tests and marks — without leaving your class list.",
    points: [
      "Mark daily attendance",
      "Post homework and diary notes",
      "Schedule tests and enter marks",
      "See your class roster and parents",
    ],
    previewLabel: "My Classes",
    kpis: [
      { label: "Classes", value: "4" },
      { label: "Students", value: "126" },
      { label: "Attendance", value: "94%" },
    ],
    rows: [
      { label: "Grade 5A", value: "32", meta: "Students" },
      { label: "Grade 6B", value: "31", meta: "Students" },
      { label: "Grade 7A", value: "30", meta: "Students" },
    ],
  },
  {
    key: "parent",
    tab: "Parent / Student",
    short: "Parent",
    title: "Know What’s Happening Without Calling The Office.",
    statement: "Fees, attendance, diary and results in one simple view.",
    points: [
      "Check fee balance and print receipts",
      "See attendance and the daily diary",
      "View tests, results and the report card",
      "Send feedback directly to the school",
    ],
    previewLabel: "My Child",
    kpis: [
      { label: "Fees due", value: "PKR 8,500" },
      { label: "Attendance", value: "96%" },
      { label: "New diary", value: "2" },
    ],
    rows: [
      { label: "December voucher", value: "PKR 8,500", meta: "Due" },
      { label: "Term 2 report card", value: "View", meta: "Available" },
      { label: "Parent–teacher meeting", value: "Saturday", meta: "Confirmed" },
    ],
  },
];

export function RoleSwitcher() {
  const [active, setActive] = useState<RoleKey>("exec");
  const view = ROLES.find((item) => item.key === active) ?? ROLES[0];

  return (
    <div>
      <div className="sg-tabs" role="tablist" aria-label="Role views">
        {ROLES.map((role) => (
          <button
            key={role.key}
            type="button"
            role="tab"
            id={`role-tab-${role.key}`}
            aria-selected={active === role.key}
            aria-controls="role-panel"
            aria-label={role.tab}
            className={`sg-tab ${active === role.key ? "active" : ""}`}
            onClick={() => setActive(role.key)}
          >
            <span className="sg-tab-long">{role.tab}</span>
            <span className="sg-tab-short">{role.short}</span>
          </button>
        ))}
      </div>

      <div
        className="sg-role-panel"
        id="role-panel"
        role="tabpanel"
        aria-labelledby={`role-tab-${view.key}`}
        key={view.key}
      >
        <div className="sg-role-copy">
          <h3>{view.title}</h3>
          <p>{view.statement}</p>
          <ul className="sg-role-list">
            {view.points.map((point) => (
              <li key={point}>
                <Check size={14} /> {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="sg-role-preview">
          <div className="sg-role-preview-head">
            <b>{view.previewLabel}</b>
            <span>Sample View</span>
          </div>
          <div className="sg-role-kpis">
            {view.kpis.map((kpi) => (
              <div className="sg-role-kpi" key={kpi.label}>
                <small>{kpi.label}</small>
                <b>{kpi.value}</b>
              </div>
            ))}
          </div>
          <div className="sg-role-rows">
            {view.rows.map((row) => (
              <div className="sg-role-row" key={row.label}>
                <span>{row.label}</span>
                <b>{row.value}</b>
                <em>{row.meta}</em>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
