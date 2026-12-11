import React from "react";
import type { Metadata } from "next";
import "@/styles/design.css";
import "@/styles/design-admin.css";
import "@/styles/theme-ilmchain.css";
import "@/styles/theme-ilmchain-admin.css";
import "@/styles/ilmchain-palette.css";
import { AdminProvider } from "@/lib/services/adminStore";
import { AdminUiProvider } from "@/components/admin/adminUi";
import { DesignShell } from "@/components/design/DesignShell";

export const metadata: Metadata = { title: "Ilmchain · School Admin" };

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminProvider>
      <AdminUiProvider>
        <DesignShell role="admin">{children}</DesignShell>
      </AdminUiProvider>
    </AdminProvider>
  );
}
