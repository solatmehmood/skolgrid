"use client";

import React, { useState } from "react";
import { Check, Pencil } from "lucide-react";
import type { PlanTier } from "@/lib/types/domain";
import { useSuperAdmin, type PlanConfig } from "@/lib/services/superAdminStore";
import { formatPKR } from "@/lib/utils/format";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";

const PLAN_TONE: Record<PlanTier, BadgeTone> = {
  Starter: "gray",
  Growth: "blue",
  Enterprise: "navy",
};

export function PlansPricingView() {
  const { plans, schools, updatePlanConfig } = useSuperAdmin();
  const { toast } = useToast();
  const [editing, setEditing] = useState<PlanConfig | null>(null);
  const [fee, setFee] = useState(0);
  const [studentCap, setStudentCap] = useState("");
  const [campusCap, setCampusCap] = useState("");

  const openEdit = (p: PlanConfig) => {
    setEditing(p);
    setFee(p.monthlyFeePKR);
    setStudentCap(p.studentLimit === null ? "" : String(p.studentLimit));
    setCampusCap(p.campusLimit === null ? "" : String(p.campusLimit));
  };

  const handleSave = () => {
    if (!editing) return;
    if (fee < 0) {
      toast("Monthly fee must be zero or positive.", "error");
      return;
    }
    updatePlanConfig(editing.tier, {
      monthlyFeePKR: fee,
      studentLimit: studentCap.trim() ? Number(studentCap) : null,
      campusLimit: campusCap.trim() ? Number(campusCap) : null,
    });
    toast(`${editing.tier} plan pricing updated.`, "ok");
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
          Plans &amp; Pricing
        </h1>
        <p className="mt-1 text-[13.5px] text-ink-2">
          Configure PKR monthly pricing, student capacity limits, and
          multi-campus tiers.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {plans.map((plan) => {
          const activeCount = schools.filter((s) => s.plan === plan.tier).length;
          return (
            <section
              key={plan.tier}
              className="flex flex-col rounded-2xl border border-line bg-surface p-5 shadow-sg-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <Badge tone={PLAN_TONE[plan.tier]}>{plan.tier}</Badge>
                <span className="text-[12px] font-semibold text-ink-muted">
                  {activeCount} {activeCount === 1 ? "school" : "schools"}
                </span>
              </div>

              <div className="mt-4">
                <div className="font-display text-[28px] font-extrabold tracking-tight text-ink">
                  {formatPKR(plan.monthlyFeePKR)}
                  <span className="text-[13px] font-medium text-ink-muted">
                    {" "}
                    / mo
                  </span>
                </div>
                <p className="mt-1.5 text-[13px] text-ink-2">{plan.tagline}</p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl border border-line bg-fill-2 p-3 text-center">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    Student Cap
                  </div>
                  <div className="mt-0.5 font-mono text-[14px] font-bold text-ink">
                    {plan.studentLimit
                      ? plan.studentLimit.toLocaleString("en-PK")
                      : "Unlimited"}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    Campus Cap
                  </div>
                  <div className="mt-0.5 font-mono text-[14px] font-bold text-ink">
                    {plan.campusLimit ? plan.campusLimit : "Unlimited"}
                  </div>
                </div>
              </div>

              <ul className="mt-4 flex-1 space-y-2 text-[13px] text-ink-2">
                {plan.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 border-t border-line pt-4">
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={() => openEdit(plan)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit {plan.tier} Plan
                </Button>
              </div>
            </section>
          );
        })}
      </div>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Edit ${editing?.tier ?? ""} Plan`}
        subtitle="Leave capacity blank for unlimited students or campuses."
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save Plan</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="sg-plan-fee"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Monthly Fee (PKR)
            </label>
            <input
              id="sg-plan-fee"
              type="number"
              min={0}
              step={1000}
              value={fee}
              onChange={(e) => setFee(Number(e.target.value))}
              className="sg-modal-input font-mono"
            />
          </div>
          <div>
            <label
              htmlFor="sg-plan-students"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Student Cap (Blank = Unlimited)
            </label>
            <input
              id="sg-plan-students"
              type="number"
              min={1}
              value={studentCap}
              onChange={(e) => setStudentCap(e.target.value)}
              className="sg-modal-input font-mono"
              placeholder="Unlimited"
            />
          </div>
          <div>
            <label
              htmlFor="sg-plan-campuses"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Campus Cap (Blank = Unlimited)
            </label>
            <input
              id="sg-plan-campuses"
              type="number"
              min={1}
              value={campusCap}
              onChange={(e) => setCampusCap(e.target.value)}
              className="sg-modal-input font-mono"
              placeholder="Unlimited"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
