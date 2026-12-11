"use client";

/** Exact port of design P['p-diary'] (parent-locked.html ~6503) + A['p-diary-*' / 't-diary-view']. */

import React from "react";
import { Icon } from "@/components/design/Icon";
import { usePcUi, usePcView } from "@/components/parent/pcUi";
import { ChildBar, PcBadge, PcExport, PcHead, PcStat, PSel, Seg, StatClick, diaryVisible, fshort } from "@/components/parent/pcKit";

export function ParentDiaryView() {
  const { ui, setUi, open } = usePcUi();
  const v = usePcView();
  const s = v.child;
  const allChild = v.diary.filter((e) => e.cls === s.className || e.cls === "All");
  const hwDue = allChild.filter((e) => e.type === "Homework" && e.due && e.due >= v.today);
  const cntDiary = allChild.filter((e) => e.type === "Diary").length;
  const cntNotice = allChild.filter((e) => e.type === "Notice").length;
  const subs = [...new Set(allChild.map((e) => e.subject).filter(Boolean))].sort();
  const list = diaryVisible(v, ui);
  const nextHw = hwDue.slice().sort((a, b) => a.due.localeCompare(b.due))[0];
  const kpi = (t: string) => setUi((u) => ({ pDiaryType: u.pDiaryType === t ? "All" : t }));

  return (
    <>
      <PcHead v={v} title="Daily Diary And Notices" sub={`${s.name} · ${s.className}`} actions={<PcExport v={v} k="diary" />} />
      <ChildBar v={v} page="p-diary" />
      <div className="stats mb">
        <StatClick onClick={() => kpi("Homework")}>
          <PcStat label="Homework Due" value={hwDue.length} sub={hwDue.length ? `Next due ${fshort(nextHw!.due)}` : "Nothing pending"} />
        </StatClick>
        <StatClick onClick={() => kpi("Diary")}>
          <PcStat label="Class Diary" value={cntDiary} sub="Daily lesson notes" />
        </StatClick>
        <StatClick onClick={() => kpi("Notice")}>
          <PcStat label="Notices" value={cntNotice} sub="School updates" />
        </StatClick>
      </div>
      <div className="card">
        <div className="t-att-tb1">
          <Seg opts={[["All", "All"], ["Homework", "Homework"], ["Diary", "Diary"], ["Notice", "Notice"]]} cur={ui.pDiaryType} onPick={(x) => setUi({ pDiaryType: x })} />
          <PSel name="dsub" label="Filter by subject" opts={[["all", "All Subjects"], ...subs.map((x): [string, string] => [x, x])]} value={ui.dSub} onChange={(x) => setUi({ dSub: x })} />
          <span className="grow" />
          <span className="sm muted">
            {list.length} {list.length === 1 ? "update" : "updates"}
          </span>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Homework / Notice</th>
                <th>Due Date</th>
              </tr>
            </thead>
            <tbody>
              {list.length ? (
                list.map((e) => (
                  <tr key={e.id} className="click" title="Click to read" onClick={() => open({ kind: "diary-view", id: e.id })}>
                    <td className="nw">{fshort(e.date)}</td>
                    <td className="nw">
                      <PcBadge t={e.type} />
                    </td>
                    <td>
                      <div className="strong">{e.title}</div>
                      <div className="t-diary-snip">
                        {e.subject ? e.subject + " · " : ""}
                        {e.body}
                      </div>
                    </td>
                    <td className="nw">
                      {e.due ? (
                        <span className="t-diary-due">
                          <Icon name="calendar" size={12} />
                          {fshort(e.due)}
                        </span>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4}>
                    <div className="empty-row">No updates for this filter.</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
