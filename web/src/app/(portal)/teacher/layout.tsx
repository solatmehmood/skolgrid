import React from "react";
import { TeacherProvider } from "@/lib/services/teacherStore";

export default function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <TeacherProvider>{children}</TeacherProvider>;
}
