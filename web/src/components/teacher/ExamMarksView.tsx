"use client";

import React, { useState } from "react";
import type { Student } from "@/lib/types/domain";
import { useTeacher } from "@/lib/services/teacherStore";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { useToast } from "@/components/ui/ToastProvider";

function gradeFromScore(score: number): { label: string; tone: BadgeTone } {
  if (score >= 90) return { label: "A+", tone: "green" };
  if (score >= 80) return { label: "A", tone: "green" };
  if (score >= 70) return { label: "B", tone: "blue" };
  if (score >= 60) return { label: "C", tone: "amber" };
  return { label: "D", tone: "red" };
}

export function ExamMarksView() {
  const { students, examMarks, setExamMark } = useTeacher();
  const { toast } = useToast();
  const [subject, setSubject] = useState("English");

  const columns: Column<Student>[] = [
    {
      key: "roll",
      header: "Roll",
      render: (s) => <span className="font-mono font-semibold text-ink">#{s.roll}</span>,
    },
    {
      key: "name",
      header: "Student",
      render: (s) => <span className="font-semibold text-ink">{s.name}</span>,
    },
    {
      key: "cls",
      header: "Class",
      render: (s) => <Badge tone="navy">{s.className}</Badge>,
    },
    {
      key: "score",
      header: "Marks (Out of 100)",
      render: (s) => {
        const val = examMarks[s.id] ?? 0;
        return (
          <input
            type="number"
            min={0}
            max={100}
            aria-label={`Marks for ${s.name}`}
            value={val}
            onChange={(e) => setExamMark(s.id, Number(e.target.value))}
            className="h-9 w-24 rounded-lg border border-line-2 bg-fill-2 px-2.5 text-center font-mono text-[13px] font-bold text-ink focus:border-brand focus:bg-surface focus:outline-none"
          />
        );
      },
    },
    {
      key: "grade",
      header: "Grade",
      render: (s) => {
        const g = gradeFromScore(examMarks[s.id] ?? 0);
        return <Badge tone={g.tone}>{g.label}</Badge>;
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            Exam Marks
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Enter Term 2 exam scores — grades calculate automatically for
            student report cards.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Select Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="h-9 rounded-lg border border-line-2 bg-surface px-3 text-[13px] font-semibold text-ink"
          >
            <option value="English">English · Term 2</option>
            <option value="Mathematics">Mathematics · Term 2</option>
            <option value="Science">Science · Term 2</option>
            <option value="Urdu">Urdu · Term 2</option>
          </select>
          <Button
            id="sg-save-marks-btn"
            onClick={() => toast(`Saved Term 2 ${subject} marks.`, "ok")}
          >
            Save Marks
          </Button>
        </div>
      </div>

      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <DataTable columns={columns} data={students} rowKey={(s) => s.id} />
      </section>
    </div>
  );
}
