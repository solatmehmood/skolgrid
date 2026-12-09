"use client";

import React, { useState } from "react";
import { Mail, ShieldAlert } from "lucide-react";
import type { LockoutMode } from "@/lib/types/domain";
import { useSuperAdmin } from "@/lib/services/superAdminStore";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";

export function BillingLockoutView() {
  const { billingRules, updateBillingRules } = useSuperAdmin();
  const { toast } = useToast();

  const [graceDays, setGraceDays] = useState(billingRules.graceDays);
  const [trialDays, setTrialDays] = useState(billingRules.trialDays);
  const [lockoutMode, setLockoutMode] = useState<LockoutMode>(
    billingRules.defaultLockoutMode
  );
  const [activeTemplate, setActiveTemplate] = useState<
    "reminder" | "grace" | "lockout"
  >("reminder");
  const [templates, setTemplates] = useState(billingRules.templates);

  const handleSavePolicy = () => {
    updateBillingRules({
      graceDays,
      trialDays,
      defaultLockoutMode: lockoutMode,
      templates,
    });
    toast("Billing & Lockout rules saved.", "ok");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            Billing &amp; Lockout Rules
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            First-Payment Anniversary billing schedule, Grace Period windows,
            Lockout Mode, and automated email templates.
          </p>
        </div>
        <Button id="sg-save-billing-rules-btn" onClick={handleSavePolicy}>
          Save All Rules
        </Button>
      </div>

      {/* Policy Settings */}
      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <div className="mb-4 flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-navy" />
          <h2 className="font-display text-[16px] font-bold text-ink">
            Anniversary Billing &amp; Lockout Behavior
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="sg-grace-days"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Grace Period Duration (Days)
            </label>
            <input
              id="sg-grace-days"
              type="number"
              min={1}
              max={30}
              value={graceDays}
              onChange={(e) => setGraceDays(Number(e.target.value))}
              className="sg-modal-input font-mono"
            />
          </div>
          <div>
            <label
              htmlFor="sg-trial-days"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Free Trial Duration (Days)
            </label>
            <input
              id="sg-trial-days"
              type="number"
              min={1}
              max={60}
              value={trialDays}
              onChange={(e) => setTrialDays(Number(e.target.value))}
              className="sg-modal-input font-mono"
            />
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-2.5 text-[12.5px] font-semibold text-ink-2">
            Default Lockout Enforcement Mode
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setLockoutMode("blur")}
              className={`rounded-xl border p-4 text-left transition ${
                lockoutMode === "blur"
                  ? "border-brand bg-brand-soft/45 ring-2 ring-brand/20"
                  : "border-line bg-fill-2 hover:border-line-2"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-[14.5px] font-bold text-ink">
                  Blur Mode (Read-Only Overlay)
                </span>
                {lockoutMode === "blur" ? (
                  <Badge tone="blue">Selected</Badge>
                ) : null}
              </div>
              <p className="mt-1 text-[12.5px] text-ink-2">
                Blurs dashboard content and blocks all mutations while showing a
                renewal banner.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setLockoutMode("force_signout")}
              className={`rounded-xl border p-4 text-left transition ${
                lockoutMode === "force_signout"
                  ? "border-brand bg-brand-soft/45 ring-2 ring-brand/20"
                  : "border-line bg-fill-2 hover:border-line-2"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-[14.5px] font-bold text-ink">
                  Force Sign-Out
                </span>
                {lockoutMode === "force_signout" ? (
                  <Badge tone="red">Selected</Badge>
                ) : null}
              </div>
              <p className="mt-1 text-[12.5px] text-ink-2">
                Immediately signs out all school users and returns them to their
                branded login route.
              </p>
            </button>
          </div>
        </div>
      </section>

      {/* Automated Email Templates */}
      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-brand" />
            <h2 className="font-display text-[16px] font-bold text-ink">
              Automated Billing Email Templates
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { key: "reminder", label: "7-Day Reminder" },
                { key: "grace", label: "Grace Period Notice" },
                { key: "lockout", label: "Suspension Notice" },
              ] as const
            ).map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setActiveTemplate(t.key)}
                className={`rounded-lg px-3 py-1.5 text-[12px] font-semibold transition ${
                  activeTemplate === t.key
                    ? "bg-navy text-white"
                    : "bg-fill-2 text-ink-2 hover:bg-fill"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label
              htmlFor="sg-email-subject"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Email Subject
            </label>
            <input
              id="sg-email-subject"
              type="text"
              value={templates[activeTemplate].subject}
              onChange={(e) =>
                setTemplates((prev) => ({
                  ...prev,
                  [activeTemplate]: {
                    ...prev[activeTemplate],
                    subject: e.target.value,
                  },
                }))
              }
              className="sg-modal-input"
            />
          </div>
          <div>
            <label
              htmlFor="sg-email-body"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Email Body
            </label>
            <textarea
              id="sg-email-body"
              rows={4}
              value={templates[activeTemplate].body}
              onChange={(e) =>
                setTemplates((prev) => ({
                  ...prev,
                  [activeTemplate]: {
                    ...prev[activeTemplate],
                    body: e.target.value,
                  },
                }))
              }
              className="w-full rounded-[10px] border border-[#DDE3EC] bg-[#FBFCFE] p-3 text-[13.5px] text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
