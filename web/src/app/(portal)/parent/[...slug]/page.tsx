import React from "react";
import { ROLE_NAV_ITEMS } from "@/lib/config/navigation";
import { UpcomingModuleView } from "@/components/shared/UpcomingModuleView";

export default async function ParentSectionPlaceholder({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const href = `/parent/${slug.join("/")}`;
  const nav = ROLE_NAV_ITEMS.parent.find((i) => i.href === href);
  return (
    <UpcomingModuleView
      role="parent"
      sectionTitle={nav?.label ?? "Parent / Student Module"}
    />
  );
}
