import React from "react";
import { cn } from "@/lib/utils/format";

export interface Column<T> {
  key: string;
  header: string;
  className?: string;
  render: (row: T) => React.ReactNode;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  emptyText?: string;
  className?: string;
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  onRowClick,
  emptyText = "No records match this filter.",
  className,
}: DataTableProps<T>) {
  return (
    <div className={cn("w-full overflow-x-auto", className)}>
      <table className="sg-table w-full border-collapse text-[13.5px]">
        <thead>
          <tr className="border-b border-line">
            {columns.map((col) => (
              <th
                key={col.key}
                className={cn(
                  "bg-[var(--fill-2)] px-[16px] py-[10px] text-[11.5px] font-semibold uppercase tracking-[0.05em] text-[var(--muted)] whitespace-nowrap",
                  col.className
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? (
            data.map((row) => (
              <tr
                key={rowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn(
                  "border-b border-[var(--row-line)] last:border-b-0 transition-colors duration-150",
                  onRowClick
                    ? "cursor-pointer hover:bg-brand-soft"
                    : "hover:bg-fill-2/60"
                )}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn("px-[16px] py-[11px] text-ink", col.className)}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-9 text-center text-[13px] text-ink-muted"
              >
                {emptyText}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
