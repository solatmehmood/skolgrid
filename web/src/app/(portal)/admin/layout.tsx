import React from "react";
import { AdminProvider } from "@/lib/services/adminStore";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminProvider>{children}</AdminProvider>;
}
