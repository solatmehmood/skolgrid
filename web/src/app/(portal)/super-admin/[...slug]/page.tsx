import React from "react";
import { ROLE_NAV_ITEMS } from "@/lib/config/navigation";
import { UpcomingModuleView } from "@/components/shared/UpcomingModuleView";

export default async function SuperAdminSectionPlaceholder({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const href = `/super-admin/${slug.join("/")}`;
  const nav = ROLE_NAV_ITEMS.superadmin.find((i) => i.href === href);
  return (
    <UpcomingModuleView
      role="superadmin"
      sectionTitle={nav?.label ?? "Super Admin Module"}
    />
  );
}
