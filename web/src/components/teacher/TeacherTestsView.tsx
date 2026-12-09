"use client";

import React, { useMemo, useState } from "react";
import { Eye, Plus, Search } from "lucide-react";
import { useTeacher, type TeacherTest } from "@/lib/services/teacherStore";
import { formatDate } from "@/lib/utils/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Drawer } from "@/components/ui/Drawer";
import { useToast } from "@/components/ui/ToastProvider";

export function TeacherTestsView() {
  const { tests, addTest } = useTeacher();
  const { toast } = useToast();

  const [query, setQuery] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedTest, setSelectedTest] = useState<TeacherTest | null>(null);

  const [date, setDate] = useState("2026-12-16");
  const [className, setClassName] = useState("Class One-A");
  const [subject, setSubject] = useState("Mathematics");
  const [title, setTitle] = useState("");
  const [totalMarks, setTotalMarks] = useState(25);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tests;
    return tests.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.className.toLowerCase().includes(q)
    );
  }, [query, tests]);

  const handleCreate = () => {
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
    setCreateOpen(false);
    toast("Class test scheduled.", "ok");
  };

  const columns: Column<TeacherTest>[] = [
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
      header: "Test Title",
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
    {
      key: "view",
      header: "Details",
      render: (t) => (
        <Button size="sm" variant="secondary" onClick={() => setSelectedTest(t)}>
          <Eye className="h-3.5 w-3.5" />
          Open
        </Button>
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
            Schedule upcoming class tests and inspect completed quiz summaries.
          </p>
        </div>
        <Button id="sg-t-create-test-btn" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          Create Test
        </Button>
      </div>

      <div className="rounded-2xl border border-line bg-surface p-4 shadow-sg-xs">
        <div className="relative max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tests or subjects…"
            className="h-9 w-full rounded-lg border border-line-2 bg-fill-2 pl-9 pr-3 text-[13px] text-ink focus:border-brand focus:bg-surface focus:outline-none"
          />
        </div>
      </div>

      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <DataTable columns={columns} data={filtered} rowKey={(t) => t.id} />
      </section>

      {/* Create Test Drawer */}
      <Drawer
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Class Test"
        subtitle="Announce a new test for your assigned class."
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate}>Schedule Test</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[12.5px] font-semibold text-ink-2">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="sg-modal-input"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] font-semibold text-ink-2">
              Class
            </label>
            <select
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              className="sg-modal-input"
            >
              <option value="Class One-A">Class One-A</option>
              <option value="Nursery-A">Nursery-A</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] font-semibold text-ink-2">
              Subject
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="sg-modal-input"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12.5px] font-semibold text-ink-2">
              Total Marks
            </label>
            <input
              type="number"
              min={5}
              value={totalMarks}
              onChange={(e) => setTotalMarks(Number(e.target.value))}
              className="sg-modal-input font-mono"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-[12.5px] font-semibold text-ink-2">
              Test Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="sg-modal-input"
              placeholder="e.g. Spellings & Vocabulary Quiz"
            />
          </div>
        </div>
      </Drawer>

      {/* Completed / Scheduled Test Details Drawer (BUG-022 Lock: NO School Admin 'Open Test Report' link) */}
      <Drawer
        open={Boolean(selectedTest)}
        onClose={() => setSelectedTest(null)}
        title={selectedTest?.title ?? "Test Details"}
        subtitle={
          selectedTest
            ? `${selectedTest.className} · ${selectedTest.subject} · ${formatDate(selectedTest.date)}`
            : undefined
        }
        footer={
          <Button variant="secondary" onClick={() => setSelectedTest(null)}>
            Close
          </Button>
        }
      >
        {selectedTest ? (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge tone="navy">{selectedTest.className}</Badge>
              <Badge tone="blue">{selectedTest.subject}</Badge>
              <Badge
                tone={selectedTest.status === "Completed" ? "green" : "amber"}
              >
                {selectedTest.status}
              </Badge>
            </div>
            <div className="rounded-xl border border-line bg-fill-2 p-4 text-[13.5px]">
              <div className="flex justify-between py-1">
                <span className="text-ink-2">Total Marks</span>
                <span className="font-mono font-bold text-ink">
                  {selectedTest.totalMarks}
                </span>
              </div>
              {selectedTest.avgScore !== undefined ? (
                <div className="flex justify-between py-1">
                  <span className="text-ink-2">Class Average</span>
                  <span className="font-mono font-bold text-emerald-700">
                    {selectedTest.avgScore} / {selectedTest.totalMarks}
                  </span>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </Drawer>
    </div>
  );
}
