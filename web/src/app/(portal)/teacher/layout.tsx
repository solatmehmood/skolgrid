import React from "react";
import type { Metadata } from "next";
import "@/styles/design.css";
import "@/styles/design-teacher.css";
import "@/styles/theme-ilmchain.css";
import "@/styles/theme-ilmchain-teacher.css";
import "@/styles/ilmchain-palette.css";
import { TeacherProvider } from "@/lib/services/teacherStore";
import { TeacherUiProvider } from "@/components/teacher/tcUi";
import { DesignShell } from "@/components/design/DesignShell";

export const metadata: Metadata = { title: "Ilmchain · Teacher" };

export default function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <TeacherProvider>
      <TeacherUiProvider>
        <DesignShell role="teacher">{children}</DesignShell>
      </TeacherUiProvider>
    </TeacherProvider>
  );
}
