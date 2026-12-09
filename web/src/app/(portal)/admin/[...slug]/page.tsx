import React from "react";
import { ROLE_NAV_ITEMS } from "@/lib/config/navigation";
import { UpcomingModuleView } from "@/components/shared/UpcomingModuleView";

export default async function AdminSectionPlaceholder({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const href = `/admin/${slug.join("/")}`;
  const nav = ROLE_NAV_ITEMS.admin.find((i) => i.href === href);
  return (
    <UpcomingModuleView
      role="admin"
      sectionTitle={nav?.label ?? "School Admin Module"}
    />
  );
}
