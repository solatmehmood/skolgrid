"use client";

/** Design P['account-settings'] for role teacher (canBrand only for group/admin): shared ExecutiveAccountView, Personal Profile card only. */

import React from "react";
import { ExecutiveAccountView } from "@/components/executive/ExecutiveAccountView";
import { TcHead } from "@/components/teacher/tcKit";
import { useTcView } from "@/components/teacher/tcUi";

export function TeacherAccountView() {
  const v = useTcView();
  return <ExecutiveAccountView homeHref="/teacher" roleLabel="Teacher" canBrand={false} head={(p) => <TcHead v={v} {...p} />} />;
}
