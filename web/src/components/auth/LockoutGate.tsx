"use client";

import React from "react";
import { AlertTriangle, Clock, Lock, LogOut } from "lucide-react";
import type { School } from "@/lib/types/domain";
import { formatDate } from "@/lib/utils/format";
import { Button } from "@/components/ui/Button";

export interface BillingBannerAndGateProps {
  school: School | null;
  onSignOut: () => void;
  children: React.ReactNode;
}

export function BillingBannerAndGate({
  school,
  onSignOut,
  children,
}: BillingBannerAndGateProps) {
  if (!school) return <>{children}</>;

  const isGrace = school.status === "Grace";
  const isTrial = school.status === "Trial";
  const isBlurLocked =
    school.status === "Locked" && school.lockoutMode === "blur";

  return (
    <div className="relative">
      {isGrace ? (
        <div
          role="status"
          className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-[var(--amber-bd)] bg-[var(--amber-bg)] px-4 py-3 text-[13px] text-[var(--amber-tx)]"
        >
          <Clock className="h-4 w-4 shrink-0 text-[var(--amber)]" />
          <div className="min-w-0 flex-1">
            <strong className="font-semibold">Grace Period Active.</strong>{" "}
            {school.name} subscription renewal is due{" "}
            {formatDate(school.nextInvoiceDate)}. Full read and write access
            remains enabled during the grace window.
          </div>
        </div>
      ) : null}

      {isTrial ? (
        <div
          role="status"
          className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-[var(--blue-bd)] bg-[var(--blue-bg)] px-4 py-3 text-[13px] text-[var(--navy)]"
        >
          <AlertTriangle className="h-4 w-4 shrink-0 text-[var(--blue)]" />
          <div className="min-w-0 flex-1">
            <strong className="font-semibold">15-Day Free Trial.</strong> Full
            access active until{" "}
            {formatDate(school.trialEndsAt ?? school.nextInvoiceDate)}.
          </div>
        </div>
      ) : null}

      {isBlurLocked ? (
        <>
          <div
            role="alert"
            className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-[var(--red-bd)] bg-[var(--red-bg)] px-4 py-3 text-[13px] text-[var(--red-tx)]"
          >
            <Lock className="h-4 w-4 shrink-0 text-[var(--rose)]" />
            <div className="min-w-0 flex-1">
              <strong className="font-semibold">Read-Only Lockout.</strong>{" "}
              {school.name}&apos;s subscription is suspended. Creating, editing,
              deleting, and WhatsApp / email dispatches are disabled until payment is
              restored.
            </div>
          </div>

          <div className="relative">
            <div
              aria-hidden="true"
              className="pointer-events-none select-none blur-[4px] opacity-65"
            >
              {children}
            </div>
            <div className="inset-0 flex items-center justify-center py-8 sm:absolute">
              <div className="w-full max-w-md rounded-2xl border border-[var(--red-bd)] bg-surface p-6 text-center shadow-sg-lg">
                <div className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-xl bg-[var(--red-bg)] text-[var(--rose)]">
                  <Lock className="h-5 w-5" />
                </div>
                <h2 className="font-display text-[18px] font-bold text-ink">
                  Portal Locked — Subscription Overdue
                </h2>
                <p className="mt-1.5 text-[13px] text-ink-2">
                  <strong>{school.name}</strong> is currently in{" "}
                  <strong>Blur Mode Lockout</strong>. All mutations are blocked
                  until billing is renewed with Ilmchain.
                </p>
                <div className="mt-4 flex justify-center">
                  <Button variant="danger" onClick={onSignOut}>
                    <LogOut className="h-3.5 w-3.5" />
                    Logout
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        children
      )}
    </div>
  );
}
