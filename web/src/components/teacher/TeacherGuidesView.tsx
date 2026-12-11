"use client";

/**
 * Design guidesPage() for role teacher (P['t-guides']). Reuses the shared guides port
 * (super-admin/SuperAdminGuidesView) with viewer "teacher": own-role guides only, no
 * Add / Edit / Remove (design guideMgr()), Teacher page head.
 */

import React from "react";
import { SuperAdminGuidesView } from "@/components/super-admin/SuperAdminGuidesView";
import { TcHead } from "@/components/teacher/tcKit";
import { useTcView } from "@/components/teacher/tcUi";

export function TeacherGuidesView() {
  const v = useTcView();
  return <SuperAdminGuidesView viewer="teacher" head={(sub) => <TcHead v={v} title="How To Use" sub={sub} />} />;
}
