"use client";

/**
 * School Admin · Operational Reports — exact port of design P['ad-reports'] (rpAttendance / rpFees / rpExp / rpCmp / rpRows).
 * App data: no attendance registers (unmarked), fees from MOCK_CHALLANS, expenses all OpEx, complaints = store issues (type as category).
 */

import React from "react";
import { Icon } from "@/components/design/Icon";
import { EmptyState } from "@/components/design/kit";
import { monthLabel } from "@/lib/design/charts";
import { exportPrintPDF } from "@/lib/utils/format";
import { avatarTone, initials } from "@/lib/design/markup";
import { AdHead, DateWrap, Segx, dlCSV, money } from "@/components/admin/adKit";
import { useAdminUi, useAdminView } from "@/components/admin/adminUi";
import { cTotal } from "@/components/admin/AdminOverview";
import { cBal } from "@/components/admin/StudentsAdmissionsView";

const RP_PER: Array<[string, string]> = [["2026-11", "November"], ["2026-12", "December (to date)"], ["session", "Full Session"]];
const r1 = (v: number | null) => (v == null ? "—" : `${Math.round(v * 10) / 10}%`);
const EARLY: Record<string, number> = { Nursery: -2, Prep: -1 };
const gradeNum = (c: string) => {
  const g = c.split("-")[0]!;
  return g in EARLY ? EARLY[g]! : +((c.match(/\d+/) || ["0"])[0]!);
};
const WORD: Record<string, number> = { One: 1, Two: 2, Three: 3, Four: 4, Five: 5 };
const gNum = (c: string) => {
  const w = c.split("-")[0]!.split(" ")[1];
  return w && WORD[w] ? WORD[w]! : gradeNum(c);
};

const Mk = ({ v, l, cls = "" }: { v: React.ReactNode; l: string; cls?: string }) => (
  <div className={cls}>
    <b>{v}</b>
    <span>{l}</span>
  </div>
);

