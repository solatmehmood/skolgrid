"use client";

/**
 * Exact port of design P['gp-ops'] (executive-principal-locked.html): attendance + issue
 * KPIs, term attendance bars, open/resolved issues chart and the Issues Center with
 * tabs, filters and the Executive reply drawer (sgOpenIssueDetail).
 */

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useExecutive, useGpCampuses } from "@/lib/services/executiveStore";
import { Icon } from "@/components/design/Icon";
import { Chart } from "@/components/design/kit";
import { SER, colChart, fdate, tipAttr, tipHTML } from "@/lib/design/charts";
import { DEMO_TODAY } from "@/lib/services/authService";
import { cvToday } from "@/lib/services/executiveCampus";
import { GpBadge, GpHead, GpStat } from "@/components/executive/gpKit";
import { IssueDetailDrawer } from "@/components/executive/ExecutiveOverlays";
import { shortName } from "@/components/executive/ExecutiveOverview";

const STAFF_RX = /teacher|staff|admin|accountant|faculty/i;

export function OperationsAttendanceView() {
  const router = useRouter();
  const { ui, setUi, issues } = useExecutive();
  const { C, V } = useGpCampuses();
  const [open, setOpen] = useState<{ id: string; toExec: boolean } | null>(null);
  const fCamp = ui.gpOpsCamp || "all", fStat = ui.gpOpsStat || "all", fTab = ui.gpOpsTab || "all", fQ = (ui.gpOpsQ || "").trim().toLowerCase();
  const items = C.map((c, i) => ({ c, v: V[i]! })).filter((x) => fCamp === "all" || x.c.id === fCamp);
  const replyOf = (id: string) => issues.find((x) => x.id === id)?.response || "";

  const rawIssues = items.flatMap((x) =>
    x.v.complaints.map((k, idx) => {
      const isStaff = STAFF_RX.test(String(k.source || "Parent"));
      return { ...k, cid: x.c.id, campus: x.c.name, sourceLabel: isStaff ? "Staff / Teacher" : "Student / Parent", isStaff, toExec: idx === 0, reply: replyOf(k.id) };
    })
  );
  const cntAll = rawIssues.length;
  const cntStu = rawIssues.filter((k) => !k.isStaff).length;
  const cntStaff = rawIssues.filter((k) => k.isStaff).length;
  const cntExec = rawIssues.filter((k) => k.toExec).length;
  const allIssues = rawIssues.filter(
    (k) =>
      (fTab === "all" || (fTab === "student" ? !k.isStaff : fTab === "staff" ? k.isStaff : k.toExec)) &&
      (fStat === "all" || (fStat === "open" ? k.status !== "Resolved" : k.status === fStat)) &&
      (!fQ || `${k.id} ${k.campus} ${k.subject || ""} ${k.sourceLabel}`.toLowerCase().includes(fQ))
  );
  const pres = items.reduce((a, x) => a + x.v.att.present, 0), mk = items.reduce((a, x) => a + x.v.att.marked, 0);
  const opsShort = items.map((x) => shortName(x.c.name));
  const openByC = items.map((x) => x.v.complaints.filter((k) => k.status !== "Resolved").length);
  const resByC = items.map((x) => x.v.complaints.filter((k) => k.status === "Resolved").length);
  const execOpen = rawIssues.filter((k) => k.toExec && k.status !== "Resolved").length;
  const filtered = fTab !== "all" || fCamp !== "all" || fStat !== "all" || !!fQ;
  const TABS: Array<[string, string]> = [
    ["all", `All Issues (${cntAll})`],
    ["student", `Students / Parents (${cntStu})`],
    ["staff", `Staff / Teachers (${cntStaff})`],
    ["exec", `To Executive (${cntExec})`],
  ];

  return (
    <>
      <GpHead
        title="Attendance And Issues"
        sub="Monitor daily campus attendance and resolve student, parent, and staff issues across Beaconwood Academy."
        actions={
          <button type="button" className="btn" onClick={() => router.push("/executive")}>
            Back To Overview
          </button>
        }
      />
      <div className="stats">
        <GpStat label="Attendance today" value={mk ? Math.round((pres / mk) * 1000) / 10 + "%" : "—"} sub={`${pres} of ${mk} students present`} />
        <GpStat
          label="Open issues"
          value={rawIssues.filter((k) => k.status !== "Resolved").length}
          sub={`${cntStu} student/parent · ${cntStaff} staff · ${execOpen} to Executive`}
        />
        <GpStat label="Resolved issues" value={rawIssues.filter((k) => k.status === "Resolved").length} sub="Closed this term" />
      </div>
      <div className="grid-2 mb sa-top">
        <div className="card">
          <div className="card-head">
            <div>
              <h3>
                <span className="h-ic t-blue">
                  <Icon name="check" size={15} />
                </span>
                Term Attendance By Campus
              </h3>
              <p>Target benchmark = 90%</p>
            </div>
          </div>
          <div className="card-body">
            <div className="gp-bars">
              {items.map((x, i) => {
                const p = x.v.att.term, t = cvToday(x.v);
                return (
                  <div
                    key={x.c.id}
                    className="gp-bar-row"
                    data-tip={tipHTML(x.c.name, [
                      ["", "Term attendance", p != null ? p + "%" : "—"],
                      ["", "Today", t != null ? t + "%" : "Not marked"],
                    ])}
                  >
                    <span className="gb-l">{opsShort[i]}</span>
                    <span className="gb-track">
                      <span className={`gb-fill ${p != null && p < 90 ? "warn" : ""}`} style={{ width: `${p || 0}%` }} />
                      <i className="gb-target" style={{ left: "90%" }} />
                    </span>
                    <b className="gb-v">{p != null ? p + "%" : "—"}</b>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div className="card">
          <div className="card-head">
            <div>
              <h3>
                <span className="h-ic t-red">
                  <Icon name="alert" size={15} />
                </span>
                Issues By Campus (Open vs. Resolved)
              </h3>
              <p>Student, parent And staff issue volume per campus</p>
            </div>
            <div className="ch-legend">
              <span>
                <i style={{ background: SER.b }} />
                Open
              </span>
              <span>
                <i style={{ background: SER.a }} />
                Resolved
              </span>
            </div>
          </div>
          <div className="card-body">
            <Chart
              svg={colChart({
                h: 180,
                labels: opsShort,
                series: [
                  { name: "Open", color: SER.b, data: openByC },
                  { name: "Resolved", color: SER.a, data: resByC },
                ],
                stacked: true,
                int: true,
                tickFmt: (v) => String(Math.round(v)),
                tips: (i) => tipAttr(items[i]!.c.name, [[SER.b, "Open", String(openByC[i])], [SER.a, "Resolved", String(resByC[i])]]),
                aria: "Open and resolved issues by campus",
              })}
            />
          </div>
        </div>
      </div>
      <div className="card">
        <div className="card-head" style={{ flexWrap: "wrap", gap: 12 }}>
          <div>
            <h3>
              <span className="h-ic t-red">
                <Icon name="inbox" size={15} />
              </span>
              Issues Center — Students, Parents And Staff
            </h3>
            <p>Review and respond directly to campus issues and Executive escalations</p>
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {TABS.map(([k, lbl]) => (
              <button key={k} type="button" className={`btn btn-sm ${fTab === k ? "btn-primary" : ""}`} onClick={() => setUi({ gpOpsTab: k })}>
                {lbl}
              </button>
            ))}
          </div>
        </div>
        <div className="toolbar" style={{ flexWrap: "wrap", gap: 10, borderBottom: "1px solid var(--border)" }}>
          <div className="search" style={{ flex: 1, minWidth: 190 }}>
            <Icon name="search" size={15} />
            <input type="search" placeholder="Search issue, ID, or campus" value={ui.gpOpsQ} onChange={(e) => setUi({ gpOpsQ: e.target.value })} aria-label="Search issues" />
          </div>
          <select className="input" style={{ width: "auto", height: 34 }} value={fCamp} onChange={(e) => setUi({ gpOpsCamp: e.target.value })} aria-label="Filter issues by campus">
            <option value="all">All Campuses</option>
            {C.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select className="input" style={{ width: "auto", height: 34 }} value={fStat} onChange={(e) => setUi({ gpOpsStat: e.target.value })} aria-label="Filter issue status">
            <option value="all">All Statuses</option>
            <option value="open">Open And In Review</option>
            <option value="In Review">In Review Only</option>
            <option value="Resolved">Resolved Only</option>
          </select>
          {filtered ? (
            <button type="button" className="btn btn-sm" onClick={() => setUi({ gpOpsTab: "all", gpOpsCamp: "all", gpOpsStat: "all", gpOpsQ: "" })}>
              Reset
            </button>
          ) : null}
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>ID And Date</th>
                <th>Campus</th>
                <th>Reported By</th>
                <th>Issue Details And Executive Reply</th>
                <th>Status</th>
                <th className="r">Action</th>
              </tr>
            </thead>
            <tbody>
              {allIssues.length ? (
                allIssues.map((k) => (
                  <tr key={k.id} className="clickable" onClick={() => setOpen({ id: k.id, toExec: k.toExec })}>
                    <td className="nw">
                      <div className="mono strong">{k.id}</div>
                      <div className="sm muted">{fdate(k.date || DEMO_TODAY)}</div>
                    </td>
                    <td className="strong nw">{k.campus}</td>
                    <td className="nw">
                      <span className={`pill ${k.isStaff ? "st-Grace" : "st-Active"}`} style={{ height: 22, fontSize: 11 }}>
                        {k.sourceLabel}
                      </span>
                    </td>
                    <td>
                      <div className="strong">
                        {k.subject}
                        {k.toExec ? (
                          <>
                            {" "}
                            <span className="pill st-Locked" style={{ height: 19, fontSize: 10, marginLeft: 5 }}>
                              To Executive
                            </span>
                          </>
                        ) : null}
                      </div>
                      {k.reply ? (
                        <div style={{ marginTop: 6, padding: "7px 10px", borderRadius: 8, background: "var(--blue-soft)", borderLeft: "3px solid var(--blue)", fontSize: "12.5px", color: "var(--navy)" }}>
                          <strong>Executive Reply:</strong> {k.reply}
                        </div>
                      ) : null}
                    </td>
                    <td>
                      <GpBadge t={k.status} kind={k.status === "Resolved" ? "green" : k.status === "In Review" ? "blue" : "amber"} />
                    </td>
                    <td className="r nw">
                      <button
                        type="button"
                        className={`btn btn-sm ${k.status === "Resolved" ? "" : "btn-primary"}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpen({ id: k.id, toExec: k.toExec });
                        }}
                      >
                        {k.reply ? "View / Reply" : "Open Issue"}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="empty-row">
                    No issues match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <IssueDetailDrawer open={open !== null} onClose={() => setOpen(null)} issueId={open?.id ?? null} toExec={open?.toExec} />
    </>
  );
}
