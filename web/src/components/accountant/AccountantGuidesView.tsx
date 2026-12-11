"use client";

/**
 * Design guidesPage() for role accountant (P['ac-guides']). Reuses the shared guides port
 * (super-admin/SuperAdminGuidesView) with viewer "accountant": own-role guides only, no
 * Add / Edit / Remove (design guideMgr()), Accountant page head.
 */

import React from "react";
import { SuperAdminGuidesView } from "@/components/super-admin/SuperAdminGuidesView";
import { AcHead } from "@/components/accountant/acKit";
import { useAcView } from "@/components/accountant/acUi";

export function AccountantGuidesView() {
  const v = useAcView();
  return <SuperAdminGuidesView viewer="accountant" head={(sub) => <AcHead v={v} title="How To Use" sub={sub} />} />;
}
