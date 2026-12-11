"use client";

/**
 * School Admin · Attendance — APP-ONLY page (no P['ad-attendance'] in school-admin-locked.html).
 * Built in the design grammar of the teacher daily-attendance page (P['t-attendance']: toolbar,
 * att-btns radiogroup, badges, card-foot save). Marks are session-only UI state seeded from the
 * page's existing demo marks; the store has no attendance registers.
 */

import React, { useState } from "react";
import { Icon } from "@/components/design/Icon";
import { fdate } from "@/lib/design/charts";
import { designToast } from "@/lib/design/toasts";
import { AdBadge, AdHead, DateWrap, Person, Segx } from "@/components/admin/adKit";
import { useAdminUi, useAdminView } from "@/components/admin/adminUi";

type Mk = "P" | "A" | "L" | "Lv";
const LBL: Record<Mk, string> = { P: "Present", A: "Absent", L: "Late", Lv: "Leave" };
const SEED: Record<string, Mk> = { "ST-2601": "P", "ST-2602": "P", "ST-2603": "L", "ST-2604": "P" };
const pad = (n: number) => String(n).padStart(2, "0");

export function AttendanceView() {
  const { guard, locked } = useAdminUi();
  const v = useAdminView();
  const [cls, setCls] = useState(v.classLabels[0] ?? "");
  const [date, setDate] = useState(v.today);
  const [q, setQ] = useState("");
  const [f, setF] = useState("all");
  const [saved, setSaved] = useState<Record<string, Record<string, Mk>>>({});
  const key = `${cls}|${date}`;
  const [draft, setDraft] = useState<Record<string, Record<string, Mk>>>({});
  const d: Record<string, Mk> = draft[key] ?? saved[key] ?? (date === v.today ? SEED : {});
  const dirty = !!draft[key];
  const isSaved = !!saved[key];
  const kids = v.students.filter((s) => s.className === cls).sort((a, b) => a.roll - b.roll);
  const cnt = { P: 0, A: 0, L: 0, Lv: 0 } as Record<Mk, number>;
  kids.forEach((s) => d[s.id] && cnt[d[s.id]!]++);
  const unmarked = kids.filter((s) => !d[s.id]).length;
  const qq = q.trim().toLowerCase();
  const list = kids.filter((s) => (f === "all" || (f === "none" ? !d[s.id] : d[s.id] === f)) && (!qq || `${s.name} ${s.id} ${pad(s.roll)}`.toLowerCase().includes(qq)));
  const dw = new Date(`${date}T00:00:00`).getDay();
  const set = (patch: Record<string, Mk>) => {
    if (!guard()) return;
    setDraft((x) => ({ ...x, [key]: { ...d, ...patch } }));
  };
  const save = () => {
    if (!guard()) return;
    setSaved((x) => ({ ...x, [key]: d }));
    setDraft((x) => {
      const n = { ...x };
      delete n[key];
      return n;
    });
    designToast("Attendance saved", "ok", `${cls} · ${fdate(date)}${cnt.A ? ` · ${cnt.A} absence alert${cnt.A > 1 ? "s" : ""} sent to parents` : ""}`);
  };

  return (
    <>
      <AdHead school={v.school} campus={v.campusName} title="Daily Attendance" sub="Mark each student present, absent, late or on leave, then save." />
      <div className="card">
        <div className="toolbar" style={{ flexWrap: "wrap", gap: 8 }}>
          <select name="cls" value={cls} onChange={(e) => setCls(e.target.value)} aria-label="Class and section">
            {v.classLabels.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <DateWrap type="date" title="Attendance date" ariaLabel="Attendance date" width={148} value={date} label={fdate(date)} onChange={(x) => setDate(x || v.today)} />
          <button className="btn btn-sm" onClick={() => set(Object.fromEntries(kids.map((s) => [s.id, "P" as Mk])))}>
            <Icon name="tick" size={14} />
            Mark all present
          </button>
          <div className="search">
            <Icon name="search" size={15} />
            <input type="search" placeholder="Find a student" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Find a student" />
          </div>
          <Segx
            cur={f}
            onPick={setF}
            opts={[
              ["all", "All"],
              ["P", "Present"],
              ["A", "Absent"],
              ["L", "Late"],
              ["Lv", "Leave"],
              ["none", "Unmarked"],
            ]}
          />
          <span className="grow" />
          <span className="row sm" style={{ gap: 6 }}>
            <AdBadge t={`Present ${cnt.P}`} kind="green" />
            <AdBadge t={`Absent ${cnt.A}`} kind="red" />
            <AdBadge t={`Late ${cnt.L}`} kind="amber" />
            <AdBadge t={`Leave ${cnt.Lv}`} kind="blue" />
            {unmarked ? <AdBadge t={`Unmarked ${unmarked}`} kind="gray" /> : null}
          </span>
        </div>
        {dw === 0 || dw === 6 ? (
          <div className="sm sec row" style={{ padding: "10px 16px", borderBottom: "1px solid var(--border)" }}>
            <Icon name="info" size={15} /> {fdate(date)} is a weekend. Attendance is normally not required.
          </div>
        ) : null}
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: 70 }}>Roll</th>
                <th>Student</th>
                <th>Status</th>
                <th className="r">Term attendance</th>
              </tr>
            </thead>
            <tbody id="att-body">
              {!kids.length ? (
                <tr>
                  <td colSpan={4}>
                    <div className="empty-row">No students in this section yet.</div>
                  </td>
                </tr>
              ) : list.length ? (
                list.map((s) => (
                  <tr key={s.id}>
                    <td className="mono">{pad(s.roll)}</td>
                    <td>
                      <Person name={s.name} sub={s.id} />
                    </td>
                    <td>
                      <div className="att-btns" role="radiogroup" aria-label={`Status for ${s.name}`}>
                        {(["P", "A", "L", "Lv"] as Mk[]).map((x) => (
                          <button type="button" key={x} className={`${x} ${d[s.id] === x ? "on" : ""}`} aria-pressed={d[s.id] === x} disabled={locked} onClick={() => set({ [s.id]: x })}>
                            {LBL[x]}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td className="r sec">—</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4}>
                    <div className="empty-row">No students match this filter.</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="card-foot">
          {isSaved && !dirty ? (
            <span className="saved-note">
              <Icon name="tick" size={16} /> Attendance saved for {cls} · {fdate(date)}
              {cnt.A ? ` · ${cnt.A} absence alert${cnt.A > 1 ? "s" : ""} sent to parents` : ""}
            </span>
          ) : dirty ? (
            <span className="dirty-note">
              <Icon name="clock" size={16} /> Unsaved changes{unmarked ? ` · ${unmarked} student${unmarked > 1 ? "s" : ""} still unmarked` : ""}
            </span>
          ) : (
            <span className="muted">Not yet marked for {fdate(date)}.</span>
          )}
          <span className="row">
            {dirty ? (
              <button
                className="btn"
                onClick={() =>
                  setDraft((x) => {
                    const n = { ...x };
                    delete n[key];
                    return n;
                  })
                }
              >
                Discard
              </button>
            ) : null}
            <button className="btn btn-primary" onClick={save}>
              Save attendance
            </button>
          </span>
        </div>
      </div>
    </>
  );
}
