import {
  apiError,
  apiOk,
  asTrimmedString,
  isValidIsoDate,
  parseJsonBody,
  requireApiAuth,
} from "@/lib/supabase/apiGuard";

const ALLOWED_PLANS = new Set(["Starter", "Growth", "Enterprise"]);
const ALLOWED_STATUSES = new Set(["Active", "Trial", "Grace", "Locked"]);
const ALLOWED_LOCKOUT_MODES = new Set(["blur", "force_signout"]);

const SCHOOL_SAFE_COLUMNS =
  "id, slug, name, city, country, principal_email, plan, monthly_fee_pkr, student_limit, status, lockout_mode, accent_color, logo_url, assistant_name, enabled_roles, features, next_invoice_date, trial_ends_at, deleted_at, delete_reason, created_at, updated_at";

interface UpdateSchoolPayload {
  name?: unknown;
  city?: unknown;
  plan?: unknown;
  status?: unknown;
  student_limit?: unknown;
  monthly_fee_pkr?: unknown;
  monthly_price_pkr?: unknown;
  lockout_mode?: unknown;
  assistant_name?: unknown;
  features?: unknown;
  enabled_roles?: unknown;
  next_invoice_date?: unknown;
  trial_ends_at?: unknown;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireApiAuth({
    allowedRoles: ["superadmin"],
    allowMockRead: false,
  });
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  if (!id) return apiError("School ID is required.", 400);

  const body = await parseJsonBody<UpdateSchoolPayload>(request);
  if (!body) return apiError("Invalid JSON payload.", 400);

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };

  const name = asTrimmedString(body.name);
  if (name) patch.name = name.slice(0, 120);

  const city = asTrimmedString(body.city);
  if (city) patch.city = city.slice(0, 80);

  if (body.plan !== undefined) {
    const plan = asTrimmedString(body.plan);
    if (!ALLOWED_PLANS.has(plan)) return apiError("Invalid plan.", 400);
    patch.plan = plan;
  }

  if (body.status !== undefined) {
    const status = asTrimmedString(body.status);
    if (!ALLOWED_STATUSES.has(status)) return apiError("Invalid status.", 400);
    patch.status = status;
  }

  if (body.student_limit !== undefined) {
    if (body.student_limit === null) {
      patch.student_limit = null;
    } else {
      const lim = Number(body.student_limit);
      if (!Number.isInteger(lim) || lim < 1) {
        return apiError("student_limit must be a positive integer or null.", 400);
      }
      patch.student_limit = lim;
    }
  }

  const rawFee =
    body.monthly_fee_pkr !== undefined
      ? body.monthly_fee_pkr
      : body.monthly_price_pkr;
  if (rawFee !== undefined) {
    const price = Number(rawFee);
    if (!Number.isFinite(price) || price < 0) {
      return apiError("monthly_fee_pkr cannot be negative.", 400);
    }
    patch.monthly_fee_pkr = Math.round(price);
  }

  if (body.lockout_mode !== undefined) {
    const mode = asTrimmedString(body.lockout_mode);
    if (!ALLOWED_LOCKOUT_MODES.has(mode)) return apiError("Invalid lockout_mode.", 400);
    patch.lockout_mode = mode;
  }

  const assistantName = asTrimmedString(body.assistant_name);
  if (assistantName) {
    patch.assistant_name = assistantName.slice(0, 40);
  }

  if (body.features && typeof body.features === "object" && !Array.isArray(body.features)) {
    patch.features = body.features;
  }

  if (
    body.enabled_roles &&
    typeof body.enabled_roles === "object" &&
    !Array.isArray(body.enabled_roles)
  ) {
    patch.enabled_roles = body.enabled_roles;
  }

  if (body.next_invoice_date !== undefined) {
    if (!isValidIsoDate(body.next_invoice_date)) {
      return apiError("next_invoice_date must be YYYY-MM-DD.", 400);
    }
    patch.next_invoice_date = body.next_invoice_date;
  }

  if (body.trial_ends_at !== undefined) {
    if (body.trial_ends_at !== null && !isValidIsoDate(body.trial_ends_at)) {
      return apiError("trial_ends_at must be YYYY-MM-DD or null.", 400);
    }
    patch.trial_ends_at = body.trial_ends_at;
  }

  if (Object.keys(patch).length <= 1) {
    return apiError("No valid fields provided to update.", 400);
  }

  const { data, error } = await guard.supabase
    .from("schools")
    .update(patch)
    .eq("id", id)
    .select(SCHOOL_SAFE_COLUMNS)
    .single();

  if (error) {
    if (error.code === "PGRST116") return apiError("School not found.", 404);
    return apiError(error.message, 500);
  }
  return apiOk({ school: data });
}

// POST /api/super-admin/schools/[id] with { action: "restore" } restores a soft-deleted school
export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireApiAuth({
    allowedRoles: ["superadmin"],
    allowMockRead: false,
  });
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  const body = await parseJsonBody<{ action?: unknown }>(request);
  if (asTrimmedString(body?.action) !== "restore") {
    return apiError("Unsupported action. Expected { action: 'restore' }.", 400);
  }

  const { data, error } = await guard.supabase
    .from("schools")
    .update({ deleted_at: null, delete_reason: null, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select(SCHOOL_SAFE_COLUMNS)
    .single();

  if (error) {
    if (error.code === "PGRST116") return apiError("School not found.", 404);
    return apiError(error.message, 500);
  }
  return apiOk({ school: data, restored: true });
}

// DELETE /api/super-admin/schools/[id] — requires exact confirmName match (SA-MOD-14)
export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireApiAuth({
    allowedRoles: ["superadmin"],
    allowMockRead: false,
  });
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  const url = new URL(request.url);
  const permanent = url.searchParams.get("permanent") === "true";

  const body = await parseJsonBody<{ confirmName?: unknown; reason?: unknown }>(request);
  const confirmName = asTrimmedString(body?.confirmName);
  const reason = asTrimmedString(body?.reason).slice(0, 240) || null;

  const { data: school, error: fetchErr } = await guard.supabase
    .from("schools")
    .select("id, name, deleted_at")
    .eq("id", id)
    .single();

  if (fetchErr || !school) {
    return apiError("School not found.", 404);
  }

  if (confirmName !== school.name) {
    return apiError(
      "Confirmation failed: confirmName must exactly match the school name.",
      400
    );
  }

  if (permanent) {
    if (!school.deleted_at) {
      return apiError(
        "School must be soft-deleted before permanent deletion.",
        400
      );
    }
    const { error: delErr } = await guard.supabase
      .from("schools")
      .delete()
      .eq("id", id);
    if (delErr) return apiError(delErr.message, 500);
    return apiOk({ deleted: true, permanent: true });
  }

  const { data: softDeleted, error: softErr } = await guard.supabase
    .from("schools")
    .update({
      deleted_at: new Date().toISOString(),
      delete_reason: reason,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select(SCHOOL_SAFE_COLUMNS)
    .single();

  if (softErr) return apiError(softErr.message, 500);
  return apiOk({ school: softDeleted, deleted: true, permanent: false });
}
