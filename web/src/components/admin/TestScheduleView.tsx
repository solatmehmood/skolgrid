"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { useAdmin, type CampusTest } from "@/lib/services/adminStore";
import { formatDate } from "@/lib/utils/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Drawer } from "@/components/ui/Drawer";
import { useToast } from "@/components/ui/ToastProvider";

export function TestScheduleView() {
  const { tests, classes, addTest } = useAdmin();
  const { toast } = useToast();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [date, setDate] = useState("2026-12-15");
  const [className, setClassName] = useState("Class One-A");
  const [subject, setSubject] = useState("Mathematics");
  const [title, setTitle] = useState("");
  const [totalMarks, setTotalMarks] = useState(25);

  const classOptions = classes.map((c) => `${c.grade}-${c.section}`);

  const handleAdd = () => {
    if (!title.trim()) {
      toast("Test Title is required.", "error");
      return;
    }
    addTest({
      date,
      className,
      subject: subject.trim() || "General",
      title: title.trim(),
      totalMarks,
    });
    setTitle("");
    setDrawerOpen(false);
    toast("Test scheduled.", "ok");
  };

  const columns: Column<CampusTest>[] = [
    {
      key: "date",
      header: "Date",
      render: (t) => <span className="font-semibold text-ink">{formatDate(t.date)}</span>,
    },
    {
      key: "cls",
      header: "Class",
      render: (t) => <Badge tone="navy">{t.className}</Badge>,
    },
    {
      key: "subj",
      header: "Subject",
      render: (t) => <Badge tone="blue">{t.subject}</Badge>,
    },
    {
      key: "title",
      header: "Assessment Title",
      render: (t) => <span className="font-semibold text-ink">{t.title}</span>,
    },
    {
      key: "marks",
      header: "Total Marks",
      render: (t) => <span className="font-mono font-semibold text-ink">{t.totalMarks}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (t) => (
        <Badge tone={t.status === "Completed" ? "green" : "amber"}>
          {t.status}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            Test Schedule
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Upcoming and completed class assessments across Campus 1 — DHA.
          </p>
        </div>
        <Button id="sg-schedule-test-btn" onClick={() => setDrawerOpen(true)}>
          <Plus className="h-4 w-4" />
          Schedule Test
        </Button>
      </div>

      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <DataTable columns={columns} data={tests} rowKey={(t) => t.id} />
      </section>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Schedule Class Test"
        subtitle="Add a new assessment to the campus test calendar."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDrawerOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAdd}>Save Test</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="sg-tst-date"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Test Date
            </label>
            <input
              id="sg-tst-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="sg-modal-input"
            />
          </div>
          <div>
            <label
              htmlFor="sg-tst-cls"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Class
            </label>
            <select
              id="sg-tst-cls"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              className="sg-modal-input"
            >
              {classOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="sg-tst-subj"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Subject
            </label>
            <input
              id="sg-tst-subj"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="sg-modal-input"
            />
          </div>
          <div>
            <label
              htmlFor="sg-tst-marks"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Total Marks
            </label>
            <input
              id="sg-tst-marks"
              type="number"
              min={5}
              value={totalMarks}
              onChange={(e) => setTotalMarks(Number(e.target.value))}
              className="sg-modal-input font-mono"
            />
          </div>
          <div className="sm:col-span-2">
            <label
              htmlFor="sg-tst-title"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Assessment Title
            </label>
            <input
              id="sg-tst-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="sg-modal-input"
              placeholder="e.g. Unit 4 Grammar Quiz"
            />
          </div>
        </div>
      </Drawer>
    </div>
  );
}
