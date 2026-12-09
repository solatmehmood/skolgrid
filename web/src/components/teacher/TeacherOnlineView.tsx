"use client";

import React, { useState } from "react";
import { ExternalLink, Plus } from "lucide-react";
import {
  useTeacher,
  type TeacherOnlineClass,
} from "@/lib/services/teacherStore";
import { formatDate } from "@/lib/utils/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Drawer } from "@/components/ui/Drawer";
import { useToast } from "@/components/ui/ToastProvider";

export function TeacherOnlineView() {
  const { onlineClasses, addOnlineClass } = useTeacher();
  const { toast } = useToast();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [date, setDate] = useState("2026-12-10");
  const [time, setTime] = useState("10:30 AM");
  const [className, setClassName] = useState("Class One-A");
  const [subject, setSubject] = useState("English");
  const [platform, setPlatform] = useState<TeacherOnlineClass["platform"]>("Zoom");
  const [meetingUrl, setMeetingUrl] = useState("https://zoom.us/j/9988776655");

  const handleSchedule = () => {
    if (!subject.trim() || !meetingUrl.trim()) {
      toast("Subject and Meeting Link are required.", "error");
      return;
    }
    addOnlineClass({
      date,
      time,
      className,
      subject: subject.trim(),
      platform,
      meetingUrl: meetingUrl.trim(),
    });
    setDrawerOpen(false);
    toast("Online class scheduled.", "ok");
  };

  const columns: Column<TeacherOnlineClass>[] = [
    {
      key: "dt",
      header: "Date & Time",
      render: (o) => (
        <div>
          <div className="font-semibold text-ink">{formatDate(o.date)}</div>
          <div className="text-[11.5px] text-ink-muted">{o.time}</div>
        </div>
      ),
    },
    {
      key: "cls",
      header: "Class",
      render: (o) => <Badge tone="navy">{o.className}</Badge>,
    },
    {
      key: "subj",
      header: "Subject",
      render: (o) => <span className="font-semibold text-ink">{o.subject}</span>,
    },
    {
      key: "plat",
      header: "Platform",
      render: (o) => <Badge tone="blue">{o.platform}</Badge>,
    },
    {
      key: "st",
      header: "Status",
      render: (o) => (
        <Badge tone={o.status === "Completed" ? "green" : "amber"}>
          {o.status}
        </Badge>
      ),
    },
    {
      key: "link",
      header: "Join",
      render: (o) => (
        <a
          href={o.meetingUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-brand hover:underline"
        >
          <span>Link</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            Online Classes
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Schedule live Zoom or Google Meet sessions for your assigned
            classes.
          </p>
        </div>
        <Button id="sg-t-add-online-btn" onClick={() => setDrawerOpen(true)}>
          <Plus className="h-4 w-4" />
          Schedule Online Class
        </Button>
      </div>

      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <DataTable columns={columns} data={onlineClasses} rowKey={(o) => o.id} />
      </section>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Schedule Online Class"
        subtitle="Meeting link will appear automatically in the Parent Portal."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDrawerOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSchedule}>Publish Class</Button>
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
              Time
            </label>
            <input
              type="text"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="sg-modal-input"
              placeholder="10:30 AM"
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
              Platform
            </label>
            <select
              value={platform}
              onChange={(e) =>
                setPlatform(e.target.value as TeacherOnlineClass["platform"])
              }
              className="sg-modal-input"
            >
              <option value="Zoom">Zoom</option>
              <option value="Google Meet">Google Meet</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-[12.5px] font-semibold text-ink-2">
              Subject / Topic
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="sg-modal-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-[12.5px] font-semibold text-ink-2">
              Meeting URL
            </label>
            <input
              type="url"
              value={meetingUrl}
              onChange={(e) => setMeetingUrl(e.target.value)}
              className="sg-modal-input font-mono"
            />
          </div>
        </div>
      </Drawer>
    </div>
  );
}
