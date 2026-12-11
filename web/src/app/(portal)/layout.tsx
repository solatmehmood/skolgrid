import React from "react";
import { PortalShell } from "@/components/layout/PortalShell";
import { SuperAdminProvider } from "@/lib/services/superAdminStore";

export default function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SuperAdminProvider>
      <PortalShell>{children}</PortalShell>
    </SuperAdminProvider>
  );
}
