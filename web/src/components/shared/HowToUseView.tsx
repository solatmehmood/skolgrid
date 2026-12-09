"use client";

import React, { useMemo, useState } from "react";
import {
  Clock,
  Film,
  Play,
  Plus,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import type { Role } from "@/lib/types/domain";
import { ROLE_LABELS } from "@/lib/services/authService";
import { useAuth } from "@/components/auth/AuthProvider";
import { useShell, type VideoGuide } from "@/lib/services/shellStore";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";

const ROLE_TABS: Array<{ key: Role | "all"; label: string }> = [
  { key: "all", label: "All Roles" },
  { key: "superadmin", label: "Super Admin" },
  { key: "group", label: "Executive Principal" },
  { key: "admin", label: "School Admin" },
  { key: "accountant", label: "Accountant" },
  { key: "teacher", label: "Teacher" },
  { key: "parent", label: "Parent / Student" },
];

export function HowToUseView() {
  const { session } = useAuth();
  const { guides, addGuide, deleteGuide } = useShell();
  const { toast } = useToast();

  const [query, setQuery] = useState("");
  const [roleTab, setRoleTab] = useState<Role | "all">("all");
  const [activeGuide, setActiveGuide] = useState<VideoGuide | null>(null);

  // Super Admin Add Video Guide Modal state
  const [addOpen, setAddOpen] = useState(false);
  const [targetRole, setTargetRole] = useState<Role>("admin");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Walkthrough");
  const [duration, setDuration] = useState("03:00");
  const [summary, setSummary] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState<string>("");
  const [uploadedBlobUrl, setUploadedBlobUrl] = useState<string | undefined>(
    undefined
  );

  const isSuperAdmin = session?.user.role === "superadmin";

  const visibleGuides = useMemo(() => {
    if (!session) return [];
    const base = isSuperAdmin
      ? roleTab === "all"
        ? guides
        : guides.filter((g) => g.role === roleTab)
      : guides.filter((g) => g.role === session.user.role);

    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.summary.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q)
    );
  }, [guides, isSuperAdmin, query, roleTab, session]);

  if (!session) return null;

  const handleVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const valid =
      file.type.startsWith("video/") ||
      /\.(mp4|webm|mov)$/i.test(file.name);
    if (!valid) {
      toast("Please upload an MP4, WebM, or MOV video file.", "error");
      return;
    }
    const url = URL.createObjectURL(file);
    setUploadedFileName(file.name);
    setUploadedBlobUrl(url);
  };

  const handlePublishGuide = () => {
    if (!title.trim()) {
      toast("Video Title is required.", "error");
      return;
    }
    if (!summary.trim()) {
      toast("Short Summary is required.", "error");
      return;
    }
    addGuide({
      role: targetRole,
      title: title.trim(),
      category: category.trim() || "Walkthrough",
      duration: duration.trim() || "03:00",
      summary: summary.trim(),
      videoUrl: uploadedBlobUrl,
      fileName: uploadedFileName || undefined,
    });
    setTitle("");
    setSummary("");
    setUploadedFileName("");
    setUploadedBlobUrl(undefined);
    setAddOpen(false);
    toast(
      `Published video guide for ${ROLE_LABELS[targetRole]}.`,
      "ok"
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            How To Use
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            {isSuperAdmin
              ? "Publish and organize role-specific video walkthroughs across all SkolGrid portals."
              : `Step-by-step video walkthroughs tailored for ${ROLE_LABELS[session.user.role]}.`}
          </p>
        </div>

        {/* Strictly Super Admin Only (BUG-015 Lock) */}
        {isSuperAdmin ? (
          <Button id="sg-add-guide-btn" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Video Guide
          </Button>
        ) : null}
      </div>

      {/* Filters & Role Tabs */}
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 shadow-sg-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search guides…"
            className="h-9 w-full rounded-lg border border-line-2 bg-fill-2 pl-9 pr-3 text-[13px] text-ink focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15"
          />
        </div>

        {isSuperAdmin ? (
          <div className="flex flex-wrap items-center gap-1.5">
            {ROLE_TABS.map((tab) => {
              const active = roleTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setRoleTab(tab.key)}
                  className={`rounded-lg px-2.5 py-1.5 text-[12px] font-semibold transition ${
                    active
                      ? "bg-navy text-white shadow-sg-xs"
                      : "bg-fill-2 text-ink-2 hover:bg-fill hover:text-ink"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        ) : (
          <Badge tone="navy">{ROLE_LABELS[session.user.role]} Guides</Badge>
        )}
      </div>

      {/* Video Cards Grid (Clean: Zero watched badges or progress bars) */}
      {visibleGuides.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface px-6 py-12 text-center shadow-sg-xs">
          <Film className="mx-auto h-9 w-9 text-ink-muted" />
          <h3 className="mt-3 font-display text-[15px] font-bold text-ink">
            No Video Guides Found
          </h3>
          <p className="mt-1 text-[13px] text-ink-2">
            Try clearing your search filter
            {isSuperAdmin ? " or publish a new video guide above." : "."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visibleGuides.map((guide) => (
            <article
              key={guide.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sg-xs transition hover:border-brand/50 hover:shadow-sg-md"
            >
              {/* Thumbnail */}
              <button
                type="button"
                onClick={() => setActiveGuide(guide)}
                className="group relative flex h-40 w-full flex-col items-center justify-center bg-gradient-to-br from-navy to-navy-3 p-4 text-white"
              >
                <span className="grid h-12 w-12 place-items-center rounded-full bg-white/15 backdrop-blur-sm transition group-hover:scale-105 group-hover:bg-white/25">
                  <Play className="ml-0.5 h-5 w-5 fill-white text-white" />
                </span>
                <span className="mt-2.5 text-[12px] font-semibold text-white/90">
                  Play Walkthrough
                </span>
                <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-md bg-slate-950/65 px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                  <Clock className="h-3 w-3" />
                  {guide.duration}
                </span>
              </button>

              {/* Card Body */}
              <div className="flex flex-1 flex-col p-4">
                <div className="mb-2 flex flex-wrap items-center gap-1.5">
                  <Badge tone="blue">{guide.category}</Badge>
                  {isSuperAdmin ? (
                    <Badge tone="navy">{ROLE_LABELS[guide.role]}</Badge>
                  ) : null}
                </div>
                <h3 className="font-display text-[15px] font-bold leading-snug text-ink">
                  {guide.title}
                </h3>
                <p className="mt-1.5 flex-1 text-[12.5px] leading-relaxed text-ink-2">
                  {guide.summary}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                  <span className="text-[11.5px] text-ink-muted">
                    Updated {guide.updatedAt}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setActiveGuide(guide)}
                    >
                      <Play className="h-3.5 w-3.5" />
                      Watch
                    </Button>
                    {isSuperAdmin ? (
                      <button
                        type="button"
                        aria-label={`Delete ${guide.title}`}
                        onClick={() => {
                          deleteGuide(guide.id);
                          toast("Video guide removed.", "info");
                        }}
                        className="grid h-8 w-8 place-items-center rounded-lg border border-line text-ink-muted transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Video Player Modal */}
      <Modal
        open={Boolean(activeGuide)}
        onClose={() => setActiveGuide(null)}
        title={activeGuide?.title ?? "Walkthrough"}
        subtitle={
          activeGuide
            ? `${ROLE_LABELS[activeGuide.role]} · ${activeGuide.category} · ${activeGuide.duration}`
            : undefined
        }
        footer={
          <Button variant="secondary" onClick={() => setActiveGuide(null)}>
            Close
          </Button>
        }
      >
        {activeGuide ? (
          <div className="space-y-4">
            {activeGuide.videoUrl ? (
              <video
                src={activeGuide.videoUrl}
                controls
                className="aspect-video w-full rounded-xl bg-slate-950"
              />
            ) : (
              <div className="flex aspect-video w-full flex-col items-center justify-center rounded-xl bg-gradient-to-br from-navy to-navy-3 p-6 text-center text-white">
                <div className="grid h-14 w-14 place-items-center rounded-full bg-white/15">
                  <Play className="ml-0.5 h-6 w-6 fill-white text-white" />
                </div>
                <div className="mt-3 font-display text-[16px] font-bold">
                  {activeGuide.title}
                </div>
                <p className="mt-1 max-w-md text-[12.5px] text-white/80">
                  Interactive walkthrough preview ({activeGuide.duration}).
                  Uploaded MP4/WebM/MOV files play directly in this player.
                </p>
              </div>
            )}
            <p className="text-[13.5px] leading-relaxed text-ink-2">
              {activeGuide.summary}
            </p>
          </div>
        ) : null}
      </Modal>

      {/* Super Admin Add Video Guide Modal */}
      {isSuperAdmin ? (
        <Modal
          open={addOpen}
          onClose={() => setAddOpen(false)}
          title="Add Video Guide"
          subtitle="Publish a walkthrough video for a specific SkolGrid role."
          footer={
            <>
              <Button variant="secondary" onClick={() => setAddOpen(false)}>
                Cancel
              </Button>
              <Button id="sg-publish-guide-btn" onClick={handlePublishGuide}>
                Publish Guide
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="sg-guide-role"
                  className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
                >
                  Target Role
                </label>
                <select
                  id="sg-guide-role"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value as Role)}
                  className="sg-modal-input"
                >
                  <option value="superadmin">Super Admin</option>
                  <option value="group">Executive Principal</option>
                  <option value="admin">School Admin</option>
                  <option value="accountant">Accountant</option>
                  <option value="teacher">Teacher</option>
                  <option value="parent">Parent / Student</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="sg-guide-category"
                  className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
                >
                  Category
                </label>
                <input
                  id="sg-guide-category"
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="sg-modal-input"
                  placeholder="e.g. Admissions, Billing"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="sg-guide-title"
                  className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
                >
                  Video Title
                </label>
                <input
                  id="sg-guide-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="sg-modal-input"
                  placeholder="e.g. Marking Class Attendance"
                />
              </div>
              <div>
                <label
                  htmlFor="sg-guide-duration"
                  className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
                >
                  Duration
                </label>
                <input
                  id="sg-guide-duration"
                  type="text"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="sg-modal-input"
                  placeholder="03:30"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="sg-guide-summary"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Summary
              </label>
              <textarea
                id="sg-guide-summary"
                rows={3}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Briefly describe what this walkthrough covers…"
                className="w-full rounded-[10px] border border-[#DDE3EC] bg-[#FBFCFE] p-3 text-[13.5px] text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
              />
            </div>

            <div>
              <span className="mb-1.5 block text-[12.5px] font-semibold text-ink-2">
                Upload Video From Computer (MP4 / WebM / MOV)
              </span>
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-line-2 bg-fill-2 px-4 py-3 text-[13px] text-ink-2 transition hover:border-brand hover:text-brand">
                <span className="flex items-center gap-2 truncate">
                  <Upload className="h-4 w-4 shrink-0" />
                  <span className="truncate">
                    {uploadedFileName || "Choose video file from computer…"}
                  </span>
                </span>
                <span className="shrink-0 rounded-md bg-surface px-2.5 py-1 text-[11.5px] font-semibold text-ink shadow-sg-xs">
                  Browse
                </span>
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
                  onChange={handleVideoFileChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
