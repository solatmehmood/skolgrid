import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      mode: "mock",
      configured: false,
      user: null,
      profile: null,
      school: null,
    });
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({
      mode: "supabase",
      configured: true,
      user: null,
      profile: null,
      school: null,
    });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  let school = null;
  if (profile?.school_id) {
    const { data: sch } = await supabase
      .from("schools")
      .select(
        "id, slug, name, city, country, principal_email, plan, monthly_fee_pkr, student_limit, status, lockout_mode, accent_color, logo_url, assistant_name, enabled_roles, features, next_invoice_date, trial_ends_at, deleted_at, created_at, campuses(*)"
      )
      .eq("id", profile.school_id)
      .single();
    school = sch;
  }

  return NextResponse.json({
    mode: "supabase",
    configured: true,
    user: { id: user.id, email: user.email },
    profile,
    school,
  });
}
