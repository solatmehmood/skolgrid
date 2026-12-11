"use client";

/**
 * Design guidesPage() for role admin (P['ad-guides']). Reuses the shared guides port
 * (super-admin/SuperAdminGuidesView) with viewer "admin": own-role guides only, no
 * Add / Edit / Remove (design guideMgr()), School Admin page head.
 */

import React from "react";
import { SuperAdminGuidesView } from "@/components/super-admin/SuperAdminGuidesView";
import { AdHead } from "@/components/admin/adKit";
import { useAdminView } from "@/components/admin/adminUi";

export function AdminGuidesView() {
  const v = useAdminView();
  return <SuperAdminGuidesView viewer="admin" head={(sub) => <AdHead school={v.school} campus={v.campusName} title="How To Use" sub={sub} />} />;
}
