"use client";

import React, { useMemo, useState } from "react";
import { RotateCcw, Trash2 } from "lucide-react";
import type { PlanTier } from "@/lib/types/domain";
import {
  useSuperAdmin,
  type DeletedSchoolRecord,
} from "@/lib/services/superAdminStore";
import { formatDate, formatPKR } from "@/lib/utils/format";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";

const PLAN_TONE: Record<PlanTier, BadgeTone> = {
  Starter: "gray",
  Growth: "blue",
  Enterprise: "navy",
};

export function DeletedSchoolsView() {
  const { deletedSchools, restoreSchool, permanentlyDeleteSchool } =
    useSuperAdmin();
  const { toast } = useToast();

  const [planFilter, setPlanFilter] = useState<PlanTier | "All">("All");
  const [confirmDelete, setConfirmDelete] =
    useState<DeletedSchoolRecord | null>(null);

  const filtered = useMemo(() => {
    if (planFilter === "All") return deletedSchools;
    return deletedSchools.filter((d) => d.school.plan === planFilter);
  }, [deletedSchools, planFilter]);

  const columns: Column<DeletedSchoolRecord>[] = [
    {
      key: "school",
      header: "School",
      render: (rec) => (
        <div>
          <div className="font-semibold text-ink">{rec.school.name}</div>
          <div className="text-[11.5px] text-ink-muted">{rec.reason}</div>
        </div>
      ),
    },
    {
      key: "plan",
      header: "Plan",
      render: (rec) => (
        <Badge tone={PLAN_TONE[rec.school.plan]}>{rec.school.plan}</Badge>
      ),
    },
    {
      key: "value",
      header: "Monthly value (PKR)",
      render: (rec) => (
        <span className="font-semibold text-ink">
          {formatPKR(rec.school.monthlyFeePKR)}
        </span>
      ),
    },
    {
      key: "deleted",
      header: "Deleted On",
      render: (rec) => (
        <span className="text-[12.5px] text-ink-2">
          {formatDate(rec.deletedAt)}
        </span>
      ),
    },
    {
      key: "timeLeft",
      header: "Time Left To Restore",
      render: (rec) =>
        rec.daysLeftToRestore <= 7 ? (
          <Badge tone="red">
            Deleting forever soon ({rec.daysLeftToRestore}d left)
          </Badge>
        ) : (
          <Badge tone="amber">{rec.daysLeftToRestore} days left</Badge>
        ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (rec) => (
        <div className="inline-flex items-center justify-center gap-1.5">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              restoreSchool(rec.school.id);
              toast(
                `${rec.school.name} restored to active Schools & Billing.`,
                "ok"
              );
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restore
          </Button>
          <button
            type="button"
            aria-label={`Delete ${rec.school.name} forever`}
            onClick={() => setConfirmDelete(rec)}
            className="grid h-8 w-8 place-items-center rounded-lg border border-line text-ink-muted transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            Deleted Schools
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Archived schools stay restorable for 30 days before permanent
            removal.
          </p>
        </div>

        <select
          aria-label="Filter Deleted Schools by Plan"
          value={planFilter}
          onChange={(e) => setPlanFilter(e.target.value as PlanTier | "All")}
          className="h-10 rounded-xl border border-line-2 bg-surface px-3.5 text-[13px] font-semibold text-ink shadow-sg-xs focus:border-brand focus:outline-none"
        >
          <option value="All">All Plans</option>
          <option value="Starter">Starter</option>
          <option value="Growth">Growth</option>
          <option value="Enterprise">Enterprise</option>
        </select>
      </div>

      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <DataTable
          columns={columns}
          data={filtered}
          rowKey={(r) => r.school.id}
          emptyText="No deleted schools in the archive."
        />
      </section>

      <Modal
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        title="Delete School Forever?"
        subtitle={
          confirmDelete
            ? `${confirmDelete.school.name} will be permanently removed and cannot be restored.`
            : undefined
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmDelete(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (!confirmDelete) return;
                permanentlyDeleteSchool(confirmDelete.school.id);
                toast(
                  `${confirmDelete.school.name} permanently deleted.`,
                  "warn"
                );
                setConfirmDelete(null);
              }}
            >
              Delete Forever
            </Button>
          </>
        }
      >
        <p className="text-[13.5px] text-ink-2">
          All campuses, student records, and fee history for this archived
          tenant will be purged immediately.
        </p>
      </Modal>
    </div>
  );
}
