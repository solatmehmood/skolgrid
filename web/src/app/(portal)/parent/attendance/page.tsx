import { redirect } from "next/navigation";

/** Legacy route: the design has no page here ("attendance" content lives at /parent). */
export default function Page() {
  redirect("/parent");
}
