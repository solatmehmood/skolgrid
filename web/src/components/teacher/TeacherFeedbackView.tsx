"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import {
  useTeacher,
  type TeacherFeedbackItem,
} from "@/lib/services/teacherStore";
import { formatDate } from "@/lib/utils/format";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { useToast } from "@/components/ui/ToastProvider";

const STATUS_TONE: Record<TeacherFeedbackItem["status"], BadgeTone> = {
  Open: "amber",
  "In Review": "blue",
  Resolved: "green",
};

export function TeacherFeedbackView() {
  const { feedback, addFeedback } = useTeacher();
  const { toast } = useToast();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [type, setType] = useState<TeacherFeedbackItem["type"]>("Suggestion");
  const [subject, setSubject] = useState("");
  const [detail, setDetail] = useState("");

  const handleSubmit = () => {
    if (!subject.trim() || !detail.trim()) {
      toast("Subject and Details are required.", "error");
      return;
    }
    addFeedback({
      date: "2026-12-08",
      type,
      subject: subject.trim(),
      detail: detail.trim(),
    });
    setSubject("");
    setDetail("");
    setDrawerOpen(false);
    toast("Feedback submitted to School Admin.", "ok");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            Feedback To School
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Share classroom suggestions, resource requests, or feedback directly
            with campus administration.
          </p>
        </div>
        <Button id="sg-t-submit-fb-btn" onClick={() => setDrawerOpen(true)}>
          <Plus className="h-4 w-4" />
          Submit Feedback
        </Button>
      </div>

      <div className="space-y-4">
        {feedback.map((item) => (
          <article
            key={item.id}
            className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs"
          >
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Badge tone="blue">{item.type}</Badge>
              <Badge tone={STATUS_TONE[item.status]}>{item.status}</Badge>
              <span className="ml-auto text-[12px] text-ink-muted">
                {formatDate(item.date)}
              </span>
            </div>
            <h2 className="font-display text-[15.5px] font-bold text-ink">
              {item.subject}
            </h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-ink-2">
              {item.detail}
            </p>
            {item.response ? (
              <div className="mt-3 rounded-xl border border-line bg-fill-2 p-3 text-[12.5px] text-ink-2">
                <strong className="text-ink">School Response:</strong>{" "}
                {item.response}
              </div>
            ) : null}
          </article>
        ))}
      </div>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Submit Feedback To School"
        subtitle="Sent directly to your campus School Admin."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDrawerOpen(false)}>
              Cancel
            </Button>
            <Button id="sg-t-save-fb-btn" onClick={handleSubmit}>
              Submit Feedback
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label
              htmlFor="sg-tfb-type"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Category
            </label>
            <select
              id="sg-tfb-type"
              value={type}
              onChange={(e) =>
                setType(e.target.value as TeacherFeedbackItem["type"])
              }
              className="sg-modal-input"
            >
              <option value="Suggestion">Suggestion</option>
              <option value="Feedback">Feedback</option>
              <option value="Complaint">Complaint</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="sg-tfb-subj"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Subject
            </label>
            <input
              id="sg-tfb-subj"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="sg-modal-input"
              placeholder="e.g. Whiteboard markers needed"
            />
          </div>
          <div>
            <label
              htmlFor="sg-tfb-detail"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Details
            </label>
            <textarea
              id="sg-tfb-detail"
              rows={4}
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder="Describe your request or feedback…"
              className="w-full rounded-[10px] border border-[#DDE3EC] bg-[#FBFCFE] p-3 text-[13.5px] text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
            />
          </div>
        </div>
      </Drawer>
    </div>
  );
}
