"use client";

import React, { useMemo, useState } from "react";
import { Eye } from "lucide-react";
import { useAdmin, type CampusIssue } from "@/lib/services/adminStore";
import { formatDate } from "@/lib/utils/format";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Drawer } from "@/components/ui/Drawer";
import { useToast } from "@/components/ui/ToastProvider";

const TYPE_TONE: Record<CampusIssue["type"], BadgeTone> = {
  Complaint: "red",
  Suggestion: "blue",
  Feedback: "green",
};

const STATUS_TONE: Record<CampusIssue["status"], BadgeTone> = {
  Open: "amber",
  "In Review": "blue",
  Resolved: "green",
};

export function AdminComplaintsView() {
  const { issues, updateIssue } = useAdmin();
  const { toast } = useToast();

  const [typeFilter, setTypeFilter] = useState<CampusIssue["type"] | "All">("All");
  const [active, setActive] = useState<CampusIssue | null>(null);
  const [status, setStatus] = useState<CampusIssue["status"]>("Open");
  const [response, setResponse] = useState("");

  const filtered = useMemo(
    () =>
      issues.filter((i) => typeFilter === "All" || i.type === typeFilter),
    [issues, typeFilter]
  );

  const openIssue = (i: CampusIssue) => {
    setActive(i);
    setStatus(i.status);
    setResponse(i.response);
  };

  const handleSave = () => {
    if (!active) return;
    updateIssue(active.id, { status, response: response.trim() });
    toast(`Issue marked as ${status}.`, "ok");
    setActive(null);
  };

  const columns: Column<CampusIssue>[] = [
    {
      key: "type",
      header: "Type",
      render: (i) => <Badge tone={TYPE_TONE[i.type]}>{i.type}</Badge>,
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
          {i.reporterName} · {i.reporterRole}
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
      render: (i) => <Badge tone={STATUS_TONE[i.status]}>{i.status}</Badge>,
    },
    {
      key: "open",
      header: "Details",
      render: (i) => (
        <Button size="sm" variant="secondary" onClick={() => openIssue(i)}>
          <Eye className="h-3.5 w-3.5" />
          Open
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
          Complaints &amp; Feedback
        </h1>
        <p className="mt-1 text-[13.5px] text-ink-2">
          Respond to parent and teacher complaints, suggestions, and feedback
          for Campus 1 — DHA.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-line bg-surface p-4 shadow-sg-xs">
        {(["All", "Complaint", "Suggestion", "Feedback"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTypeFilter(t)}
            className={`rounded-lg px-3 py-1.5 text-[12.5px] font-semibold transition ${
              typeFilter === t
                ? "bg-navy text-white"
                : "bg-fill-2 text-ink-2 hover:bg-fill"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <DataTable columns={columns} data={filtered} rowKey={(i) => i.id} />
      </section>

      <Drawer
        open={Boolean(active)}
        onClose={() => setActive(null)}
        title="Issue Details"
        subtitle={
          active ? `Submitted ${formatDate(active.date)} · Campus 1 — DHA` : undefined
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setActive(null)}>
              Close
            </Button>
            <Button id="sg-admin-save-issue-btn" onClick={handleSave}>
              Save Response
            </Button>
          </>
        }
      >
        {active ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={TYPE_TONE[active.type]}>{active.type}</Badge>
              <Badge tone="navy">
                Reporter: {active.reporterName} ({active.reporterRole})
              </Badge>
            </div>
            <div className="rounded-xl border border-line bg-fill-2 p-4">
              <div className="font-display text-[15px] font-bold text-ink">
                {active.subject}
              </div>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink-2">
                {active.detail}
              </p>
            </div>
            <div>
              <label
                htmlFor="sg-ad-iss-status"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Status
              </label>
              <select
                id="sg-ad-iss-status"
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as CampusIssue["status"])
                }
                className="sg-modal-input"
              >
                <option value="Open">Open</option>
                <option value="In Review">In Review</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="sg-ad-iss-resp"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Official Response
              </label>
              <textarea
                id="sg-ad-iss-resp"
                rows={4}
                value={response}
                onChange={(e) => setResponse(e.target.value)}
                placeholder="Write a clear response…"
                className="w-full rounded-[10px] border border-[#DDE3EC] bg-[#FBFCFE] p-3 text-[13.5px] text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
              />
            </div>
          </div>
        ) : null}
      </Drawer>
    </div>
  );
}
