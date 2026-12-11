export type NotificationChannel = "email" | "whatsapp";

export type NotificationEventType =
  | "credentials"
  | "fee_voucher"
  | "payment_receipt"
  | "overdue_reminder"
  | "meeting_link"
  | "event_notice"
  | "absence_alert";

export const ALLOWED_NOTIFICATION_EVENTS = new Set<NotificationEventType>([
  "credentials",
  "fee_voucher",
  "payment_receipt",
  "overdue_reminder",
  "meeting_link",
  "event_notice",
  "absence_alert",
]);

export interface SchoolWhatsAppConfig {
  enabled?: boolean;
  phone_number_id?: string | null;
  business_account_id?: string | null;
  access_token?: string | null;
}

export interface RenderedNotification {
  subject: string;
  text: string;
  html: string;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function str(payload: Record<string, unknown>, key: string, fallback = ""): string {
  const val = payload[key];
  return typeof val === "string" || typeof val === "number"
    ? String(val).trim()
    : fallback;
}

/**
 * Normalizes a Pakistani or international phone string into E.164 digits-only
 * suitable for Meta WhatsApp Cloud API and `https://wa.me/<digits>`.
 */
export function normalizeWhatsAppPhone(raw: string): string | null {
  const digits = raw.replace(/[^\d]/g, "");
  if (digits.length < 10 || digits.length > 15) return null;
  // Convert local Pakistani 03xxxxxxxxx to 923xxxxxxxxx
  if (digits.startsWith("03") && digits.length === 11) {
    return `92${digits.slice(1)}`;
  }
  return digits;
}

export function buildWaMeFallbackUrl(phone: string, text: string): string | null {
  const normalized = normalizeWhatsAppPhone(phone);
  if (!normalized) return null;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

/**
 * Redacts sensitive fields (e.g. one-time passwords, tokens) before persisting
 * payload metadata in `notification_logs`.
 */
export function redactPayloadForLog(
  payload: Record<string, unknown>
): Record<string, unknown> {
  const safe: Record<string, unknown> = {};
  const SENSITIVE_KEYS = new Set([
    "tempPassword",
    "temp_password",
    "password",
    "access_token",
    "accessToken",
    "token",
  ]);
  for (const [k, v] of Object.entries(payload)) {
    safe[k] = SENSITIVE_KEYS.has(k) ? "[REDACTED]" : v;
  }
  return safe;
}

export function renderNotificationTemplate(
  eventType: NotificationEventType,
  schoolName: string,
  payload: Record<string, unknown>
): RenderedNotification {
  const safeSchool = schoolName || "Ilmchain School";
  let subject = "";
  let text = "";

  switch (eventType) {
    case "credentials": {
      const name = str(payload, "recipientName", "User");
      const role = str(payload, "roleLabel", "Member");
      const loginUrl = str(payload, "loginUrl", "https://ilmchain.com/login");
      const email = str(payload, "email");
      const tempPassword = str(payload, "tempPassword", "(set via portal)");
      subject = `Welcome to ${safeSchool} — Your Ilmchain Login Credentials`;
      text = `Assalam-o-Alaikum ${name},\nYour ${role} account for ${safeSchool} is ready.\nLogin URL: ${loginUrl}\nEmail: ${email}\nTemporary Password: ${tempPassword}\nPlease change your password on first login.`;
      break;
    }
    case "fee_voucher": {
      const student = str(payload, "studentName", "Student");
      const month = str(payload, "billingMonth", "Current Month");
      const amount = str(payload, "amountPKR", "0");
      const dueDate = str(payload, "dueDate", "—");
      const challanNo = str(payload, "challanNo", "");
      subject = `Fee Challan Issued (${month}) — ${student}`;
      text = `${safeSchool}: Monthly fee challan ${challanNo} for ${student} (${month}) is PKR ${amount}. Due date: ${dueDate}.`;
      break;
    }
    case "payment_receipt": {
      const student = str(payload, "studentName", "Student");
      const amount = str(payload, "amountPKR", "0");
      const receiptNo = str(payload, "receiptNo", "");
      const remaining = str(payload, "remainingPKR", "0");
      subject = `Fee Payment Receipt ${receiptNo} — ${student}`;
      text = `${safeSchool}: Payment of PKR ${amount} received for ${student} (Receipt ${receiptNo}). Remaining balance: PKR ${remaining}. Thank you!`;
      break;
    }
    case "overdue_reminder": {
      const student = str(payload, "studentName", "Student");
      const amount = str(payload, "amountPKR", "0");
      const dueDate = str(payload, "dueDate", "—");
      subject = `Fee Overdue Reminder — ${student}`;
      text = `${safeSchool}: Friendly reminder that fee balance of PKR ${amount} for ${student} was due on ${dueDate}. Please clear at your earliest convenience.`;
      break;
    }
    case "meeting_link": {
      const title = str(payload, "title", "Online Session");
      const date = str(payload, "date", "");
      const time = str(payload, "time", "");
      const platform = str(payload, "platform", "Zoom");
      const meetingUrl = str(payload, "meetingUrl", "");
      subject = `${platform} Link: ${title} (${date} ${time})`;
      text = `${safeSchool}: ${title} is scheduled on ${date} at ${time} via ${platform}.\nJoin link: ${meetingUrl}`;
      break;
    }
    case "event_notice": {
      const title = str(payload, "title", "School Notice");
      const summary = str(payload, "summary", "");
      const eventDate = str(payload, "eventDate", "");
      subject = `${safeSchool} Notice: ${title}`;
      text = `${safeSchool} — ${title}${eventDate ? ` (${eventDate})` : ""}\n${summary}`;
      break;
    }
    case "absence_alert": {
      const student = str(payload, "studentName", "Student");
      const attDate = str(payload, "date", new Date().toISOString().slice(0, 10));
      subject = `Attendance Alert: ${student} Marked Absent (${attDate})`;
      text = `${safeSchool}: Your child ${student} was marked Absent on ${attDate}. Please contact the campus office if this is unexpected.`;
      break;
    }
  }

  const html = `<div style="font-family:Inter,system-ui,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#0F172A;border:1px solid #E2E8F0;border-radius:12px">
    <div style="font-weight:700;font-size:16px;color:#162B4D;margin-bottom:12px">${escapeHtml(safeSchool)}</div>
    <p style="white-space:pre-line;line-height:1.6;margin:0;font-size:14px">${escapeHtml(text)}</p>
    <hr style="border:none;border-top:1px solid #E2E8F0;margin:20px 0 12px" />
    <div style="font-size:11px;color:#64748B">Sent via Ilmchain Campus Platform</div>
  </div>`;

  return { subject, text, html };
}

function parseFromAddress(raw: string): { name: string; email: string; formatted: string } {
  const trimmed = raw.trim().replace(/^["']|["']$/g, "");
  const match = trimmed.match(/^(.*?)\s*<([^>]+)>$/);
  if (match) {
    const name = match[1].trim() || "Ilmchain";
    const email = match[2].trim();
    return { name, email, formatted: `${name} <${email}>` };
  }
  return { name: "Ilmchain", email: trimmed || "no-reply@ilmchain.com", formatted: trimmed || "no-reply@ilmchain.com" };
}

export async function sendEmailNotification(params: {
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<{ status: "sent" | "queued" | "failed"; provider: string; error?: string }> {
  const fromParsed = parseFromAddress(
    process.env.NOTIFY_FROM_EMAIL?.trim() ||
      process.env.EMAIL_FROM?.trim() ||
      "Ilmchain <no-reply@ilmchain.com>"
  );
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const brevoKey = process.env.BREVO_API_KEY?.trim();

  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromParsed.formatted,
          to: [params.to],
          subject: params.subject,
          text: params.text,
          html: params.html,
        }),
      });
      if (!res.ok) {
        const msg = await res.text().catch(() => res.statusText);
        return { status: "failed", provider: "resend", error: msg.slice(0, 300) };
      }
      return { status: "sent", provider: "resend" };
    } catch (err) {
      return {
        status: "failed",
        provider: "resend",
        error: err instanceof Error ? err.message : "Email request failed",
      };
    }
  }

