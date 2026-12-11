import { redirect } from "next/navigation";

/** Legacy route: the design has no page here ("exams" content lives at /parent/tests). */
export default function Page() {
  redirect("/parent/tests");
}
