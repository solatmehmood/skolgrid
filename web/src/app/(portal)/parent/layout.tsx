import React from "react";
import { ParentProvider } from "@/lib/services/parentStore";

export default function ParentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ParentProvider>{children}</ParentProvider>;
}
