"use client";

import React, { useState } from "react";
import { BrandMark } from "./BrandMark";

type CampusRow = { name: string; pct: number; note: string };

type CampusView = {
  key: string;
  label: string;
  students: string;
  attendance: string;
  collected: string;
  defaulters: string;
  bars: number[];
  rows: CampusRow[];
};

const CAMPUSES: CampusView[] = [
  {
    key: "all",
    label: "All Campuses",
    students: "1,240",
    attendance: "92.4%",
    collected: "PKR 1.86M",
    defaulters: "38",
    bars: [46, 58, 52, 66, 60, 74, 68, 82],
    rows: [
      { name: "Campus 1 — DHA", pct: 94, note: "On track" },
      { name: "Campus 2 — Clifton", pct: 91, note: "On track" },
      { name: "Campus 3 — Gulberg", pct: 88, note: "Watch" },
    ],
  },
  {
    key: "c1",
    label: "Campus 1",
    students: "620",
    attendance: "93.1%",
    collected: "PKR 940K",
    defaulters: "17",
    bars: [52, 64, 58, 70, 66, 78, 72, 86],
    rows: [
      { name: "Grade 5A", pct: 97, note: "On track" },
      { name: "Grade 6B", pct: 93, note: "On track" },
      { name: "Grade 7A", pct: 91, note: "Watch" },
    ],
  },
  {
    key: "c2",
    label: "Campus 2",
    students: "420",
    attendance: "91.6%",
    collected: "PKR 660K",
    defaulters: "14",
    bars: [44, 56, 50, 62, 58, 70, 64, 76],
    rows: [
      { name: "Grade 3A", pct: 94, note: "On track" },
      { name: "Grade 4B", pct: 90, note: "On track" },
      { name: "Grade 5A", pct: 89, note: "Watch" },
    ],
  },
  {
    key: "c3",
    label: "Campus 3",
    students: "200",
    attendance: "92.0%",
    collected: "PKR 260K",
    defaulters: "7",
    bars: [40, 50, 46, 58, 52, 64, 58, 70],
    rows: [
      { name: "Nursery", pct: 96, note: "On track" },
      { name: "Grade 1A", pct: 92, note: "On track" },
      { name: "Grade 2B", pct: 87, note: "Watch" },
    ],
  },
];

const SIDEBAR = ["Overview", "Campuses", "Staff", "Fees", "Attendance", "Reports"];

export function HeroPreview() {
  const [active, setActive] = useState(CAMPUSES[0].key);
  const campus = CAMPUSES.find((item) => item.key === active) ?? CAMPUSES[0];

  return (
    <div className="sg-browser">
      <div className="sg-browser-bar">
        <span className="sg-dot" />
        <span className="sg-dot" />
        <span className="sg-dot" />
        <span className="sg-url">app.ilmchain.com/executive</span>
        <span className="sg-browser-tag">Sample Interface</span>
      </div>

      <div className="sg-preview-body">
        <aside className="sg-preview-side">
          <div className="sg-preview-brand">
            <BrandMark />
            Ilmchain
          </div>
          <div className="sg-preview-tenant">
            Demo School Group
            <br />
            <span>Session 2026–27</span>
          </div>
          <nav className="sg-preview-nav">
            {SIDEBAR.map((item, index) => (
              <span key={item} className={index === 0 ? "on" : undefined}>
                <i />
                {item}
              </span>
            ))}
          </nav>
          <div className="sg-preview-user">
            <span className="sg-avatar">AS</span>
            <div>
              <b>A. Siddiqui</b>
              <small>School Admin</small>
            </div>
          </div>
        </aside>

        <div className="sg-preview-main">
          <div className="sg-preview-head">
            <div>
              <b>Campus Overview</b>
              <span>{campus.label} · December 2026</span>
            </div>
            <div className="sg-campus-tabs" role="tablist" aria-label="Campus preview">
              {CAMPUSES.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={item.key === active}
                  className={`sg-campus-tab ${item.key === active ? "active" : ""}`}
                  onClick={() => setActive(item.key)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="sg-preview-kpis">
            <div className="sg-kpi">
              <small>Students</small>
              <b>
                <span key={`s-${campus.key}`} className="sg-val">
                  {campus.students}
                </span>
              </b>
              <i>Active</i>
            </div>
            <div className="sg-kpi">
              <small>Attendance</small>
              <b>
                <span key={`a-${campus.key}`} className="sg-val">
                  {campus.attendance}
                </span>
              </b>
              <i>Today</i>
            </div>
            <div className="sg-kpi">
              <small>Collected</small>
              <b>
                <span key={`c-${campus.key}`} className="sg-val">
                  {campus.collected}
                </span>
              </b>
              <i>This month</i>
            </div>
            <div className="sg-kpi">
              <small>Defaulters</small>
              <b>
                <span key={`d-${campus.key}`} className="sg-val">
                  {campus.defaulters}
                </span>
              </b>
              <i>Follow-up</i>
            </div>
          </div>

          <div className="sg-preview-grid">
            <div className="sg-panel">
              <div className="sg-panel-head">
                <b>Fee Collection</b>
                <span>Last 8 weeks</span>
              </div>
              <div className="sg-bars">
                {campus.bars.map((height, index) => (
                  <i
                    key={index}
                    className={index === campus.bars.length - 1 ? "is-now" : undefined}
                    style={{ height: `${height}%` }}
                  />
                ))}
              </div>
            </div>

            <div className="sg-panel">
              <div className="sg-panel-head">
                <b>{active === "all" ? "Campuses" : "Classes"}</b>
                <span>Collection</span>
              </div>
              <div className="sg-rows">
                {campus.rows.map((row) => (
                  <div className="sg-row" key={`${campus.key}-${row.name}`}>
                    <span>{row.name}</span>
                    <em>{row.note}</em>
                    <div className="sg-mini">
                      <i style={{ width: `${row.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
