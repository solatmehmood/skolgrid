"use client";

/** Design P['account-settings'] for role accountant (no canBrand): shared ExecutiveAccountView, Personal Profile card only. */

import React from "react";
import { ExecutiveAccountView } from "@/components/executive/ExecutiveAccountView";
import { AcHead } from "@/components/accountant/acKit";
import { useAcView } from "@/components/accountant/acUi";

export function AccountantAccountView() {
  const v = useAcView();
  return <ExecutiveAccountView homeHref="/accountant" roleLabel="Accountant" canBrand={false} head={(p) => <AcHead v={v} {...p} />} />;
}
