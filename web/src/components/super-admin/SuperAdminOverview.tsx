"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Building2,
  Clock,
  GraduationCap,
  Plus,
  TrendingUp,
  Wallet,
} from "lucide-react";
import type { PlanTier, School } from "@/lib/types/domain";
import { useSuperAdmin } from "@/lib/services/superAdminStore";
import { formatDate, formatPKR, getGreeting } from "@/lib/utils/format";
import { useAuth } from "@/components/auth/AuthProvider";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { StatCard } from "@/components/ui/StatCard";

const PLAN_TONE: Record<PlanTier, BadgeTone> = {
  Starter: "gray",
  Growth: "blue",
  Enterprise: "navy",
};

const STATUS_TONE: Record<School["status"], BadgeTone> = {
  Active: "green",
  Trial: "blue",
  Grace: "amber",
  Locked: "red",
};

export function SuperAdminOverview() {
  const router = useRouter();
  const { session } = useAuth();
  const { schools, deletedSchools } = useSuperAdmin();

  const metrics = useMemo(() => {
    const activeMrr = schools
      .filter((s) => s.status === "Active" || s.status === "Grace")
      .reduce((acc, s) => acc + s.monthlyFeePKR, 0);
    const totalCampuses = schools.reduce((acc, s) => acc + s.campuses.length, 0);
    const totalStudents = schools.reduce(
      (acc, s) =>
        acc + s.campuses.reduce((cAcc, c) => cAcc + c.studentsCount, 0),
      0
    );
    const attentionSchools = schools.filter(
      (s) => s.status === "Grace" || s.status === "Trial" || s.status === "Locked"
    );
    return { activeMrr, totalCampuses, totalStudents, attentionSchools };
  }, [schools]);

  const marqueeItems = useMemo(() => {
    const items = schools
      .filter(
        (s) =>
          s.status === "Grace" ||
          s.status === "Trial" ||
          s.status === "Locked"
      )
      .map((s) => ({
        id: s.id,
        school: s.name,
        status: s.status === "Trial" ? "15-Day Trial" : s.status,
        date: s.trialEndsAt || s.nextInvoiceDate,
        amount: formatPKR(s.monthlyFeePKR),
      }));
    if (items.length === 0) {
      return [
        {
          id: "all-clear",
          school: "All Active Tenants",
          status: "Healthy",
          date: "2027-01-01",
          amount: formatPKR(metrics.activeMrr),
        },
      ];
    }
    return items;
  }, [metrics.activeMrr, schools]);

  const planDistribution = useMemo(() => {
    const tiers: PlanTier[] = ["Enterprise", "Growth", "Starter"];
    return tiers.map((tier) => {
      const matched = schools.filter((s) => s.plan === tier);
      const rev = matched.reduce((a, s) => a + s.monthlyFeePKR, 0);
      return { tier, count: matched.length, rev };
    });
  }, [schools]);

  const schoolColumns: Column<School>[] = [
    {
      key: "name",
      header: "School",
      render: (s) => (
        <div>
          <div className="font-semibold text-ink">{s.name}</div>
          <div className="font-mono text-[11.5px] text-ink-muted">
            skolgrid.com/{s.slug}/login
          </div>
        </div>
      ),
    },
    {
      key: "plan",
      header: "Plan",
      render: (s) => <Badge tone={PLAN_TONE[s.plan]}>{s.plan}</Badge>,
    },
    {
      key: "campuses",
      header: "Campuses",
      render: (s) => (
        <span className="font-semibold text-ink">{s.campuses.length}</span>
      ),
    },
    {
      key: "mrr",
      header: "Monthly Fee (PKR)",
      render: (s) => (
        <span className="font-semibold text-ink">
          {formatPKR(s.monthlyFeePKR)}
        </span>
      ),
    },
    {
      key: "next",
      header: "Next Renewal",
      render: (s) => (
        <span className="text-[12.5px] text-ink-2">
          {formatDate(s.trialEndsAt || s.nextInvoiceDate)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Billing Status",
      render: (s) => (
        <Badge tone={STATUS_TONE[s.status]}>
          {s.status === "Trial" ? "15-Day Trial" : s.status}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Navy & Gold 1-Week Expiry Marquee */}
      <div
        id="sg-expiry-marquee"
        className="sg-marquee-wrap flex items-center gap-3 overflow-hidden rounded-xl border border-navy-2 bg-navy px-3.5 py-2.5 text-white shadow-sg-sm"
      >
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/15 px-2.5 py-1 text-[11.5px] font-bold text-amber-300">
          <Clock className="h-3.5 w-3.5" />
          1-Week Expiry Watch
        </span>
        <div className="relative flex-1 overflow-hidden">
          <div className="sg-marquee-track text-[13px] text-white/90">
            {[...marqueeItems, ...marqueeItems].map((item, idx) => (
              <React.Fragment key={`${item.id}-${idx}`}>
                <Link
                  href="/super-admin/schools"
                  className="inline-flex items-center gap-1.5 hover:text-amber-300"
                >
                  <strong className="font-semibold text-amber-300">
                    {item.school}
                  </strong>
                  <span>· {item.status}</span>
                  <span>· Due {formatDate(item.date)}</span>
                  <span className="font-mono text-[12px] text-white/80">
                    ({item.amount})
                  </span>
                </Link>
                <span className="text-white/30">•</span>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            {getGreeting()}, {session?.user.name ?? "Platform Owner"}
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Platform-wide SaaS billing, active schools, and First-Payment
            Anniversary renewals across SkolGrid.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/super-admin/revenue">
            <Button variant="secondary">
              <TrendingUp className="h-4 w-4" />
              Revenue &amp; Growth
            </Button>
          </Link>
          <Link href="/super-admin/schools?new=1">
            <Button id="sg-overview-add-school-btn">
              <Plus className="h-4 w-4" />
              Add School
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 Clickable KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Monthly Recurring Revenue"
          value={formatPKR(metrics.activeMrr)}
          subtitle="Active + Grace monthly billing"
          icon={<Wallet className="h-4 w-4" />}
          tone="green"
          onClick={() => router.push("/super-admin/revenue")}
        />
        <StatCard
          label="Active Schools"
          value={`${schools.length}`}
          subtitle={`${metrics.totalCampuses} campuses onboarded`}
          icon={<Building2 className="h-4 w-4" />}
          tone="navy"
          onClick={() => router.push("/super-admin/schools")}
        />
        <StatCard
          label="Students Enrolled"
          value={metrics.totalStudents.toLocaleString("en-PK")}
          subtitle="Across all active campuses"
          icon={<GraduationCap className="h-4 w-4" />}
          tone="blue"
          onClick={() => router.push("/super-admin/plans")}
        />
        <StatCard
          label="Needs Billing Attention"
          value={`${metrics.attentionSchools.length}`}
          subtitle={`${deletedSchools.length} schools in Deleted archive`}
          icon={<AlertTriangle className="h-4 w-4" />}
          tone="amber"
          onClick={() => router.push("/super-admin/billing")}
        />
      </section>

      {/* Plan Mix + Recent Schools */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-[16px] font-bold text-ink">
              Plan Tier Mix
            </h2>
            <Link
              href="/super-admin/plans"
              className="text-[12.5px] font-semibold text-brand hover:underline"
            >
              Manage Plans
            </Link>
          </div>
          <div className="space-y-3">
            {planDistribution.map((row) => (
              <div
                key={row.tier}
                className="flex items-center justify-between rounded-xl border border-line bg-fill-2 px-3.5 py-3"
              >
                <div className="flex items-center gap-2.5">
                  <Badge tone={PLAN_TONE[row.tier]}>{row.tier}</Badge>
                  <span className="text-[13px] font-medium text-ink-2">
                    {row.count} {row.count === 1 ? "school" : "schools"}
                  </span>
                </div>
                <span className="font-mono text-[13px] font-bold text-ink">
                  {formatPKR(row.rev)}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-[16px] font-bold text-ink">
                Schools &amp; Upcoming Renewals
              </h2>
              <p className="text-[12.5px] text-ink-2">
                First-Payment Anniversary billing schedule across all tenants.
              </p>
            </div>
            <Link
              href="/super-admin/schools"
              className="text-[12.5px] font-semibold text-brand hover:underline"
            >
              View All
            </Link>
          </div>
          <DataTable
            columns={schoolColumns}
            data={schools}
            rowKey={(s) => s.id}
            emptyText="No schools onboarded yet."
          />
        </section>
      </div>
    </div>
  );
}
