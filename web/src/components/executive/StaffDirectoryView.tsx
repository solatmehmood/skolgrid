"use client";

import React, { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import {
  useExecutive,
  type ExecutiveStaffMember,
  type StaffRoleLabel,
} from "@/lib/services/executiveStore";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Drawer } from "@/components/ui/Drawer";
import { useToast } from "@/components/ui/ToastProvider";

export function StaffDirectoryView() {
  const { campusStats, staff, addStaffMember } = useExecutive();
  const { toast } = useToast();

  const [campusFilter, setCampusFilter] = useState("All");
  const [roleFilter, setRoleFilter] = useState<StaffRoleLabel | "All">("All");
  const [query, setQuery] = useState("");

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState<StaffRoleLabel>("School Admin");
  const [campusId, setCampusId] = useState("cmp-1");
  const [assignment, setAssignment] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return staff.filter((s) => {
      if (campusFilter !== "All" && s.campus_id !== campusFilter) return false;
      if (roleFilter !== "All" && s.role !== roleFilter) return false;
      if (
        q &&
        !s.name.toLowerCase().includes(q) &&
        !s.email.toLowerCase().includes(q) &&
        !s.assignment.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [campusFilter, query, roleFilter, staff]);

  const schoolAdminsCount = staff.filter((s) => s.role === "School Admin").length;

  const handleAssign = () => {
    if (!name.trim() || !email.trim()) {
      toast("Staff Name and Email are required.", "error");
      return;
    }
    const cmp = campusStats.find((c) => c.campus_id === campusId);
    addStaffMember({
      campus_id: campusId,
      campusName: cmp?.campusName ?? "Campus 1 — DHA",
      name: name.trim(),
      role,
      assignment: assignment.trim() || `${role} · ${cmp?.campusName ?? ""}`,
      email: email.trim().toLowerCase(),
      phone: phone.trim() || "+92 300 000 0000",
      status: "Active",
    });
    toast(`Assigned ${name.trim()} as ${role}.`, "ok");
    setName("");
    setAssignment("");
    setEmail("");
    setPhone("");
    setDrawerOpen(false);
  };

  const columns: Column<ExecutiveStaffMember>[] = [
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
      render: (s) => (
        <Badge
          tone={
            s.role === "School Admin"
              ? "navy"
              : s.role === "Accountant"
              ? "green"
              : "amber"
          }
        >
          {s.role}
        </Badge>
      ),
    },
    {
      key: "campus",
      header: "Campus",
      render: (s) => <span className="font-medium text-ink">{s.campusName}</span>,
    },
    {
      key: "assign",
      header: "Assignment",
      render: (s) => <span className="text-[12.5px] text-ink-2">{s.assignment}</span>,
    },
    {
      key: "phone",
      header: "Contact",
      render: (s) => <span className="font-mono text-[12px] text-ink-2">{s.phone}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (s) => (
        <Badge tone={s.status === "Active" ? "green" : "amber"}>{s.status}</Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-tight text-ink sm:text-[24px]">
            Staff Directory
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-2">
            School Admins ({schoolAdminsCount}), Accountants, and Teachers across
            all campuses.
          </p>
        </div>
        <Button id="sg-assign-staff-btn" onClick={() => setDrawerOpen(true)}>
          <Plus className="h-4 w-4" />
          Assign School Admin
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 shadow-sg-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by Campus"
            value={campusFilter}
            onChange={(e) => setCampusFilter(e.target.value)}
            className="h-9 rounded-lg border border-line-2 bg-fill-2 px-3 text-[12.5px] font-semibold text-ink focus:border-brand focus:bg-surface focus:outline-none"
          >
            <option value="All">All Campuses</option>
            {campusStats.map((c) => (
              <option key={c.campus_id} value={c.campus_id}>
                {c.campusName}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by Role"
            value={roleFilter}
            onChange={(e) =>
              setRoleFilter(e.target.value as StaffRoleLabel | "All")
            }
            className="h-9 rounded-lg border border-line-2 bg-fill-2 px-3 text-[12.5px] font-semibold text-ink focus:border-brand focus:bg-surface focus:outline-none"
          >
            <option value="All">All Roles</option>
            <option value="School Admin">School Admins</option>
            <option value="Accountant">Accountants</option>
            <option value="Teacher">Teachers</option>
          </select>
        </div>

        <div className="relative w-full lg:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search staff name or email…"
            className="h-9 w-full rounded-lg border border-line-2 bg-fill-2 pl-9 pr-3 text-[13px] text-ink focus:border-brand focus:bg-surface focus:outline-none"
          />
        </div>
      </div>

      <section className="rounded-2xl border border-line bg-surface p-5 shadow-sg-xs">
        <DataTable
          columns={columns}
          data={filtered}
          rowKey={(s) => s.id}
          emptyText="No staff match the selected filters."
        />
      </section>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Assign School Admin Or Staff"
        subtitle="Add a campus leader or staff member to a specific campus."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDrawerOpen(false)}>
              Cancel
            </Button>
            <Button id="sg-save-staff-btn" onClick={handleAssign}>
              Save Assignment
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="sg-stf-name"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Full Name
            </label>
            <input
              id="sg-stf-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="sg-modal-input"
              placeholder="e.g. Mr. Salman Tariq"
            />
          </div>
          <div>
            <label
              htmlFor="sg-stf-role"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Role
            </label>
            <select
              id="sg-stf-role"
              value={role}
              onChange={(e) => setRole(e.target.value as StaffRoleLabel)}
              className="sg-modal-input"
            >
              <option value="School Admin">School Admin</option>
              <option value="Accountant">Accountant</option>
              <option value="Teacher">Teacher</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="sg-stf-campus"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Assigned Campus
            </label>
            <select
              id="sg-stf-campus"
              value={campusId}
              onChange={(e) => setCampusId(e.target.value)}
              className="sg-modal-input"
            >
              {campusStats.map((c) => (
                <option key={c.campus_id} value={c.campus_id}>
                  {c.campusName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="sg-stf-email"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Email Address
            </label>
            <input
              id="sg-stf-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="sg-modal-input"
              placeholder="name@beacons.edu"
            />
          </div>
          <div>
            <label
              htmlFor="sg-stf-phone"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Phone Number
            </label>
            <input
              id="sg-stf-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="sg-modal-input"
              placeholder="+92 300 000 0000"
            />
          </div>
          <div>
            <label
              htmlFor="sg-stf-assign"
              className="mb-1.5 block text-[12.5px] font-semibold text-ink-2"
            >
              Assignment Note
            </label>
            <input
              id="sg-stf-assign"
              type="text"
              value={assignment}
              onChange={(e) => setAssignment(e.target.value)}
              className="sg-modal-input"
              placeholder="e.g. Campus Head · DHA"
            />
          </div>
        </div>
      </Drawer>
    </div>
  );
}
