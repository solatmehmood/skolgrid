import {
  apiError,
  apiOk,
  parseJsonBody,
  requireApiAuth,
} from "@/lib/supabase/apiGuard";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { SchoolWhatsAppConfig } from "@/lib/services/notificationService";

export async function GET() {
  const guard = await requireApiAuth({
    allowedRoles: ["group", "admin"],
    allowMockRead: true,
  });
  if (!guard.ok) return guard.response;

  if (guard.mode === "mock") {
    return apiOk({
      mode: "mock",
      whatsappConfig: {
        enabled: false,
        phone_number_id: null,
        business_account_id: null,
        hasAccessToken: false,
      },
    });
  }

  const schoolId = guard.profile.school_id;
  if (!schoolId) return apiError("No school scope assigned.", 403);

  // Read via admin client after requireApiAuth() because schools.whatsapp_config is column-revoked from browser JWTs
  const adminClient = createSupabaseAdminClient();
  const { data: school, error } = await adminClient
    .from("schools")
    .select("whatsapp_config")
    .eq("id", schoolId)
    .single();

  if (error || !school) return apiError("School configuration not found.", 404);

  const cfg = (school.whatsapp_config as SchoolWhatsAppConfig) ?? {};
  // NEVER expose raw access_token back to client
  return apiOk({
    mode: "supabase",
    whatsappConfig: {
      enabled: Boolean(cfg.enabled),
      phone_number_id: cfg.phone_number_id ?? null,
      business_account_id: cfg.business_account_id ?? null,
      hasAccessToken: Boolean(cfg.access_token),
    },
  });
}

interface UpdateWhatsAppConfigPayload {
  enabled?: boolean;
  phone_number_id?: string | null;
  business_account_id?: string | null;
  access_token?: string | null;
}

export async function PATCH(request: Request) {
  const guard = await requireApiAuth({
    allowedRoles: ["group", "admin"],
    allowMockRead: false,
    requireWritable: true,
  });
  if (!guard.ok) return guard.response;

  const schoolId = guard.profile.school_id;
  if (!schoolId) return apiError("No school scope assigned.", 403);

  const body = await parseJsonBody<UpdateWhatsAppConfigPayload>(request);
  if (!body) return apiError("Invalid JSON payload.", 400);

  const adminClient = createSupabaseAdminClient();
  const { data: school, error: fetchErr } = await adminClient
    .from("schools")
    .select("whatsapp_config")
    .eq("id", schoolId)
    .single();

  if (fetchErr || !school) return apiError("School not found.", 404);

  const existing = (school.whatsapp_config as SchoolWhatsAppConfig) ?? {};
  const nextEnabled =
    typeof body.enabled === "boolean" ? body.enabled : Boolean(existing.enabled);
  const nextPhoneNumberId =
    body.phone_number_id === null
      ? null
      : typeof body.phone_number_id === "string"
      ? body.phone_number_id.trim() || null
      : body.phone_number_id !== undefined
      ? "__INVALID__"
      : existing.phone_number_id ?? null;
  const nextBusinessAccountId =
    body.business_account_id === null
      ? null
      : typeof body.business_account_id === "string"
      ? body.business_account_id.trim() || null
      : body.business_account_id !== undefined
      ? "__INVALID__"
      : existing.business_account_id ?? null;
  const nextAccessToken =
    body.access_token === null
      ? null
      : typeof body.access_token === "string"
      ? body.access_token.trim() || null
      : body.access_token !== undefined
      ? "__INVALID__"
      : existing.access_token ?? null;

  if (
    nextPhoneNumberId === "__INVALID__" ||
    nextBusinessAccountId === "__INVALID__" ||
    nextAccessToken === "__INVALID__"
  ) {
    return apiError(
      "phone_number_id, business_account_id, and access_token must be strings or null.",
      400
    );
  }

  if (nextPhoneNumberId && !/^\d{5,30}$/.test(nextPhoneNumberId)) {
    return apiError("phone_number_id must be a numeric Meta WhatsApp Phone Number ID.", 400);
  }
  if (nextEnabled && (!nextPhoneNumberId || !nextAccessToken)) {
    return apiError(
      "phone_number_id and access_token are required to enable Meta WhatsApp Cloud API.",
      400
    );
  }

  const nextConfig: SchoolWhatsAppConfig = {
    enabled: nextEnabled,
    phone_number_id: nextPhoneNumberId,
    business_account_id: nextBusinessAccountId,
    access_token: nextAccessToken,
  };

  const { error: upErr } = await adminClient
    .from("schools")
    .update({ whatsapp_config: nextConfig, updated_at: new Date().toISOString() })
    .eq("id", schoolId);

  if (upErr) return apiError(upErr.message, 500);

  return apiOk({
    whatsappConfig: {
      enabled: nextConfig.enabled,
      phone_number_id: nextConfig.phone_number_id,
      business_account_id: nextConfig.business_account_id,
      hasAccessToken: Boolean(nextConfig.access_token),
    },
  });
}
