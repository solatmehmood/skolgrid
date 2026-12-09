import React from "react";
import { AccountantProvider } from "@/lib/services/accountantStore";

export default function AccountantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AccountantProvider>{children}</AccountantProvider>;
}
