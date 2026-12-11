"use client";

/** Design P['account-settings'] for role admin (canBrand): shared ExecutiveAccountView with the School Admin head. */

import React from "react";
import { ExecutiveAccountView } from "@/components/executive/ExecutiveAccountView";
import { AdHead } from "@/components/admin/adKit";
import { useAdminView } from "@/components/admin/adminUi";

export function AdminAccountView() {
  const v = useAdminView();
  return <ExecutiveAccountView homeHref="/admin" roleLabel="School Admin" head={(p) => <AdHead school={v.school} campus={v.campusName} {...p} />} />;
}
