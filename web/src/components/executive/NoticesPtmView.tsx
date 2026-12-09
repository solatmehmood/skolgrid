"use client";

import React, { useState } from "react";
import { Calendar, Megaphone, Plus } from "lucide-react";
import {
  useExecutive,
  type ExecutiveNotice,
} from "@/lib/services/executiveStore";
import { formatDate } from "@/lib/utils/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { useToast } from "@/components/ui/ToastProvider";

export function NoticesPtmView() {
  const { campusStats, notices, addNotice } = useExecutive();
  const { toast } = useToast();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [kind, setKind] = useState<ExecutiveNotice["kind"]>("Notice");
  const [campusScope, setCampusScope] = useState("All Campuses");
  const [audience, setAudience] =
    useState<ExecutiveNotice["audience"]>("Parents & Staff");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("2026-12-20");
  const [summary, setSummary] = useState("");

  const handlePublish = () => {
    if (!title.trim() || !summary.trim()) {
      toast("Title and Details are required.", "error");
      return;
    }
    addNotice({
      kind,
      campusScope,
      audience,
      title: title.trim(),
      date,
      summary: summary.trim(),
    });
    toast(`Published ${kind} to ${campusScope}.`, "ok");
    setTitle("");
    setSummary("");
    setDrawerOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            Notices &amp; PTM
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Broadcast official notices and schedule Parent-Teacher Meetings
            across all campuses or a single branch.
          </p>
        </div>
        <Button id="sg-publish-notice-btn" onClick={() => setDrawerOpen(true)}>
          <Plus className="h-4 w-4" />
          Publish Notice / PTM
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {notices.map((n) => (
          <article
            key={n.id}
            className="flex flex-col rounded-2xl border border-line bg-surface p-5 shadow-sg-xs"
          >
            <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
              <Badge tone={n.kind === "PTM" ? "blue" : "navy"}>{n.kind}</Badge>
              <Badge tone="gray">{n.campusScope}</Badge>
              <Badge tone="green">{n.audience}</Badge>
            </div>
            <h2 className="font-display text-[15.5px] font-bold leading-snug text-ink">
              {n.title}
            </h2>
            <p className="mt-2 flex-1 text-[13px] leading-relaxed text-ink-2">
              {n.summary}
            </p>
            <div className="mt-4 flex items-center gap-1.5 border-t border-line pt-3 text-[12px] font-semibold text-ink-muted">
              {n.kind === "PTM" ? (
                <Calendar className="h-3.5 w-3.5 text-brand" />
              ) : (
                <Megaphone className="h-3.5 w-3.5 text-navy" />
              )}
              <span>Date: {formatDate(n.date)}</span>
            </div>
          </article>
        ))}
      </div>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Publish Notice Or PTM"
        subtitle="Target all campuses or a single branch."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDrawerOpen(false)}>
              Cancel
            </Button>
            <Button id="sg-save-notice-btn" onClick={handlePublish}>
              Publish Now
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="sg-notice-kind"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Type
              </label>
              <select
                id="sg-notice-kind"
                value={kind}
                onChange={(e) =>
                  setKind(e.target.value as ExecutiveNotice["kind"])
                }
                className="sg-modal-input"
              >
                <option value="Notice">Notice</option>
                <option value="PTM">PTM</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="sg-notice-campus"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Target Campus
              </label>
              <select
                id="sg-notice-campus"
                value={campusScope}
                onChange={(e) => setCampusScope(e.target.value)}
                className="sg-modal-input"
              >
                <option value="All Campuses">All Campuses</option>
                {campusStats.map((c) => (
                  <option key={c.campus_id} value={c.campusName}>
                    {c.campusName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="sg-notice-audience"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Audience
              </label>
              <select
                id="sg-notice-audience"
                value={audience}
                onChange={(e) =>
                  setAudience(e.target.value as ExecutiveNotice["audience"])
                }
                className="sg-modal-input"
              >
                <option value="Parents & Staff">Parents &amp; Staff</option>
                <option value="Parents Only">Parents Only</option>
                <option value="All Staff">All Staff</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="sg-notice-date"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Event / Effective Date
              </label>
              <input
                id="sg-notice-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="sg-modal-input"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="sg-notice-title"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Title
            </label>
            <input
              id="sg-notice-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="sg-modal-input"
              placeholder="e.g. Winter Vacation Schedule"
            />
          </div>

          <div>
            <label
              htmlFor="sg-notice-summary"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Details
            </label>
            <textarea
              id="sg-notice-summary"
              rows={4}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Write clear instructions for parents and staff…"
              className="w-full rounded-[10px] border border-[#DDE3EC] bg-[#FBFCFE] p-3 text-[13.5px] text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
            />
          </div>
        </div>
      </Drawer>
    </div>
  );
}
