"use client";

/**
 * Design guidesPage() for role group (P['gp-guides']). Reuses the shared guides port
 * (super-admin/SuperAdminGuidesView) with viewer "group": own-role guides only, no
 * Add / Edit / Remove (design guideMgr()), group page head.
 */

import React from "react";
import { SuperAdminGuidesView } from "@/components/super-admin/SuperAdminGuidesView";
import { GpHead } from "@/components/executive/gpKit";

export function ExecutiveGuidesView() {
  return <SuperAdminGuidesView viewer="group" head={(sub) => <GpHead title="How To Use" sub={sub} />} />;
}
