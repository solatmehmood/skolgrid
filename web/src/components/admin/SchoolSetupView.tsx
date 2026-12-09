"use client";

import React, { useState } from "react";
import { Award, Layers, Pencil, Plus, ShieldCheck, Users } from "lucide-react";
import {
  useAdmin,
  type CampusClassSection,
  type CampusStaffMember,
} from "@/lib/services/adminStore";
import { formatPKR } from "@/lib/utils/format";
import { useAuth } from "@/components/auth/AuthProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Drawer } from "@/components/ui/Drawer";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";

export function SchoolSetupView() {
  const { session, activeSchool } = useAuth();
  const {
    discountRules,
    lateFinePKR,
    classes,
    staff,
    updateDiscountRules,
    updateClassFee,
    addStaffMember,
    updateStaffRole,
    toggleStaffStatus,
  } = useAdmin();
  const { toast } = useToast();

  // Accountant fallback: unlocks monthly fee editing when Accountant role is OFF or no active Accountant
  const hasActiveAccountant =
    (activeSchool?.enabledRoles.accountant ?? true) &&
    staff.some((s) => s.role === "Accountant" && s.status === "Active");

  // Discount Rules Modal
  const [rulesOpen, setRulesOpen] = useState(false);
  const [sib2, setSib2] = useState(discountRules.siblingSecondChildPct);
  const [teacherPct, setTeacherPct] = useState(discountRules.teacherChildPct);
  const [meritPct, setMeritPct] = useState(discountRules.meritDefaultPct);
  const [refPct, setRefPct] = useState(discountRules.referenceDefaultPct);
  const [customCap, setCustomCap] = useState(discountRules.customMaxPct);
  const [fine, setFine] = useState(lateFinePKR);

  // Edit Class Fee Modal (Accountant-OFF fallback)
  const [feeClass, setFeeClass] = useState<CampusClassSection | null>(null);
  const [feeVal, setFeeVal] = useState(0);

  // Add Staff Drawer
  const [staffOpen, setStaffOpen] = useState(false);
  const [stName, setStName] = useState("");
  const [stEmail, setStEmail] = useState("");
  const [stPhone, setStPhone] = useState("");
  const [stRole, setStRole] = useState<CampusStaffMember["role"]>("Teacher");
  const [stAssign, setStAssign] = useState("");

  const openRulesModal = () => {
    setSib2(discountRules.siblingSecondChildPct);
    setTeacherPct(discountRules.teacherChildPct);
    setMeritPct(discountRules.meritDefaultPct);
    setRefPct(discountRules.referenceDefaultPct);
    setCustomCap(discountRules.customMaxPct);
    setFine(lateFinePKR);
    setRulesOpen(true);
  };

  const handleSaveRules = () => {
    if (
      [sib2, teacherPct, meritPct, refPct, customCap].some(
        (n) => n < 0 || n > 100
      ) ||
      fine < 0
    ) {
      toast("Discount percentages must be 0–100 and late fine 0 or more.", "error");
      return;
    }
    updateDiscountRules(
      {
        siblingSecondChildPct: sib2,
        teacherChildPct: teacherPct,
        meritDefaultPct: meritPct,
        referenceDefaultPct: refPct,
        customMaxPct: customCap,
      },
      fine
    );
    setRulesOpen(false);
    toast("Discount & Concession rules saved.", "ok");
  };

  const handleAddStaff = () => {
    if (!stName.trim() || !stEmail.trim()) {
      toast("Staff Name and Email are required.", "error");
      return;
    }
    addStaffMember({
      name: stName.trim(),
      email: stEmail.trim().toLowerCase(),
      phone: stPhone.trim() || "+92 300 000 0000",
      role: stRole,
      assignment: stAssign.trim() || "Campus 1 — DHA",
      status: "Active",
    });
    setStName("");
    setStEmail("");
    setStPhone("");
    setStAssign("");
    setStaffOpen(false);
    toast(`Added ${stName.trim()} (${stRole}).`, "ok");
  };

  const classColumns: Column<CampusClassSection>[] = [
    {
      key: "cls",
      header: "Class & Section",
      render: (c) => (
        <span className="font-semibold text-ink">
          {c.grade}-{c.section}
        </span>
      ),
    },
    {
      key: "teacher",
      header: "Class Teacher",
      render: (c) => <span className="text-[13px] text-ink-2">{c.teacher}</span>,
    },
    {
      key: "room",
      header: "Room",
      render: (c) => <span className="font-mono text-[12px] text-ink-2">{c.room}</span>,
    },
    {
      key: "cap",
      header: "Capacity",
      render: (c) => <span className="font-semibold text-ink">{c.capacity}</span>,
    },
    {
      key: "fee",
      header: "Monthly Fee (PKR)",
      render: (c) => (
        <div className="flex flex-col items-center gap-1">
          <span className="font-semibold text-ink">
            {formatPKR(c.monthlyFeePKR)}
          </span>
          {hasActiveAccountant ? (
            <span className="text-[11px] text-ink-muted">Set by Accountant</span>
          ) : (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setFeeClass(c);
                setFeeVal(c.monthlyFeePKR);
              }}
            >
              Edit Fee
            </Button>
          )}
        </div>
      ),
    },
  ];

  const staffColumns: Column<CampusStaffMember>[] = [
    {
      key: "name",
      header: "Staff Member",
      render: (s) => (
        <div>
          <div className="font-semibold text-ink">{s.name}</div>
          <div className="font-mono text-[11.5px] text-ink-muted">{s.email}</div>
        </div>
      ),
    },
    {
      key: "role",
      header: "Role",
      render: (s) => {
        const isSelf =
          s.email.toLowerCase() === (session?.user.email ?? "").toLowerCase();
        return (
          <select
            aria-label={`Change role for ${s.name}`}
            value={s.role}
            disabled={isSelf}
            title={
              isSelf
                ? "Self-role immutability: your own role is locked"
                : "Change staff role"
            }
            onChange={(e) => {
              const res = updateStaffRole(
                s.id,
                e.target.value as CampusStaffMember["role"],
                session?.user.email ?? ""
              );
              if (!res.ok) toast(res.error ?? "Action blocked.", "error");
              else toast(`Updated ${s.name}'s role.`, "ok");
            }}
            className="h-8 rounded-lg border border-line-2 bg-fill-2 px-2 text-[12px] font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-60"
          >
            <option value="School Admin">School Admin</option>
            <option value="Accountant">Accountant</option>
            <option value="Teacher">Teacher</option>
          </select>
        );
      },
    },
    {
      key: "assign",
      header: "Assignment",
      render: (s) => <span className="text-[12.5px] text-ink-2">{s.assignment}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (s) => (
        <Badge tone={s.status === "Active" ? "green" : "gray"}>{s.status}</Badge>
      ),
    },
    {
      key: "action",
      header: "Toggle",
      render: (s) => (
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            const res = toggleStaffStatus(s.id, session?.user.email ?? "");
            if (!res.ok) toast(res.error ?? "Action blocked.", "error");
            else toast(`Updated ${s.name}'s status.`, "info");
          }}
        >
          {s.status === "Active" ? "Deactivate" : "Activate"}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
          School Setup
        </h1>
        <p className="mt-1 text-[13.5px] text-ink-2">
          Manage classes, campus discount &amp; concession rules, and staff
          assignments with strict admin safeguards.
        </p>
      </div>

      {/* Classes & Sections */}
      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-brand" />
            <div>
              <h2 className="font-display text-[16px] font-bold text-ink">
                Classes &amp; Sections
              </h2>
              <p className="text-[12.5px] text-ink-2">
                {hasActiveAccountant
                  ? "Monthly fees are managed by the active Accountant."
                  : "Accountant is OFF — School Admin can edit monthly class fees directly."}
              </p>
            </div>
          </div>
          <Badge tone={hasActiveAccountant ? "blue" : "amber"}>
            {hasActiveAccountant ? "Accountant Active" : "Admin Fee Fallback"}
          </Badge>
        </div>
        <DataTable columns={classColumns} data={classes} rowKey={(c) => c.id} />
      </section>

      {/* Discount & Concession Rules (Balanced 6-Tile Row on Desktop) */}
      <section
        id="sg-discount-rules-card"
        className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-amber-600" />
            <div>
              <h2 className="font-display text-[16px] font-bold text-ink">
                Discount &amp; Concession Rules
              </h2>
              <p className="text-[12.5px] text-ink-2">
                Campus-wide % policy auto-applied at student admission and
                monthly fee billing.
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="secondary"
            id="sg-edit-discount-rules-btn"
            onClick={openRulesModal}
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Rules
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl border border-line bg-fill-2 p-3 text-center">
            <div className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
              Sibling
            </div>
            <div className="mt-1 font-mono text-[17px] font-bold text-ink">
              {discountRules.siblingSecondChildPct}%
            </div>
          </div>
          <div className="rounded-xl border border-line bg-fill-2 p-3 text-center">
            <div className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
              Teacher Child
            </div>
            <div className="mt-1 font-mono text-[17px] font-bold text-emerald-700">
              {discountRules.teacherChildPct}%
            </div>
          </div>
          <div className="rounded-xl border border-line bg-fill-2 p-3 text-center">
            <div className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
              Merit
            </div>
            <div className="mt-1 font-mono text-[17px] font-bold text-ink">
              {discountRules.meritDefaultPct}%
            </div>
          </div>
          <div className="rounded-xl border border-line bg-fill-2 p-3 text-center">
            <div className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
              Reference
            </div>
            <div className="mt-1 font-mono text-[17px] font-bold text-ink">
              {discountRules.referenceDefaultPct}%
            </div>
          </div>
          <div className="rounded-xl border border-line bg-fill-2 p-3 text-center">
            <div className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
              Custom Cap
            </div>
            <div className="mt-1 font-mono text-[17px] font-bold text-ink">
              {discountRules.customMaxPct}%
            </div>
          </div>
          <div className="rounded-xl border border-line bg-fill-2 p-3 text-center">
            <div className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
              Late Fine
            </div>
            <div className="mt-1 font-mono text-[17px] font-bold text-ink">
              {formatPKR(lateFinePKR)}
            </div>
          </div>
        </div>
      </section>

      {/* Staff & Role Assignments */}
      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-navy" />
            <div>
              <h2 className="font-display text-[16px] font-bold text-ink">
                Staff &amp; Role Assignments
              </h2>
              <p className="text-[12.5px] text-ink-2">
                Self-role immutability and last-active-admin lock are enforced
                automatically.
              </p>
            </div>
          </div>
          <Button
            size="sm"
            id="sg-admin-add-staff-btn"
            onClick={() => setStaffOpen(true)}
          >
            <Plus className="h-3.5 w-3.5" />
            Add Staff
          </Button>
        </div>

        <DataTable columns={staffColumns} data={staff} rowKey={(s) => s.id} />

        <div className="mt-3 flex items-center gap-1.5 text-[12px] text-ink-muted">
          <ShieldCheck className="h-3.5 w-3.5 text-navy" />
          <span>
            Deactivating the Accountant automatically unlocks Monthly Fee
            editing above.
          </span>
        </div>
      </section>

      {/* Edit Discount Rules Modal */}
      <Modal
        open={rulesOpen}
        onClose={() => setRulesOpen(false)}
        title="Discount & Concession Rules"
        subtitle="Set default % discounts auto-applied at Student Admission and Accountant Fee Vouchers."
        footer={
          <>
            <Button variant="secondary" onClick={() => setRulesOpen(false)}>
              Cancel
            </Button>
            <Button id="sg-save-discount-rules-btn" onClick={handleSaveRules}>
              Save Rules
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="sg-rule-sib"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Sibling Discount (%)
            </label>
            <input
              id="sg-rule-sib"
              type="number"
              min={0}
              max={100}
              value={sib2}
              onChange={(e) => setSib2(Number(e.target.value))}
              className="sg-modal-input font-mono"
            />
          </div>
          <div>
            <label
              htmlFor="sg-rule-teacher"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Teacher / Staff Child (%)
            </label>
            <input
              id="sg-rule-teacher"
              type="number"
              min={0}
              max={100}
              value={teacherPct}
              onChange={(e) => setTeacherPct(Number(e.target.value))}
              className="sg-modal-input font-mono"
            />
          </div>
          <div>
            <label
              htmlFor="sg-rule-merit"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Merit Scholarship (%)
            </label>
            <input
              id="sg-rule-merit"
              type="number"
              min={0}
              max={100}
              value={meritPct}
              onChange={(e) => setMeritPct(Number(e.target.value))}
              className="sg-modal-input font-mono"
            />
          </div>
          <div>
            <label
              htmlFor="sg-rule-ref"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Reference-Based Discount (%)
            </label>
            <input
              id="sg-rule-ref"
              type="number"
              min={0}
              max={100}
              value={refPct}
              onChange={(e) => setRefPct(Number(e.target.value))}
              className="sg-modal-input font-mono"
            />
          </div>
          <div>
            <label
              htmlFor="sg-rule-cap"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Custom Discount Max Cap (%)
            </label>
            <input
              id="sg-rule-cap"
              type="number"
              min={0}
              max={100}
              value={customCap}
              onChange={(e) => setCustomCap(Number(e.target.value))}
              className="sg-modal-input font-mono"
            />
          </div>
          <div>
            <label
              htmlFor="sg-rule-fine"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Late Payment Fine (PKR)
            </label>
            <input
              id="sg-rule-fine"
              type="number"
              min={0}
              step={100}
              value={fine}
              onChange={(e) => setFine(Number(e.target.value))}
              className="sg-modal-input font-mono"
            />
          </div>
        </div>
      </Modal>

      {/* Edit Class Fee Modal (Accountant-OFF fallback) */}
      <Modal
        open={Boolean(feeClass)}
        onClose={() => setFeeClass(null)}
        title={`Edit Monthly Fee · ${feeClass ? `${feeClass.grade}-${feeClass.section}` : ""}`}
        subtitle="Available because no active Accountant is assigned to this campus."
        footer={
          <>
            <Button variant="secondary" onClick={() => setFeeClass(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!feeClass) return;
                updateClassFee(feeClass.id, feeVal);
                toast(`Updated ${feeClass.grade}-${feeClass.section} fee.`, "ok");
                setFeeClass(null);
              }}
            >
              Save Fee
            </Button>
          </>
        }
      >
        <div>
          <label
            htmlFor="sg-cls-fee-in"
            className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
          >
            Monthly Fee (PKR)
          </label>
          <input
            id="sg-cls-fee-in"
            type="number"
            min={0}
            step={500}
            value={feeVal}
            onChange={(e) => setFeeVal(Number(e.target.value))}
            className="sg-modal-input font-mono"
          />
        </div>
      </Modal>

      {/* Add Staff Drawer */}
      <Drawer
        open={staffOpen}
        onClose={() => setStaffOpen(false)}
        title="Add Campus Staff"
        subtitle="Create a Teacher, Accountant, or School Admin for Campus 1 — DHA."
        footer={
          <>
            <Button variant="secondary" onClick={() => setStaffOpen(false)}>
              Cancel
            </Button>
            <Button id="sg-admin-save-staff-btn" onClick={handleAddStaff}>
              Save Staff
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="sg-ad-st-name"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Full Name
            </label>
            <input
              id="sg-ad-st-name"
              type="text"
              value={stName}
              onChange={(e) => setStName(e.target.value)}
              className="sg-modal-input"
              placeholder="e.g. Ms. Fatima Noor"
            />
          </div>
          <div>
            <label
              htmlFor="sg-ad-st-role"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Role
            </label>
            <select
              id="sg-ad-st-role"
              value={stRole}
              onChange={(e) =>
                setStRole(e.target.value as CampusStaffMember["role"])
              }
              className="sg-modal-input"
            >
              <option value="Teacher">Teacher</option>
              <option value="Accountant">Accountant</option>
              <option value="School Admin">School Admin</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="sg-ad-st-email"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Email Address
            </label>
            <input
              id="sg-ad-st-email"
              type="email"
              value={stEmail}
              onChange={(e) => setStEmail(e.target.value)}
              className="sg-modal-input"
              placeholder="fatima@beacons.edu"
            />
          </div>
          <div>
            <label
              htmlFor="sg-ad-st-phone"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Phone Number
            </label>
            <input
              id="sg-ad-st-phone"
              type="tel"
              value={stPhone}
              onChange={(e) => setStPhone(e.target.value)}
              className="sg-modal-input"
              placeholder="+92 300 000 0000"
            />
          </div>
          <div className="sm:col-span-2">
            <label
              htmlFor="sg-ad-st-assign"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Class / Desk Assignment
            </label>
            <input
              id="sg-ad-st-assign"
              type="text"
              value={stAssign}
              onChange={(e) => setStAssign(e.target.value)}
              className="sg-modal-input"
              placeholder="e.g. Class Two-A · English"
            />
          </div>
        </div>
      </Drawer>
    </div>
  );
}
