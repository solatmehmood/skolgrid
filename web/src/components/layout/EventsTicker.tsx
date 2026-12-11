"use client";

import React, { useState } from "react";
import { CalendarDays, Pause, Play } from "lucide-react";
import type { TickerEvent } from "@/lib/config/navigation";
import { NavIcon } from "@/components/layout/NavIcon";

/** Full-width "Upcoming" strip under the topbar (design-preview .ticker). */
export function EventsTicker({ events }: { events: TickerEvent[] }) {
  const [paused, setPaused] = useState(false);
  if (events.length === 0) return null;

  const renderItems = (copy: number) => (
    <span
      className="flex items-center whitespace-nowrap"
      aria-hidden={copy > 0 ? true : undefined}
    >
      {events.map((ev, i) => (
        <React.Fragment key={`${copy}-${i}`}>
          <span className="inline-flex items-center gap-2 px-[6px] text-[13px] text-[var(--text-2)]">
            <span className="grid h-[22px] w-[22px] place-items-center rounded-[7px] bg-[var(--ticker-ic-bg)] text-[var(--ticker-ic-text)]">
              <NavIcon name={ev.icon} className="h-[13px] w-[13px]" />
            </span>
            <span className="rounded-[6px] border border-[var(--ticker-date-border)] bg-[var(--ticker-date-bg)] px-[7px] py-px text-[11.5px] font-bold tabular-nums text-[var(--ticker-date-text)]">
              {ev.date}
            </span>
            <b className="font-semibold text-[var(--text)]">{ev.title}</b>
            <span className="text-[12.5px] text-[var(--muted)]">{ev.who}</span>
          </span>
          <span className="mx-4 text-[11px] text-[var(--ticker-sep)]" aria-hidden="true">
            ✦
          </span>
        </React.Fragment>
      ))}
    </span>
  );

  return (
    <div
      className={`sg-ticker sticky top-[var(--header)] z-30 flex h-[42px] items-center border-b border-line bg-surface ${
        paused ? "paused" : ""
      }`}
    >
      <div className="sg-ticker-label flex h-full shrink-0 items-center gap-[7px] bg-[var(--ticker-label-bg)] pl-[18px] pr-[22px] text-[12px] font-bold uppercase tracking-[0.04em] text-white">
        <CalendarDays className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        <span>Upcoming</span>
        <span className="sg-ticker-dot h-[7px] w-[7px] rounded-full bg-[var(--ticker-dot)]" />
      </div>
      <div
        className="sg-ticker-view flex h-full flex-1 items-center overflow-hidden"
        aria-label="Upcoming school events"
      >
        <div
          className="sg-ticker-track"
          style={{ ["--dur" as string]: `${events.length * 9}s` }}
        >
          {renderItems(0)}
          {renderItems(1)}
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? "Play ticker" : "Pause ticker"}
        title={paused ? "Play ticker" : "Pause ticker"}
        className="grid h-full w-[42px] shrink-0 place-items-center border-l border-line text-[var(--text-2)] transition hover:bg-fill hover:text-[var(--navy)]"
      >
        {paused ? (
          <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
        ) : (
          <Pause className="h-3.5 w-3.5" strokeWidth={1.75} />
        )}
      </button>
    </div>
  );
}
