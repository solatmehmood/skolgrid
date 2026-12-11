"use client";

/** Exact port of design P['p-ptm'] (parent-locked.html ~8118) + A['p-ptm-*' / 'p-ptm-view']. */

import React from "react";
import { Icon } from "@/components/design/Icon";
import { PTM_K, usePcUi, usePcView } from "@/components/parent/pcUi";
import { PcBadge, PcHead, PcStat, PSel, Segx, StatClick, fshort, t12, tblEmpty } from "@/components/parent/pcKit";

export function ParentPtmView() {
  const { ui, setUi, open } = usePcUi();
  const v = usePcView();
  const kids = v.kids;
  const kidSel = ui.ptmKid !== "all" && !kids.find((k) => k.id === ui.ptmKid) ? "all" : ui.ptmKid;
  const shown = kidSel === "all" ? kids : kids.filter((k) => k.id === kidSel);
  const rel = v.ptms.map((p) => ({ p, ks: shown.filter((k) => v.ptmForKid(p, k)) })).filter((x) => x.ks.length);
  const isUp = (p: (typeof rel)[number]["p"]) => p.status === "Upcoming" && p.date >= v.today;
  const up = rel.filter((x) => isUp(x.p)).sort((a, b) => (a.p.date + a.p.start).localeCompare(b.p.date + b.p.start));
  const past = rel.filter((x) => !isUp(x.p)).sort((a, b) => (b.p.date + b.p.start).localeCompare(a.p.date + a.p.start));
  const list = ui.pPtmSt === "upcoming" ? up : ui.pPtmSt === "past" ? past : [...up, ...past];

  return (
    <>
      <PcHead v={v} title="Parent Meetings" sub={`Meetings with teachers for ${kids.map((k) => k.name.split(" ")[0]).join(" and ")}.`} />
      <div className="stats mb">
        <StatClick onClick={() => setUi({ pPtmSt: "upcoming" })}>
          <PcStat label="Upcoming" value={up.length} sub={up[0] ? `Next: ${fshort(up[0].p.date)}` : "None scheduled"} />
        </StatClick>
        <StatClick onClick={() => setUi({ pPtmSt: "past" })}>
          <PcStat label="Past Meetings" value={past.length} sub="Completed" />
        </StatClick>
        <StatClick onClick={() => setUi({ pPtmSt: "all" })}>
          <PcStat label="All Meetings" value={rel.length} sub={`${kids.length} child${kids.length === 1 ? "" : "ren"}`} />
        </StatClick>
      </div>
      <div className="card">
        <div className="t-att-tb1">
          <Segx opts={[["all", "All"], ["upcoming", "Upcoming"], ["past", "Past"]]} cur={ui.pPtmSt} onPick={(x) => setUi({ pPtmSt: x })} />
          {kids.length > 1 ? <PSel name="pkid" label="Filter by child" opts={[["all", "All Children"], ...kids.map((k): [string, string] => [k.id, k.name])]} value={kidSel} onChange={(x) => setUi({ ptmKid: x })} /> : null}
          <span className="grow" />
          <span className="sm muted">
            {list.length} {list.length === 1 ? "meeting" : "meetings"}
          </span>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Date And Time</th>
                <th>Child</th>
                <th>Meeting Topic</th>
                <th>Status / Join</th>
              </tr>
            </thead>
            <tbody>
              {list.length
                ? list.map(({ p, ks }) => (
                    <tr key={p.id} className="click" title="Click for meeting details" onClick={() => open({ kind: "ptm-view", id: p.id })}>
                      <td className="nw">
                        <div className="strong">{fshort(p.date)}</div>
                        <div className="cell-sub">
                          {t12(p.start)} – {t12(p.end)}
                        </div>
                      </td>
                      <td>
                        <div className="strong">{ks.map((k) => k.name.split(" ")[0]).join(", ")}</div>
                        <div className="cell-sub">{p.cls}</div>
                      </td>
                      <td>
                        <div className="strong">{p.agenda}</div>
                        <div className="cell-sub">{p.teacher}</div>
                      </td>
                      <td className="nw">
                        {p.mode === "Online" && p.status === "Upcoming" ? (
                          <a className="btn btn-sm btn-primary" href={p.link} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
                            <Icon name="video" size={13} />
                            Join
                          </a>
                        ) : (
                          <PcBadge t={p.status} kind={PTM_K[p.status] || "gray"} />
                        )}
                      </td>
                    </tr>
                  ))
                : tblEmpty(4, "No meetings here.")}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