  if (brevoKey) {
    try {
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "api-key": brevoKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sender: { email: fromParsed.email, name: fromParsed.name },
          to: [{ email: params.to }],
          subject: params.subject,
          textContent: params.text,
          htmlContent: params.html,
        }),
      });
      if (!res.ok) {
        const msg = await res.text().catch(() => res.statusText);
        return { status: "failed", provider: "brevo", error: msg.slice(0, 300) };
      }
      return { status: "sent", provider: "brevo" };
    } catch (err) {
      return {
        status: "failed",
        provider: "brevo",
        error: err instanceof Error ? err.message : "Email request failed",
      };
    }
  }

  // Graceful unconfigured mode (no email provider API key yet)
  return { status: "queued", provider: "unconfigured" };
}

export async function sendWhatsAppNotification(params: {
  toPhone: string;
  text: string;
  config: SchoolWhatsAppConfig | null;
}): Promise<{
  status: "sent" | "queued" | "failed";
  provider: string;
  waMeFallbackUrl: string | null;
  error?: string;
}> {
  const normalizedPhone = normalizeWhatsAppPhone(params.toPhone);
  const waMeFallbackUrl = buildWaMeFallbackUrl(params.toPhone, params.text);

  if (!normalizedPhone) {
    return {
      status: "failed",
      provider: "validation",
      waMeFallbackUrl: null,
      error: "Invalid WhatsApp phone number (expected 10–15 digits).",
    };
  }

  const enabled = Boolean(params.config?.enabled);
  const phoneNumberId = params.config?.phone_number_id?.trim();
  const accessToken = params.config?.access_token?.trim();

  if (!enabled || !phoneNumberId || !accessToken) {
    // School has not plugged in Meta Cloud API keys yet -> 1-click wa.me fallback ready
    return {
      status: "queued",
      provider: "wa_me_fallback",
      waMeFallbackUrl,
    };
  }

  try {
    const res = await fetch(
      `https://graph.facebook.com/v20.0/${encodeURIComponent(phoneNumberId)}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: normalizedPhone,
          type: "text",
          text: { body: params.text },
        }),
      }
    );

    if (!res.ok) {
      const msg = await res.text().catch(() => res.statusText);
      return {
        status: "failed",
        provider: "meta_cloud_api",
        waMeFallbackUrl,
        error: msg.slice(0, 300),
      };
    }

    return {
      status: "sent",
      provider: "meta_cloud_api",
      waMeFallbackUrl,
    };
  } catch (err) {
    return {
      status: "failed",
      provider: "meta_cloud_api",
      waMeFallbackUrl,
      error: err instanceof Error ? err.message : "WhatsApp dispatch failed",
    };
  }
}
