"use client";

import React from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { ROLE_LABELS } from "@/lib/services/authService";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

/** Breadcrumb pill derived from the signed-in user's scope (school · campus · role). */
export function ScopeBreadcrumbs() {
  const { session, activeSchool } = useAuth();
  if (!session) return null;
  const role = session.user.role;
  if (role === "superadmin") {
    return <Breadcrumbs items={["Ilmchain Platform", "Super Admin"]} />;
  }
  const campus = session.user.campus_id
    ? activeSchool?.campuses.find((c) => c.id === session.user.campus_id)?.name ?? "Campus"
    : "All Campuses";
  return (
    <Breadcrumbs
      items={[activeSchool?.name ?? "School", campus, ROLE_LABELS[role]]}
    />
  );
}
