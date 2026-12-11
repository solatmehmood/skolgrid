"use client";

import React from "react";
import { LoginCard } from "@/components/auth/LoginCard";

export default function SuperAdminLoginPage() {
  return <LoginCard mode="superadmin" defaultEmail="owner@ilmchain.com" />;
}
