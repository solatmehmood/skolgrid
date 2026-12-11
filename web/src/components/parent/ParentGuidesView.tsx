"use client";

/**
 * Design guidesPage() for role parent (P['p-guides']). Reuses the shared guides port
 * (super-admin/SuperAdminGuidesView) with viewer "parent": own-role guides only, no Add / Edit / Remove.
 */

import React from "react";
import { SuperAdminGuidesView } from "@/components/super-admin/SuperAdminGuidesView";
import { PcHead } from "@/components/parent/pcKit";
import { usePcView } from "@/components/parent/pcUi";

export function ParentGuidesView() {
  const v = usePcView();
  return <SuperAdminGuidesView viewer="parent" head={(sub) => <PcHead v={v} title="How To Use" sub={sub} />} />;
}
