import React from "react";
import { ROLE_NAV_ITEMS } from "@/lib/config/navigation";
import { UpcomingModuleView } from "@/components/shared/UpcomingModuleView";

export default async function TeacherSectionPlaceholder({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const href = `/teacher/${slug.join("/")}`;
  const nav = ROLE_NAV_ITEMS.teacher.find((i) => i.href === href);
  return (
    <UpcomingModuleView
      role="teacher"
      sectionTitle={nav?.label ?? "Teacher Module"}
    />
  );
}
