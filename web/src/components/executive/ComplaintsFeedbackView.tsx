"use client";

import React, { useMemo, useState } from "react";
import { Eye } from "lucide-react";
import {
  useExecutive,
  type ExecutiveIssue,
  type IssueStatus,
  type IssueType,
} from "@/lib/services/executiveStore";
import { formatDate } from "@/lib/utils/format";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Drawer } from "@/components/ui/Drawer";
import { useToast } from "@/components/ui/ToastProvider";

const TYPE_TONE: Record<IssueType, BadgeTone> = {
  Complaint: "red",
  Suggestion: "blue",
  Feedback: "green",
};

const STATUS_TONE: Record<IssueStatus, BadgeTone> = {
  Open: "amber",
  "In Review": "blue",
  Resolved: "green",
};

export function ComplaintsFeedbackView() {
  const { campusStats, issues, updateIssue } = useExecutive();
  const { toast } = useToast();

  const [typeFilter, setTypeFilter] = useState<IssueType | "All">("All");
  const [campusFilter, setCampusFilter] = useState("All");
  const [activeIssue, setActiveIssue] = useState<ExecutiveIssue | null>(null);
  const [draftStatus, setDraftStatus] = useState<IssueStatus>("Open");
  const [draftResponse, setDraftResponse] = useState("");

  const filtered = useMemo(() => {
    return issues.filter((i) => {
      if (typeFilter !== "All" && i.type !== typeFilter) return false;
      if (campusFilter !== "All" && i.campus_id !== campusFilter) return false;
      return true;
    });
  }, [campusFilter, issues, typeFilter]);

  const openIssueDrawer = (issue: ExecutiveIssue) => {
    setActiveIssue(issue);
    setDraftStatus(issue.status);
    setDraftResponse(issue.response);
  };

  const handleSaveResponse = () => {
    if (!activeIssue) return;
    updateIssue(activeIssue.id, {
      status: draftStatus,
      response: draftResponse.trim(),
    });
    toast(`Updated issue status to ${draftStatus}.`, "ok");
    setActiveIssue(null);
  };

  const columns: Column<ExecutiveIssue>[] = [
    {
      key: "type",
      header: "Type",
      render: (i) => <Badge tone={TYPE_TONE[i.type]}>{i.type}</Badge>,
    },
    {
      key: "subject",
      header: "Subject",
      render: (i) => (
        <div>
          <div className="font-semibold text-ink">{i.subject}</div>
          <div className="text-[11.5px] text-ink-muted">{i.campusName}</div>
        </div>
      ),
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
      render: (i) => (
        <span className="text-[12.5px] text-ink-2">{formatDate(i.date)}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (i) => <Badge tone={STATUS_TONE[i.status]}>{i.status}</Badge>,
    },
    {
      key: "action",
      header: "Details",
      render: (i) => (
        <Button
          size="sm"
          variant="secondary"
          onClick={() => openIssueDrawer(i)}
        >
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
          Review parent and staff complaints, suggestions, and feedback across
          all campuses.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4 shadow-sg-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["All", "Complaint", "Suggestion", "Feedback"] as const).map(
            (t) => (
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
            )
          )}
        </div>

        <select
          aria-label="Filter Issues by Campus"
          value={campusFilter}
          onChange={(e) => setCampusFilter(e.target.value)}
          className="h-9 rounded-lg border border-line-2 bg-fill-2 px-3 text-[12.5px] font-semibold text-ink focus:border-brand focus:bg-surface focus:outline-none"
        >
          <option value="All">All Campuses</option>
          {campusStats.map((c) => (
            <option key={c.campus_id} value={c.campus_id}>
              {c.campusName}
            </option>
          ))}
        </select>
      </div>

      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <DataTable
          columns={columns}
          data={filtered}
          rowKey={(i) => i.id}
          emptyText="No complaints or feedback match the selected filters."
        />
      </section>

      {/* Issue Details Drawer */}
      <Drawer
        open={Boolean(activeIssue)}
        onClose={() => setActiveIssue(null)}
        title="Issue Details"
        subtitle={
          activeIssue
            ? `${activeIssue.campusName} · Submitted ${formatDate(activeIssue.date)}`
            : undefined
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setActiveIssue(null)}>
              Close
            </Button>
            <Button id="sg-save-issue-btn" onClick={handleSaveResponse}>
              Save Response
            </Button>
          </>
        }
      >
        {activeIssue ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={TYPE_TONE[activeIssue.type]}>
                {activeIssue.type}
              </Badge>
              <Badge tone="navy">
                Reporter: {activeIssue.reporterName} ({activeIssue.reporterRole})
              </Badge>
            </div>

            <div className="rounded-xl border border-line bg-fill-2 p-4">
              <div className="font-display text-[15px] font-bold text-ink">
                {activeIssue.subject}
              </div>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink-2">
                {activeIssue.detail}
              </p>
            </div>

            <div>
              <label
                htmlFor="sg-issue-status"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Status
              </label>
              <select
                id="sg-issue-status"
                value={draftStatus}
                onChange={(e) => setDraftStatus(e.target.value as IssueStatus)}
                className="sg-modal-input"
              >
                <option value="Open">Open</option>
                <option value="In Review">In Review</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="sg-issue-response"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Official Response
              </label>
              <textarea
                id="sg-issue-response"
                rows={4}
                value={draftResponse}
                onChange={(e) => setDraftResponse(e.target.value)}
                placeholder="Write a clear response or resolution note…"
                className="w-full rounded-[10px] border border-[#DDE3EC] bg-[#FBFCFE] p-3 text-[13.5px] text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
              />
            </div>
          </div>
        ) : null}
      </Drawer>
    </div>
  );
}
