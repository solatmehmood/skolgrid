import React from "react";

export interface BreadcrumbsProps {
  items: string[];
  className?: string;
}

/** Shared breadcrumb pill from design-preview (.crumbs). */
export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  return (
    <div
      className={`mb-[10px] inline-flex items-center gap-[6px] rounded-full border border-[var(--card-border)] bg-[var(--surface)] px-[10px] py-[3px] text-[12px] font-medium text-[var(--muted)] ${className ?? ""}`}
    >
      {items.map((item, index) => (
        <React.Fragment key={`${item}-${index}`}>
          {index > 0 ? <span className="text-[var(--border-2)]">/</span> : null}
          <span>{item}</span>
        </React.Fragment>
      ))}
    </div>
  );
}
