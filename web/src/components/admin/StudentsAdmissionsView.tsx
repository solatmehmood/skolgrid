"use client";

import React, { useMemo, useRef, useState } from "react";
import { Camera, GraduationCap, Plus, Search, Trash2, Users } from "lucide-react";
import type { FeeDiscountType } from "@/lib/types/domain";
import { useAdmin, type AdminStudent } from "@/lib/services/adminStore";
import { downloadCSV, exportPrintPDF, formatMonth } from "@/lib/utils/format";
import {
  compressImageFile,
  formatBytes,
  type CompressedImageResult,
} from "@/lib/utils/imageCompression";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { DatePicker } from "@/components/ui/DatePicker";
import { Drawer } from "@/components/ui/Drawer";
import { ExportButtons } from "@/components/ui/ExportButtons";
import { StatCard } from "@/components/ui/StatCard";
import { useToast } from "@/components/ui/ToastProvider";

export function StudentsAdmissionsView() {
  const { students, classes, discountRules, addStudent, getDefaultDiscountPct } =
    useAdmin();
  const { toast } = useToast();

  const [classFilter, setClassFilter] = useState("All");
  const [monthFilter, setMonthFilter] = useState("");
  const [query, setQuery] = useState("");

  // Add Student Drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [name, setName] = useState("");
  const [photoResult, setPhotoResult] = useState<CompressedImageResult | null>(null);
  const [photoCompressing, setPhotoCompressing] = useState(false);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const [className, setClassName] = useState("Class One-A");
  const [guardianName, setGuardianName] = useState("");
  const [guardianPhone, setGuardianPhone] = useState("");
  const [concessionType, setConcessionType] = useState<FeeDiscountType>("None");
  const [concessionValue, setConcessionValue] = useState<number>(0);
  const [concessionNote, setConcessionNote] = useState("");

  const classOptions = classes.map((c) => `${c.grade}-${c.section}`);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      if (classFilter !== "All" && s.className !== classFilter) return false;
      if (monthFilter && s.admittedMonth !== monthFilter) return false;
      if (
        q &&
        !s.name.toLowerCase().includes(q) &&
        !s.id.toLowerCase().includes(q) &&
        !s.guardianName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [classFilter, monthFilter, query, students]);

  const discountedCount = filtered.filter(
    (s) => s.concessionType && s.concessionType !== "None"
  ).length;

  const handleConcessionTypeChange = (next: FeeDiscountType) => {
    setConcessionType(next);
    setConcessionValue(getDefaultDiscountPct(next));
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setPhotoCompressing(true);
    try {
      const result = await compressImageFile(file, "student-photo");
      setPhotoResult(result);
      toast(
        `Photo compressed (${formatBytes(result.originalBytes)} → ${formatBytes(result.compressedBytes)}).`,
        "ok"
      );
    } catch (err) {
      toast(
        err instanceof Error ? err.message : "Could not compress photo.",
        "error"
      );
    } finally {
      setPhotoCompressing(false);
    }
  };

  const handleAdmit = () => {
    if (!name.trim() || !guardianName.trim()) {
      toast("Student Name and Guardian Name are required.", "error");
      return;
    }
    if (
      (concessionType === "Reference" || concessionType === "Custom") &&
      !concessionNote.trim()
    ) {
      toast("Please enter a Reference or Concession Note.", "error");
      return;
    }
    const label =
      concessionType === "None"
        ? "None"
        : `${concessionType}${concessionValue ? ` ${concessionValue}%` : ""}`;
    addStudent({
      name: name.trim(),
      photoUrl: photoResult?.dataUrl,
      className,
      guardianName: guardianName.trim(),
      guardianPhone: guardianPhone.trim() || "+92 300 000 0000",
      discount: label,
      concessionType,
      concessionValue: concessionType === "None" ? 0 : concessionValue,
      concessionUnit: "pct",
      concessionNote: concessionNote.trim() || undefined,
      admittedMonth: "2026-12",
    });
    toast(`Admitted ${name.trim()} to ${className}.`, "ok");
    setName("");
    setPhotoResult(null);
    setGuardianName("");
    setGuardianPhone("");
    setConcessionType("None");
    setConcessionValue(0);
    setConcessionNote("");
    setDrawerOpen(false);
  };

  const handleCSV = () => {
    downloadCSV("skolgrid-students.csv", [
      ["ID", "Student", "Class", "Guardian", "Phone", "Concession", "Admitted"],
      ...filtered.map((s) => [
        s.id,
        s.name,
        s.className,
        s.guardianName,
        s.guardianPhone,
        s.discount,
        s.admittedMonth,
      ]),
    ]);
    toast("Students CSV exported.", "ok");
  };

  const handlePDF = () => {
    exportPrintPDF(
      "Students & Admissions Roster",
      `Campus 1 — DHA · ${filtered.length} students`,
      ["ID", "Student", "Class", "Guardian", "Concession", "Admitted"],
      filtered.map((s) => [
        s.id,
        s.name,
        s.className,
        s.guardianName,
        s.discount,
        formatMonth(s.admittedMonth),
      ])
    );
  };

  const columns: Column<AdminStudent>[] = [
    {
      key: "id",
      header: "Adm. No",
      render: (s) => <span className="font-mono text-[12px] font-semibold text-ink">{s.id}</span>,
    },
    {
      key: "name",
      header: "Student",
      render: (s) => {
        const initials = s.name
          .split(" ")
          .filter(Boolean)
          .slice(0, 2)
          .map((p) => p[0]?.toUpperCase())
          .join("");
        return (
          <div className="inline-flex items-center justify-center gap-2.5">
            {s.photoUrl ? (
              <img
                src={s.photoUrl}
                alt={s.name}
                className="h-8 w-8 shrink-0 rounded-full border border-line object-cover"
              />
            ) : (
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand/10 text-[11px] font-bold text-brand">
                {initials || "ST"}
              </span>
            )}
            <span className="font-semibold text-ink">{s.name}</span>
          </div>
        );
      },
    },
    {
      key: "cls",
      header: "Class",
      render: (s) => <Badge tone="navy">{s.className}</Badge>,
    },
    {
      key: "guardian",
      header: "Guardian",
      render: (s) => (
        <div>
          <div className="text-[13px] font-medium text-ink">{s.guardianName}</div>
          <div className="font-mono text-[11px] text-ink-muted">{s.guardianPhone}</div>
        </div>
      ),
    },
    {
      key: "concession",
      header: "Fee Concession",
      render: (s) =>
        s.concessionType && s.concessionType !== "None" ? (
          <div>
            <Badge tone="green">
              {s.concessionType}
              {s.concessionValue ? ` (${s.concessionValue}%)` : ""}
            </Badge>
            {s.concessionNote ? (
              <div className="mt-0.5 text-[11px] text-ink-muted">
                {s.concessionNote}
              </div>
            ) : null}
          </div>
        ) : (
          <span className="text-[12.5px] text-ink-muted">None</span>
        ),
    },
    {
      key: "admitted",
      header: "Admitted",
      render: (s) => (
        <span className="text-[12.5px] text-ink-2">
          {formatMonth(s.admittedMonth)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            Students &amp; Admissions
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Admit students and set recurring fee concessions (Sibling, Teacher
            Child, Merit, Reference, or Custom) once at admission.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ExportButtons onCSV={handleCSV} onPDF={handlePDF} />
          <Button id="sg-open-admit-drawer-btn" onClick={() => setDrawerOpen(true)}>
            <Plus className="h-4 w-4" />
            Admit Student
          </Button>
        </div>
      </div>

      {/* Class-Preserving KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard
          label="Matching Students"
          value={`${filtered.length}`}
          subtitle={classFilter === "All" ? "All campus classes" : classFilter}
          icon={<GraduationCap className="h-4 w-4" />}
          tone="navy"
        />
        <StatCard
          label="Students With Concessions"
          value={`${discountedCount}`}
          subtitle="Auto-inherited by monthly fee vouchers"
          icon={<Users className="h-4 w-4" />}
          tone="green"
        />
      </section>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-line bg-surface p-4 shadow-sg-xs">
        <select
          aria-label="Filter by Class"
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
          className="h-[38px] rounded-[10px] border border-[#DDE3EC] bg-[#FBFCFE] px-3 text-[13px] font-semibold text-ink focus:border-brand focus:outline-none"
        >
          <option value="All">All Classes</option>
          {classOptions.map((cls) => (
            <option key={cls} value={cls}>
              {cls}
            </option>
          ))}
        </select>

        <DatePicker
          mode="month"
          value={monthFilter}
          onChange={setMonthFilter}
          placeholder="Select Month"
          ariaLabel="Filter by admission month"
        />

        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search student, ID, or guardian…"
            className="h-[38px] w-full rounded-[10px] border border-[#DDE3EC] bg-[#FBFCFE] pl-9 pr-3 text-[13px] text-ink focus:border-brand focus:bg-surface focus:outline-none"
          />
        </div>
      </div>

      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <DataTable
          columns={columns}
          data={filtered}
          rowKey={(s) => s.id}
          emptyText="No students match the selected filters."
        />
      </section>

      {/* Admit Student Drawer with Fee Concession Rules */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Admit New Student"
        subtitle="Student details and recurring fee concession tag."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDrawerOpen(false)}>
              Cancel
            </Button>
            <Button id="sg-save-student-btn" onClick={handleAdmit}>
              Save Admission
            </Button>
          </>
        }
      >
        <div className="space-y-5">
          {/* Student Photo Upload (Auto-Compressed WebP) */}
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-line bg-fill-2 p-3.5">
            {photoResult ? (
              <img
                src={photoResult.dataUrl}
                alt="Student preview"
                className="h-14 w-14 shrink-0 rounded-full border border-line object-cover shadow-sg-xs"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-dashed border-[#CBD5E1] bg-surface text-ink-muted">
                <Camera className="h-5 w-5" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-semibold text-ink">
                Student Photo <span className="font-normal text-ink-muted">(Optional)</span>
              </div>
              <div className="mt-0.5 text-[11.5px] text-ink-muted">
                {photoResult
                  ? `Compressed WebP: ${formatBytes(photoResult.originalBytes)} → ${formatBytes(photoResult.compressedBytes)} (${photoResult.width}×${photoResult.height}px)`
                  : "Auto-compressed to 400×400 WebP (~20–35 KB) before saving."}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <input
                  ref={photoInputRef}
                  id="sg-stu-photo"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={photoCompressing}
                  onClick={() => photoInputRef.current?.click()}
                >
                  <Camera className="h-3.5 w-3.5" />
                  {photoCompressing
                    ? "Compressing…"
                    : photoResult
                    ? "Change Photo"
                    : "Upload Photo"}
                </Button>
                {photoResult ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setPhotoResult(null)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </Button>
                ) : null}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="sg-stu-name"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Student Full Name
              </label>
              <input
                id="sg-stu-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="sg-modal-input"
                placeholder="e.g. Hiba Naqvi"
              />
            </div>
            <div>
              <label
                htmlFor="sg-stu-cls"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Class &amp; Section
              </label>
              <select
                id="sg-stu-cls"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                className="sg-modal-input"
              >
                {classOptions.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="sg-stu-gname"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Guardian Name
              </label>
              <input
                id="sg-stu-gname"
                type="text"
                value={guardianName}
                onChange={(e) => setGuardianName(e.target.value)}
                className="sg-modal-input"
                placeholder="e.g. Asim Naqvi"
              />
            </div>
            <div>
              <label
                htmlFor="sg-stu-gphone"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Guardian Phone
              </label>
              <input
                id="sg-stu-gphone"
                type="tel"
                value={guardianPhone}
                onChange={(e) => setGuardianPhone(e.target.value)}
                className="sg-modal-input"
                placeholder="+92 300 000 0000"
              />
            </div>
          </div>

          {/* Fee Concession Section */}
          <div className="rounded-xl border border-line bg-fill-2 p-4">
            <div className="mb-3 text-[12px] font-bold uppercase tracking-wider text-ink-muted">
              Fee Concession (Auto-Applied Monthly)
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="sg-stu-conc-type"
                  className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
                >
                  Concession Type
                </label>
                <select
                  id="sg-stu-conc-type"
                  value={concessionType}
                  onChange={(e) =>
                    handleConcessionTypeChange(e.target.value as FeeDiscountType)
                  }
                  className="sg-modal-input"
                >
                  <option value="None">None</option>
                  <option value="Sibling">
                    Sibling ({discountRules.siblingSecondChildPct}%)
                  </option>
                  <option value="Teacher Child">
                    Teacher Child ({discountRules.teacherChildPct}%)
                  </option>
                  <option value="Merit">
                    Merit ({discountRules.meritDefaultPct}%)
                  </option>
                  <option value="Reference">
                    Reference ({discountRules.referenceDefaultPct}%)
                  </option>
                  <option value="Custom">Custom Discount</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="sg-stu-conc-val"
                  className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
                >
                  Discount (%)
                </label>
                <input
                  id="sg-stu-conc-val"
                  type="number"
                  min={0}
                  max={100}
                  disabled={concessionType === "None"}
                  value={concessionValue}
                  onChange={(e) => setConcessionValue(Number(e.target.value))}
                  className="sg-modal-input font-mono disabled:opacity-55"
                />
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="sg-stu-conc-note"
                  className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
                >
                  Reference / Teacher Name Note
                </label>
                <input
                  id="sg-stu-conc-note"
                  type="text"
                  value={concessionNote}
                  onChange={(e) => setConcessionNote(e.target.value)}
                  className="sg-modal-input"
                  placeholder="e.g. Ms. Sarah Ahmed (Teacher) / Principal Reference"
                />
              </div>
            </div>
          </div>
        </div>
      </Drawer>
    </div>
  );
}
