"use client";

import React from "react";
import { ExternalLink, Video } from "lucide-react";
import { useParent } from "@/lib/services/parentStore";
import { formatDate } from "@/lib/utils/format";
import { ChildSwitcher } from "@/components/parent/ChildSwitcher";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export function ParentOnlineView() {
  const { activeChild, onlineList } = useParent();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            Online Classes
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Live class links for <strong>{activeChild.name}</strong> (
            {activeChild.className}).
          </p>
        </div>
        <ChildSwitcher />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {onlineList.map((session) => (
          <article
            key={session.id}
            className="flex flex-col rounded-2xl border border-line bg-surface p-5 shadow-sg-xs"
          >
            <div className="mb-2.5 flex items-center justify-between">
              <Badge tone={session.status === "Upcoming" ? "blue" : "green"}>
                {session.status}
              </Badge>
              <span className="text-[12px] font-semibold text-ink-muted">
                {formatDate(session.date)} · {session.time}
              </span>
            </div>
            <h2 className="flex items-center gap-2 font-display text-[16px] font-bold text-ink">
              <Video className="h-4 w-4 text-brand" />
              {session.subject}
            </h2>
            <p className="mt-1 flex-1 text-[13px] text-ink-2">
              Teacher: {session.teacher}
            </p>
            <div className="mt-4 border-t border-line pt-4">
              <a href={session.joinUrl} target="_blank" rel="noreferrer">
                <Button className="w-full">
                  <span>Join Online Class</span>
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
