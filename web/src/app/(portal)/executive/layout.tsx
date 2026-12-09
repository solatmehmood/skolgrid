import React from "react";
import { ExecutiveProvider } from "@/lib/services/executiveStore";

export default function ExecutiveLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ExecutiveProvider>{children}</ExecutiveProvider>;
}
