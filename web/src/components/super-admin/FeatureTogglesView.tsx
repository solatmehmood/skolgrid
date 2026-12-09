"use client";

import React, { useMemo, useState } from "react";
import { Sliders } from "lucide-react";
import type { PlanTier } from "@/lib/types/domain";
import {
  FEATURE_CATALOG,
  useSuperAdmin,
} from "@/lib/services/superAdminStore";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/ToastProvider";

const PLAN_TONE: Record<PlanTier, BadgeTone> = {
  Starter: "gray",
  Growth: "blue",
  Enterprise: "navy",
};

export function FeatureTogglesView() {
  const { schools, toggleSchoolFeature } = useSuperAdmin();
  const { toast } = useToast();
  const [selectedId, setSelectedId] = useState<string>(schools[0]?.id ?? "");

  const activeSchool = useMemo(
    () => schools.find((s) => s.id === selectedId) ?? schools[0] ?? null,
    [schools, selectedId]
  );

  const enabledCount = activeSchool
    ? FEATURE_CATALOG.filter((f) => activeSchool.features[f.key]).length
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            Feature Toggles
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Enable or disable individual modules per school tenant. Turning a
            feature OFF immediately hides it from that school&apos;s portals.
          </p>
        </div>

        {activeSchool ? (
          <div className="flex items-center gap-2">
            <select
              aria-label="Select School"
              value={activeSchool.id}
              onChange={(e) => setSelectedId(e.target.value)}
              className="h-10 rounded-xl border border-line-2 bg-surface px-3.5 text-[13.5px] font-semibold text-ink shadow-sg-xs focus:border-brand focus:outline-none"
            >
              {schools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.plan})
                </option>
              ))}
            </select>
          </div>
        ) : null}
      </div>

      {activeSchool ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4 shadow-sg-xs">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-navy-soft text-navy">
                <Sliders className="h-4 w-4" />
              </span>
              <div>
                <div className="font-display text-[15px] font-bold text-ink">
                  {activeSchool.name}
                </div>
                <div className="text-[12.5px] text-ink-2">
                  {enabledCount} of {FEATURE_CATALOG.length} modules enabled
                </div>
              </div>
            </div>
            <Badge tone={PLAN_TONE[activeSchool.plan]}>
              {activeSchool.plan} Plan
            </Badge>
          </div>

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {FEATURE_CATALOG.map((feat) => {
              const isOn = Boolean(activeSchool.features[feat.key]);
              return (
                <div
                  key={feat.key}
                  className="flex items-start justify-between gap-4 rounded-2xl border border-line bg-surface p-4 shadow-sg-xs"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-[14.5px] font-bold text-ink">
                        {feat.name}
                      </span>
                      <Badge tone={PLAN_TONE[feat.minPlan]}>
                        {feat.minPlan}+
                      </Badge>
                    </div>
                    <p className="mt-1 text-[12.5px] text-ink-2">{feat.desc}</p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={isOn}
                    aria-label={`Toggle ${feat.name}`}
                    onClick={() => {
                      toggleSchoolFeature(activeSchool.id, feat.key);
                      toast(
                        `${feat.name} turned ${isOn ? "OFF" : "ON"} for ${activeSchool.name}.`,
                        "info"
                      );
                    }}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                      isOn ? "bg-emerald-600" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                        isOn ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </>
      ) : null}
    </div>
  );
}
