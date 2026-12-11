import React from "react";

export interface PageHeaderProps {
  /** Breadcrumb trail, e.g. ["Beaconwood Academy", "DHA Campus", "School Admin"]. */
  crumbs: string[];
  title: string;
  subtitle?: string;
  /** Secondary meta line, e.g. "Friday, 04 Dec 2026 · Week 18 of 48 · Mid-Term". */
  meta?: React.ReactNode;
  actions?: React.ReactNode;
}

/**
 * Shared page header from design-preview (.crumbs + .page-head).
 * Every portal uses this so header layout/typography lives in one place.
 */
export function PageHeader({
  crumbs,
  title,
  subtitle,
  meta,
  actions,
}: PageHeaderProps) {
  return (
    <div className="mb-[22px] flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <div className="mb-[10px] inline-flex items-center gap-[6px] rounded-full border border-[var(--card-border)] bg-[var(--surface)] px-[10px] py-[3px] text-[12px] font-medium text-[var(--muted)]">
          {crumbs.map((crumb, index) => (
            <React.Fragment key={`${crumb}-${index}`}>
              {index > 0 ? <span className="text-[var(--border-2)]">/</span> : null}
              <span className="truncate">{crumb}</span>
            </React.Fragment>
          ))}
        </div>
        <h1 className="font-display text-[26px] font-bold leading-[1.2] tracking-[-0.02em] text-ink">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-[6px] max-w-[760px] text-[14px] leading-[21px] text-[var(--text-2)]">{subtitle}</p>
        ) : null}
        {meta ? (
          <div className="mt-[6px] flex items-center gap-[6px] text-[12.5px] text-ink-muted">
            {meta}
          </div>
        ) : null}
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </div>
  );
}
