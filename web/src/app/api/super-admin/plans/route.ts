import {
  apiError,
  apiOk,
  asTrimmedString,
  parseJsonBody,
  requireApiAuth,
} from "@/lib/supabase/apiGuard";

const ALLOWED_TIERS = new Set(["Starter", "Growth", "Enterprise"]);

const MOCK_PLAN_CONFIGS = [
  {
    tier: "Starter",
    monthly_fee_pkr: 15000,
    student_limit: 300,
    campus_limit: 1,
    tagline: "Essential digital attendance, fees, and diary for single-campus schools.",
    highlights: ["Up to 300 students", "Single campus", "Fee challans & attendance"],
  },
  {
    tier: "Growth",
    monthly_fee_pkr: 32000,
    student_limit: 800,
    campus_limit: 5,
    tagline: "Multi-campus academics, online classes, fee concessions, and parent portal.",
    highlights: ["Up to 800 students", "Up to 5 campuses", "Full parent portal & diary"],
  },
  {
    tier: "Enterprise",
    monthly_fee_pkr: 65000,
    student_limit: null,
    campus_limit: null,
    tagline: "Full group governance, Executive Principal analytics, and unlimited campuses.",
    highlights: ["Unlimited students", "Unlimited campuses", "Executive Principal suite"],
  },
];

export async function GET() {
  const guard = await requireApiAuth({
    allowedRoles: ["superadmin"],
    allowMockRead: true,
  });
  if (!guard.ok) return guard.response;

  if (guard.mode === "mock") {
    return apiOk({ mode: "mock", plans: MOCK_PLAN_CONFIGS });
  }

  const { data, error } = await guard.supabase
    .from("plan_configs")
    .select("tier, monthly_fee_pkr, student_limit, campus_limit, tagline, highlights, updated_at")
    .order("monthly_fee_pkr", { ascending: true });

  if (error) return apiError(error.message, 500);
  return apiOk({ mode: "supabase", plans: data ?? [] });
}

interface UpdatePlanPayload {
  tier?: unknown;
  plan?: unknown;
  monthly_fee_pkr?: unknown;
  monthly_price_pkr?: unknown;
  student_limit?: unknown;
  campus_limit?: unknown;
  tagline?: unknown;
  highlights?: unknown;
}

export async function PATCH(request: Request) {
  const guard = await requireApiAuth({
    allowedRoles: ["superadmin"],
    allowMockRead: false,
  });
  if (!guard.ok) return guard.response;

  const body = await parseJsonBody<UpdatePlanPayload>(request);
  const tier = asTrimmedString(body?.tier ?? body?.plan);
  if (!body || !ALLOWED_TIERS.has(tier)) {
    return apiError("Valid tier (Starter, Growth, Enterprise) is required.", 400);
  }

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };

  const rawFee =
    body.monthly_fee_pkr !== undefined
      ? body.monthly_fee_pkr
      : body.monthly_price_pkr;
  if (rawFee !== undefined) {
    const price = Number(rawFee);
    if (!Number.isFinite(price) || price < 0) {
      return apiError("Monthly fee (PKR) must be a non-negative number.", 400);
    }
    patch.monthly_fee_pkr = Math.round(price);
  }

  if (body.student_limit !== undefined) {
    if (body.student_limit === null) {
      patch.student_limit = null;
    } else {
      const limit = Number(body.student_limit);
      if (!Number.isInteger(limit) || limit < 1) {
        return apiError("student_limit must be a positive integer or null.", 400);
      }
      patch.student_limit = limit;
    }
  }

  if (body.campus_limit !== undefined) {
    if (body.campus_limit === null) {
      patch.campus_limit = null;
    } else {
      const limit = Number(body.campus_limit);
      if (!Number.isInteger(limit) || limit < 1) {
        return apiError("campus_limit must be a positive integer or null.", 400);
      }
      patch.campus_limit = limit;
    }
  }

  if (typeof body.tagline === "string") {
    patch.tagline = body.tagline.trim().slice(0, 240);
  }

  if (body.highlights !== undefined) {
    if (!Array.isArray(body.highlights)) {
      return apiError("highlights must be an array of strings.", 400);
    }
    patch.highlights = body.highlights
      .filter((h): h is string => typeof h === "string" && h.trim().length > 0)
      .map((h) => h.trim().slice(0, 120));
  }

  const { data, error } = await guard.supabase
    .from("plan_configs")
    .update(patch)
    .eq("tier", tier)
    .select("tier, monthly_fee_pkr, student_limit, campus_limit, tagline, highlights, updated_at")
    .single();

  if (error) return apiError(error.message, 500);
  return apiOk({ plan: data });
}
