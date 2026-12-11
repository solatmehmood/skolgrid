"use client";

/** Design P['account-settings'] for role parent (canBrand only for group/admin): shared ExecutiveAccountView, Personal Profile card only. */

import React from "react";
import { ExecutiveAccountView } from "@/components/executive/ExecutiveAccountView";
import { PcHead } from "@/components/parent/pcKit";
import { usePcView } from "@/components/parent/pcUi";

export function ParentAccountView() {
  const v = usePcView();
  return <ExecutiveAccountView homeHref="/parent" roleLabel="Parent / Student" canBrand={false} head={(p) => <PcHead v={v} {...p} />} />;
}