export function OperationalReportsView() {
  const { open, ui: U, setUi } = useAdminUi();
  const v = useAdminView();
  const { today, students, feat } = v;
  const rpPer = U.rpPer || today.slice(0, 7);
  const inPer = (d: string) => rpPer === "session" || String(d || "").startsWith(rpPer);
  const perLbl = () => RP_PER.find((p) => p[0] === rpPer)?.[1] ?? monthLabel(rpPer);
  const stu = (id: string) => students.find((s) => s.id === id);

  /* attendance — no registers in the app store: every class is unmarked */
  const A_ = v.classLabels.map((c) => ({ c, days: 0, pct: 0, a: 0, l: 0, lv: 0, low: 0 }));
  /* fees */
  const ch = v.challans.filter((c) => inPer(c.month));
  const byC: Record<string, { billed: number; got: number; bal: number; def: Set<string> }> = {};
  const isOverdue = (c: (typeof ch)[number]) => cBal(c) > 0 && c.dueDate < today;
  ch.forEach((c) => {
    const s = stu(c.student_id);
    if (!s) return;
    const o = (byC[s.className] ||= { billed: 0, got: 0, bal: 0, def: new Set() });
    o.billed += cTotal(c);
    o.got += Math.min(c.paid, cTotal(c));
    o.bal += cBal(c);
    if (isOverdue(c)) o.def.add(c.student_id);
  });
  const defMap: Record<string, { amt: number; n: number }> = {};
  ch.filter(isOverdue).forEach((c) => {
    const o = (defMap[c.student_id] ||= { amt: 0, n: 0 });
    o.amt += cBal(c);
    o.n++;
  });
  const defs = Object.entries(defMap)
    .map(([sid, o]) => ({ s: stu(sid), ...o }))
    .filter((x): x is { s: NonNullable<ReturnType<typeof stu>>; amt: number; n: number } => !!x.s)
    .sort((a, b) => b.amt - a.amt);
  const feeRows = Object.entries(byC).sort((a, b) => gNum(a[0]) - gNum(b[0]));
  const B = feeRows.reduce((a, [, o]) => a + o.billed, 0), G = feeRows.reduce((a, [, o]) => a + o.got, 0);
  /* expenses (all app expenses are operating costs) */
  const ex = v.expenses.filter((x) => inPer(x.date));
  const opex = ex.reduce((a, x) => a + x.amountPKR, 0), capex = 0, T = opex + capex;
  const catMap: Record<string, { type: string; amt: number; n: number }> = {};
  ex.forEach((x) => {
    const o = (catMap[x.category] ||= { type: "OpEx", amt: 0, n: 0 });
    o.amt += x.amountPKR;
    o.n++;
  });
  const cat = Object.entries(catMap).sort((a, b) => b[1].amt - a[1].amt);
  /* complaints */
  const C = v.issues.filter((c) => inPer(c.date));
  const kMap: Record<string, { n: number; res: number; open: number }> = {};
  C.forEach((c) => {
    const o = (kMap[c.type] ||= { n: 0, res: 0, open: 0 });
    o.n++;
    if (c.status === "Resolved") o.res++;
    else o.open++;
  });
  const kCat = Object.entries(kMap).sort((a, b) => b[1].n - a[1].n);
  const res = C.filter((c) => c.status === "Resolved").length;

  const rpRows = (kind: string): Array<Array<string | number>> => {
    if (kind === "attendance") return [["Class", "School days", "Attendance %", "Absences", "Late", "Leave", "Students below 85%"], ...A_.map((x) => [x.c, x.days, Math.round(x.pct * 10) / 10, x.a, x.l, x.lv, x.low])];
    if (kind === "fees")
      return [
        ["Class", "Billed", "Collected", "Outstanding", "Defaulters"],
        ...feeRows.map(([c, o]) => [c, o.billed, o.got, o.bal, o.def.size]),
        [],
        ["Defaulter", "Admission no.", "Class", "Overdue challans", "Overdue amount"],
        ...defs.map((d) => [d.s.name, d.s.id, d.s.className, d.n, d.amt]),
      ];
    if (kind === "expenses") return [["Date", "Type", "Category", "Description", "Vendor", "Amount"], ...ex.map((x) => [x.date, "OpEx", x.category, x.title, "", x.amountPKR])];
    if (kind === "complaints") return [["ID", "Date", "From", "Type", "Category", "Subject", "Status", "Replies"], ...C.map((c) => [c.id, c.date, c.reporterName, c.type, c.type, c.subject, c.status, c.response ? 1 : 0])];
    return [];
  };
  const csv = (k: string) => {
    const kinds = k === "all" ? ["attendance", "fees", "expenses", "complaints"].filter((x) => feat(x)) : [k];
    const rows = k === "all" ? kinds.flatMap((x, i) => [...(i ? [[]] : []), [`${x.toUpperCase()} · ${perLbl()}`], ...rpRows(x)]) : rpRows(k);
    dlCSV(`${k}-report-${rpPer}.csv`, rows);
  };
  const pdf = (kind: string, title: string) => {
    if (kind === "all") {
      let all: Array<Array<string | number>> = [];
      ["attendance", "fees", "expenses", "complaints"].forEach((k) => {
        const d = rpRows(k);
        if (d.length) all = all.concat([[`${k.toUpperCase()} SUMMARY`]], d, [[]]);
      });
      exportPrintPDF(title, perLbl(), [""], all);
      return;
    }
    const d = rpRows(kind);
    exportPrintPDF(title, perLbl(), (d[0] ?? []).map(String), d.slice(1));
  };
  const RpHead = ({ ic, tone, t, sub, kind }: { ic: string; tone: string; t: string; sub: string; kind: string }) => (
    <div className="card-head">
      <div>
        <h3>
          <span className={`h-ic ${tone}`}>
            <Icon name={ic} size={15} />
          </span>
          {t.replace(/&/g, "And")}
        </h3>
        <p>{sub}</p>
      </div>
      <div style={{ display: "flex", gap: 6 }}>
        <button className="btn btn-sm" onClick={() => csv(kind)}>
          <Icon name="download" size={14} />
          CSV
        </button>
        <button type="button" className="btn btn-sm" onClick={() => pdf(kind, t)}>
          <Icon name="file" size={14} />
          PDF
        </button>
      </div>
    </div>
  );

  const parts: React.ReactNode[] = [];
  if (feat("attendance")) {
    const tot = A_.reduce((a, x) => a + x.pct * x.days, 0) / Math.max(1, A_.reduce((a, x) => a + x.days, 0));
    parts.push(
      <div className="card rp-card" key="att">
        <RpHead ic="check" tone="t-green" t="Attendance summary" sub={`By class · ${perLbl()}`} kind="attendance" />
        <div className="card-body">
          <div className="oc-kpis">
            <Mk v={r1(tot)} l="Average attendance" />
            <Mk v={A_.reduce((a, x) => a + x.a, 0)} l="Absences" />
            <Mk v={A_.reduce((a, x) => a + x.l, 0)} l="Late arrivals" />
            <Mk v={A_.reduce((a, x) => a + x.low, 0)} l="Students below 85%" cls={A_.some((x) => x.low) ? "warn" : ""} />
          </div>
        </div>
        <div className="table-wrap">
          <table className="table compact">
            <thead>
              <tr>
                <th>Class</th>
                <th className="r">Days</th>
                <th>Attendance</th>
                <th className="r">Absent</th>
                <th className="r">Late</th>
                <th className="r">Below 85%</th>
              </tr>
            </thead>
            <tbody>
              {A_.map((x) => (
                <tr key={x.c}>
                  <td className="strong">{x.c}</td>
                  <td className="r num">{x.days}</td>
                  <td>
                    <div className="rp-bar">
                      <span className="trk">
                        <span style={{ width: `${x.pct}%`, background: x.pct >= 90 ? "var(--emerald)" : x.pct >= 85 ? "var(--amber)" : "var(--rose)" }} />
                      </span>
                      <b>{r1(x.pct)}</b>
                    </div>
                  </td>
                  <td className="r num">{x.a}</td>
                  <td className="r num">{x.l}</td>
                  <td className="r num">{x.low ? <span className="badge b-amber">{x.low}</span> : "0"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }
  if (feat("fees"))
    parts.push(
      <div className="card rp-card" key="fees">
        <RpHead ic="wallet" tone="t-blue" t="Fee collections & defaulters" sub={`Challans for ${perLbl()}`} kind="fees" />
        <div className="card-body">
          <div className="oc-kpis">
            <Mk v={money(B)} l="Billed" />
            <Mk v={money(G)} l="Collected" />
            <Mk v={B ? `${Math.round((G / B) * 100)}%` : "—"} l="Collection rate" />
            <Mk v={defs.length} l="Defaulters" cls={defs.length ? "warn" : ""} />
          </div>
        </div>
        <div className="table-wrap">
          <table className="table compact">
            <thead>
              <tr>
                <th>Class</th>
                <th className="r">Billed</th>
                <th className="r">Collected</th>
                <th className="r">Outstanding</th>
                <th className="r">Defaulters</th>
              </tr>
            </thead>
            <tbody>
              {feeRows.map(([c, o]) => (
                <tr key={c}>
                  <td className="strong">{c}</td>
                  <td className="r num">{money(o.billed)}</td>
                  <td className="r num">{money(o.got)}</td>
                  <td className="r num">{money(o.bal)}</td>
                  <td className="r num">{o.def.size}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {defs.length ? (
          <>
            <div className="rp-sub">
              <Icon name="alert" size={13} />
              Top defaulters
            </div>
            <div className="rp-defs">
              {defs.slice(0, 5).map((d) => (
                <button className="rp-def" key={d.s.id} onClick={() => open({ kind: "student", id: d.s.id })}>
                  <span className="avatar" data-tone={avatarTone(initials(d.s.name))}>
                    {initials(d.s.name)}
                  </span>
                  <span>
                    <b>{d.s.name}</b>
                    <small>
                      {d.s.className} · {d.n} overdue challan{d.n > 1 ? "s" : ""}
                    </small>
                  </span>
                  <b className="amt">{money(d.amt)}</b>
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="rp-sub ok">
            <Icon name="check" size={13} />
            No overdue challans in this period
          </div>
        )}
      </div>
    );
  if (feat("expenses"))
    parts.push(
      <div className="card rp-card" key="exp">
        <RpHead ic="receipt" tone="t-amber" t="Expenses — OpEx vs CapEx" sub={`${ex.length} records · ${perLbl()}`} kind="expenses" />
        <div className="card-body">
          <div className="oc-kpis">
            <Mk v={money(opex)} l="Operating (OpEx)" />
            <Mk v={money(capex)} l="Assets (CapEx)" />
            <Mk v={money(0)} l="Furniture" />
            <Mk v={money(0)} l="Computers & IT" />
          </div>
          <div className="rp-split mt">
            <span className="op" style={{ flex: opex || 0.0001 }}>
              {T ? Math.round((opex / T) * 100) : 0}% OpEx
            </span>
            <span className="cx" style={{ flex: capex || 0.0001 }}>
              {T ? Math.round((capex / T) * 100) : 0}% CapEx
            </span>
          </div>
        </div>
        <div className="table-wrap">
          <table className="table compact">
            <thead>
              <tr>
                <th>Category</th>
                <th>Type</th>
                <th className="r">Records</th>
                <th className="r">Amount</th>
                <th className="r">Share</th>
              </tr>
            </thead>
            <tbody>
              {cat.length ? (
                cat.map(([c, o]) => (
                  <tr className="" key={c}>
                    <td className="strong">{c}</td>
                    <td>
                      <span className={`kind ${o.type === "OpEx" ? "k-quiz" : "k-prac"}`}>{o.type}</span>
                    </td>
                    <td className="r num">{o.n}</td>
                    <td className="r num">{money(o.amt)}</td>
                    <td className="r num">{T ? Math.round((o.amt / T) * 100) : 0}%</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5}>
                    <div className="empty-row">No expenses in this period.</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  if (feat("complaints"))
    parts.push(
      <div className="card rp-card" key="cmp">
        <RpHead ic="inbox" tone="t-red" t="Complaints & feedback resolution" sub={`Received in ${perLbl()}`} kind="complaints" />
        <div className="card-body">
          <div className="oc-kpis">
            <Mk v={C.length} l="Received" />
            <Mk v={res} l="Resolved" />
            <Mk v={C.length ? `${Math.round((res / C.length) * 100)}%` : "—"} l="Resolution rate" />
            <Mk v="—" l="Avg. first response" />
          </div>
        </div>
        <div className="table-wrap">
          <table className="table compact">
            <thead>
              <tr>
                <th>Category</th>
                <th className="r">Received</th>
                <th className="r">Resolved</th>
                <th className="r">Still open</th>
              </tr>
            </thead>
            <tbody>
              {kCat.length ? (
                kCat.map(([c, o]) => (
                  <tr key={c}>
                    <td className="strong">{c}</td>
                    <td className="r num">{o.n}</td>
                    <td className="r num">{o.res}</td>
                    <td className="r num">{o.open ? <span className="badge b-red">{o.open}</span> : "0"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4}>
                    <div className="empty-row">No messages received in this period.</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );

  const cur = today.slice(0, 7), prev = (() => {
    const [y, m] = cur.split("-").map(Number) as [number, number];
    return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
  })();
  const customMo = rpPer !== "session" ? rpPer : "";
  return (
    <>
      <AdHead
        school={v.school}
        campus={v.campusName}
        title="Operational Reports"
        sub="Attendance, fee collections, expenses and complaint resolution — filter by any month or full session."
        actions={
          <>
            <button type="button" className="btn" onClick={() => pdf("all", "Operational Reports — All Sections")}>
              <Icon name="file" size={15} />
              Export PDF
            </button>
            <button className="btn btn-primary" onClick={() => csv("all")}>
              <Icon name="download" size={15} />
              Export All (CSV)
            </button>
          </>
        }
      />
      <div className="card mb">
        <div className="toolbar" style={{ flexWrap: "wrap", gap: 10 }}>
          <Segx
            cur={[cur, prev, "session"].includes(rpPer) ? rpPer : ""}
            onPick={(x) => setUi({ rpPer: x })}
            opts={[
              [cur, `This Month (${monthLabel(cur)})`],
              [prev, monthLabel(prev)],
              ["session", "Full Session"],
            ]}
          />
          <DateWrap type="month" title="View operational reports for any specific month" ariaLabel="Select report month" width={148} value={customMo} label={customMo ? monthLabel(customMo) : "Select Month"} onChange={(x) => setUi({ rpPer: x || "session" })} />
          {rpPer !== "session" ? (
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => setUi({ rpPer: "session" })}>
              <Icon name="x" size={13} />
              Full Session
            </button>
          ) : null}
          <span className="grow" />
          <span className="sm muted">
            Period: <strong>{perLbl()}</strong>
          </span>
        </div>
      </div>
      <div className="rp-grid" id="rp-wrap">
        {parts.length ? parts : <EmptyState icon="toggle" title="No report modules enabled" text="Attendance, fees, expenses and complaints are all turned off for this school." />}
      </div>
    </>
  );
}
