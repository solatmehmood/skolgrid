import { redirect } from "next/navigation";

/** Legacy route: the design has no page here ("feedback" content lives at /parent/complaints). */
export default function Page() {
  redirect("/parent/complaints");
}
