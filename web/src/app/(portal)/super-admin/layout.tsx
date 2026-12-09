import React from "react";
import { SuperAdminProvider } from "@/lib/services/superAdminStore";

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SuperAdminProvider>{children}</SuperAdminProvider>;
}
