"use client";

import React, { use } from "react";
import { LoginCard, TenantNotFoundCard } from "@/components/auth/LoginCard";
import { useAuth } from "@/components/auth/AuthProvider";

export default function BrandedSchoolLoginPage({
  params,
}: {
  params: Promise<{ schoolSlug: string }>;
}) {
  const { schoolSlug } = use(params);
  const { getSchoolBySlug } = useAuth();
  const school = getSchoolBySlug(schoolSlug);

  if (!school) {
    return <TenantNotFoundCard slug={schoolSlug} />;
  }

  return (
    <LoginCard
      mode="school"
      school={school}
      defaultEmail={school.principalEmail}
    />
  );
}
