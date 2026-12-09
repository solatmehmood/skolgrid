"use client";

import React, { useMemo, useState } from "react";
import {
  KeyRound,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import type {
  BillingState,
  EnabledRoles,
  PlanTier,
  School,
} from "@/lib/types/domain";
import { useSuperAdmin } from "@/lib/services/superAdminStore";
import { downloadCSV, formatDate, formatPKR } from "@/lib/utils/format";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Drawer } from "@/components/ui/Drawer";
import { ExportButtons } from "@/components/ui/ExportButtons";
import { useToast } from "@/components/ui/ToastProvider";

type StatusFilter = "All" | BillingState;

const STATUS_PILLS: Array<{ key: StatusFilter; label: string }> = [
  { key: "All", label: "All" },
  { key: "Active", label: "Active" },
  { key: "Trial", label: "15-Day Trial" },
  { key: "Grace", label: "Grace" },
  { key: "Locked", label: "Locked" },
];

const PLAN_TONE: Record<PlanTier, BadgeTone> = {
  Starter: "gray",
  Growth: "blue",
  Enterprise: "navy",
};

const STATUS_TONE: Record<BillingState, BadgeTone> = {
  Active: "green",
  Trial: "blue",
  Grace: "amber",
  Locked: "red",
};

export function SchoolsBillingView() {
  const { schools, plans, addSchool, editSchool, softDeleteSchool } =
    useSuperAdmin();
  const { toast } = useToast();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [planFilter, setPlanFilter] = useState<PlanTier | "All">("All");

  // Add / Edit Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [city, setCity] = useState("Lahore");
  const [principalEmail, setPrincipalEmail] = useState("");
  const [plan, setPlan] = useState<PlanTier>("Growth");
  const [monthlyFeePKR, setMonthlyFeePKR] = useState(28000);
  const [status, setStatus] = useState<BillingState>("Active");
  const [startTrial, setStartTrial] = useState(true);
  const [enabledRoles, setEnabledRoles] = useState<EnabledRoles>({
    admin: true,
    teacher: true,
    group: false,
    accountant: true,
    parent: true,
  });

  const filteredSchools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return schools.filter((s) => {
      if (statusFilter !== "All" && s.status !== statusFilter) return false;
      if (planFilter !== "All" && s.plan !== planFilter) return false;
      if (
        q &&
        !s.name.toLowerCase().includes(q) &&
        !s.slug.toLowerCase().includes(q) &&
        !s.city.toLowerCase().includes(q) &&
        !s.principalEmail.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [planFilter, query, schools, statusFilter]);

  const openAddDrawer = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setCity("Lahore");
    setPrincipalEmail("");
    setPlan("Growth");
    const def = plans.find((p) => p.tier === "Growth");
    setMonthlyFeePKR(def?.monthlyFeePKR ?? 28000);
    setStatus("Trial");
    setStartTrial(true);
    setEnabledRoles({
      admin: true,
      teacher: true,
      group: false,
      accountant: true,
      parent: true,
    });
    setDrawerOpen(true);
  };

  const openEditDrawer = (school: School) => {
    setEditingId(school.id);
    setName(school.name);
    setSlug(school.slug);
    setCity(school.city);
    setPrincipalEmail(school.principalEmail);
    setPlan(school.plan);
    setMonthlyFeePKR(school.monthlyFeePKR);
    setStatus(school.status);
    setStartTrial(school.status === "Trial");
    setEnabledRoles({ ...school.enabledRoles });
    setDrawerOpen(true);
  };

  const handlePlanChange = (nextPlan: PlanTier) => {
    setPlan(nextPlan);
    const def = plans.find((p) => p.tier === nextPlan);
    if (def) setMonthlyFeePKR(def.monthlyFeePKR);
    if (nextPlan === "Enterprise") {
      setEnabledRoles((prev) => ({ ...prev, group: true }));
    }
  };

  const handleSaveSchool = () => {
    if (!name.trim()) {
      toast("School Name is required.", "error");
      return;
    }
    if (!principalEmail.trim() || !/^\S+@\S+\.\S+$/.test(principalEmail.trim())) {
      toast("Enter a valid Principal Email address.", "error");
      return;
    }
    const planDef = plans.find((p) => p.tier === plan);

    if (editingId) {
      editSchool(editingId, {
        name: name.trim(),
        slug: slug.trim().toLowerCase() || name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        city: city.trim() || "Lahore",
        principalEmail: principalEmail.trim().toLowerCase(),
        plan,
        monthlyFeePKR,
        studentLimit: planDef ? planDef.studentLimit : null,
        status,
        enabledRoles: { ...enabledRoles, admin: true, teacher: true },
      });
      toast(`Updated ${name.trim()}.`, "ok");
    } else {
      const created = addSchool({
        name,
        slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        city,
        principalEmail,
        plan,
        monthlyFeePKR,
        startTrial,
        enabledRoles,
      });
      toast(
        `Onboarded ${created.name}${startTrial ? " (15-Day Free Trial)" : ""}.`,
        "ok",
        `Branded login ready at skolgrid.com/${created.slug}/login`
      );
    }
    setDrawerOpen(false);
  };

  const handleExportCSV = () => {
    downloadCSV("skolgrid-schools-billing.csv", [
      ["School", "Slug", "City", "Plan", "Campuses", "Monthly Fee (PKR)", "Status", "Next Invoice"],
      ...filteredSchools.map((s) => [
        s.name,
        s.slug,
        s.city,
        s.plan,
        s.campuses.length,
        s.monthlyFeePKR,
        s.status,
        s.trialEndsAt || s.nextInvoiceDate,
      ]),
    ]);
    toast("Schools & Billing CSV exported.", "ok");
  };

  const columns: Column<School>[] = [
    {
      key: "name",
      header: "School",
      render: (s) => (
        <div>
          <div className="font-semibold text-ink">{s.name}</div>
          <div className="font-mono text-[11.5px] text-ink-muted">
            {s.city} · /{s.slug}/login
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
      key: "usage",
      header: "Students / Cap",
      render: (s) => {
        const enrolled = s.campuses.reduce((a, c) => a + c.studentsCount, 0);
        return (
          <span className="font-mono text-[12.5px] font-semibold text-ink">
            {enrolled.toLocaleString("en-PK")} /{" "}
            {s.studentLimit ? s.studentLimit.toLocaleString("en-PK") : "∞"}
          </span>
        );
      },
    },
    {
      key: "fee",
      header: "Monthly (PKR)",
      render: (s) => (
        <span className="font-semibold text-ink">
          {formatPKR(s.monthlyFeePKR)}
        </span>
      ),
    },
    {
      key: "renewal",
      header: "Next Renewal",
      render: (s) => (
        <span className="text-[12.5px] text-ink-2">
          {formatDate(s.trialEndsAt || s.nextInvoiceDate)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (s) => (
        <Badge tone={STATUS_TONE[s.status]}>
          {s.status === "Trial" ? "15-Day Trial" : s.status}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (s) => (
        <div className="inline-flex items-center justify-center gap-1.5">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => openEditDrawer(s)}
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </Button>
          <button
            type="button"
            aria-label={`Delete ${s.name}`}
            onClick={() => {
              softDeleteSchool(s.id);
              toast(
                `${s.name} moved to Deleted Schools.`,
                "warn",
                "You can restore it within 30 days."
              );
            }}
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
            Schools &amp; Billing
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            Manage school tenants, plan student caps, enabled roles, and
            First-Payment Anniversary billing.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ExportButtons onCSV={handleExportCSV} />
          <Button id="sg-add-school-btn" onClick={openAddDrawer}>
            <Plus className="h-4 w-4" />
            Add School
          </Button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 shadow-sg-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_PILLS.map((pill) => {
            const active = statusFilter === pill.key;
            return (
              <button
                key={pill.key}
                type="button"
                onClick={() => setStatusFilter(pill.key)}
                className={`rounded-lg px-3 py-1.5 text-[12.5px] font-semibold transition ${
                  active
                    ? "bg-navy text-white shadow-sg-xs"
                    : "bg-fill-2 text-ink-2 hover:bg-fill hover:text-ink"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by Plan"
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value as PlanTier | "All")}
            className="h-9 rounded-lg border border-line-2 bg-fill-2 px-3 text-[12.5px] font-semibold text-ink focus:border-brand focus:bg-surface focus:outline-none"
          >
            <option value="All">All Plans</option>
            <option value="Starter">Starter</option>
            <option value="Growth">Growth</option>
            <option value="Enterprise">Enterprise</option>
          </select>

          <div className="relative min-w-[210px] flex-1 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search schools or city…"
              className="h-9 w-full rounded-lg border border-line-2 bg-fill-2 pl-9 pr-3 text-[13px] text-ink focus:border-brand focus:bg-surface focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Schools Directory Table */}
      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <DataTable
          columns={columns}
          data={filteredSchools}
          rowKey={(s) => s.id}
          emptyText="No schools match the selected filters."
        />
      </section>

      {/* Add / Edit School Drawer */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editingId ? "Edit School" : "Add New School"}
        subtitle="Configure tenant details, plan cap, billing state, and enabled roles."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDrawerOpen(false)}>
              Cancel
            </Button>
            <Button id="sg-save-school-btn" onClick={handleSaveSchool}>
              {editingId ? "Save Changes" : "Create School"}
            </Button>
          </>
        }
      >
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="sg-school-name"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                School Name
              </label>
              <input
                id="sg-school-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!editingId) {
                    setSlug(
                      e.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, "-")
                        .replace(/^-|-$/g, "")
                    );
                  }
                }}
                className="sg-modal-input"
                placeholder="e.g. Silver Oaks Academy"
              />
            </div>
            <div>
              <label
                htmlFor="sg-school-slug"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Login URL Slug
              </label>
              <input
                id="sg-school-slug"
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="sg-modal-input font-mono"
                placeholder="silver-oaks"
              />
            </div>
            <div>
              <label
                htmlFor="sg-school-email"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Principal Email
              </label>
              <input
                id="sg-school-email"
                type="email"
                value={principalEmail}
                onChange={(e) => setPrincipalEmail(e.target.value)}
                className="sg-modal-input"
                placeholder="principal@school.edu"
              />
            </div>
            <div>
              <label
                htmlFor="sg-school-city"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                City
              </label>
              <input
                id="sg-school-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="sg-modal-input"
                placeholder="Lahore"
              />
            </div>
            <div>
              <label
                htmlFor="sg-school-plan"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Subscription Plan
              </label>
              <select
                id="sg-school-plan"
                value={plan}
                onChange={(e) => handlePlanChange(e.target.value as PlanTier)}
                className="sg-modal-input"
              >
                <option value="Starter">Starter (Up to 300 students)</option>
                <option value="Growth">Growth (Up to 800 students)</option>
                <option value="Enterprise">Enterprise (Unlimited)</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="sg-school-fee"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Monthly Fee (PKR)
              </label>
              <input
                id="sg-school-fee"
                type="number"
                min={0}
                step={1000}
                value={monthlyFeePKR}
                onChange={(e) => setMonthlyFeePKR(Number(e.target.value))}
                className="sg-modal-input font-mono"
              />
            </div>
          </div>

          {!editingId ? (
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/70 p-3.5">
              <div>
                <div className="text-[13px] font-bold text-ink">
                  Start with 15-Day Free Trial
                </div>
                <div className="text-[12px] text-ink-2">
                  First-Payment Anniversary billing starts automatically once the
                  school activates.
                </div>
              </div>
              <input
                type="checkbox"
                checked={startTrial}
                onChange={(e) => setStartTrial(e.target.checked)}
                className="h-4 w-4 accent-brand"
              />
            </label>
          ) : (
            <div>
              <label
                htmlFor="sg-school-status"
                className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
              >
                Billing Status
              </label>
              <select
                id="sg-school-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as BillingState)}
                className="sg-modal-input"
              >
                <option value="Active">Active</option>
                <option value="Trial">15-Day Trial</option>
                <option value="Grace">Grace Period</option>
                <option value="Locked">Locked</option>
              </select>
            </div>
          )}

          {/* Per-School Enabled Roles */}
          <div className="rounded-xl border border-line bg-fill-2 p-4">
            <div className="mb-2.5 flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider text-ink-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-navy" />
              Enabled Roles For This School
            </div>
            <div className="space-y-2.5 text-[13px]">
              <label className="flex items-center justify-between opacity-75">
                <span className="font-semibold text-ink">
                  School Admin &amp; Teacher (Required)
                </span>
                <input type="checkbox" checked disabled className="h-4 w-4" />
              </label>
              <label className="flex cursor-pointer items-center justify-between">
                <span className="font-medium text-ink">Executive Principal</span>
                <input
                  type="checkbox"
                  checked={enabledRoles.group}
                  onChange={(e) =>
                    setEnabledRoles((prev) => ({
                      ...prev,
                      group: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-brand"
                />
              </label>
              <label className="flex cursor-pointer items-start justify-between gap-3">
                <div>
                  <div className="font-medium text-ink">Accountant</div>
                  <div className="text-[11.5px] text-ink-muted">
                    When OFF, Class Fee Setup automatically unlocks in School
                    Admin.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={enabledRoles.accountant}
                  onChange={(e) =>
                    setEnabledRoles((prev) => ({
                      ...prev,
                      accountant: e.target.checked,
                    }))
                  }
                  className="mt-1 h-4 w-4 accent-brand"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between">
                <span className="font-medium text-ink">Parent / Student</span>
                <input
                  type="checkbox"
                  checked={enabledRoles.parent}
                  onChange={(e) =>
                    setEnabledRoles((prev) => ({
                      ...prev,
                      parent: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-brand"
                />
              </label>
            </div>
          </div>

          {!editingId ? (
            <div className="rounded-xl border border-line bg-surface p-3.5 text-[12.5px] text-ink-2">
              <div className="mb-1 flex items-center gap-1.5 font-semibold text-ink">
                <KeyRound className="h-3.5 w-3.5 text-brand" />
                Auto-Generated Onboarding Credentials
              </div>
              <div>
                Login URL:{" "}
                <span className="font-mono font-semibold text-brand">
                  skolgrid.com/{slug || "new-school"}/login
                </span>
              </div>
              <div>
                Temp Password:{" "}
                <span className="font-mono font-semibold text-ink">
                  SkolGrid@2026
                </span>
              </div>
            </div>
          ) : null}
        </div>
      </Drawer>
    </div>
  );
}
