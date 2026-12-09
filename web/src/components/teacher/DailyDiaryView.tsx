"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { useTeacher } from "@/lib/services/teacherStore";
import { formatDate } from "@/lib/utils/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { useToast } from "@/components/ui/ToastProvider";

export function DailyDiaryView() {
  const { diary, addDiaryEntry } = useTeacher();
  const { toast } = useToast();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [date, setDate] = useState("2026-12-08");
  const [className, setClassName] = useState("Class One-A");
  const [subject, setSubject] = useState("English");
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");

  const handlePost = () => {
    if (!title.trim() || !instructions.trim()) {
      toast("Homework Title and Instructions are required.", "error");
      return;
    }
    addDiaryEntry({
      date,
      className,
      subject: subject.trim() || "General",
      title: title.trim(),
      instructions: instructions.trim(),
    });
    setTitle("");
    setInstructions("");
    setDrawerOpen(false);
    toast("Homework posted to Daily Diary.", "ok");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            Daily Diary
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Publish daily subject-wise homework that parents can view
            immediately.
          </p>
        </div>
        <Button id="sg-post-diary-btn" onClick={() => setDrawerOpen(true)}>
          <Plus className="h-4 w-4" />
          Post Homework
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {diary.map((entry) => (
          <article
            key={entry.id}
            className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs"
          >
            <div className="mb-2 flex flex-wrap items-center gap-1.5">
              <Badge tone="navy">{entry.className}</Badge>
              <Badge tone="blue">{entry.subject}</Badge>
              <span className="ml-auto text-[12px] font-medium text-ink-muted">
                {formatDate(entry.date)}
              </span>
            </div>
            <h2 className="font-display text-[15.5px] font-bold text-ink">
              {entry.title}
            </h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-ink-2">
              {entry.instructions}
            </p>
          </article>
        ))}
      </div>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Post Daily Homework"
        subtitle="Visible to all parents of the selected class."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDrawerOpen(false)}>
              Cancel
            </Button>
            <Button id="sg-save-diary-btn" onClick={handlePost}>
              Publish Homework
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="sg-dry-date"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Date
              </label>
              <input
                id="sg-dry-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="sg-modal-input"
              />
            </div>
            <div>
              <label
                htmlFor="sg-dry-cls"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Class
              </label>
              <select
                id="sg-dry-cls"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                className="sg-modal-input"
              >
                <option value="Class One-A">Class One-A</option>
                <option value="Nursery-A">Nursery-A</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="sg-dry-subj"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Subject
              </label>
              <input
                id="sg-dry-subj"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="sg-modal-input"
              />
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="sg-dry-title"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Homework Title
              </label>
              <input
                id="sg-dry-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="sg-modal-input"
                placeholder="e.g. Science Workbook Chapter 4"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="sg-dry-desc"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Instructions
            </label>
            <textarea
              id="sg-dry-desc"
              rows={4}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Write clear homework steps for students and parents…"
              className="w-full rounded-[10px] border border-[#DDE3EC] bg-[#FBFCFE] p-3 text-[13.5px] text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
            />
          </div>
        </div>
      </Drawer>
    </div>
  );
}
