import {
  apiError,
  apiOk,
  isValidIsoDate,
  parseJsonBody,
  requireApiAuth,
} from "@/lib/supabase/apiGuard";

const ALLOWED_EXPENSE_STATUSES = new Set(["Paid", "Pending"]);
const ALLOWED_ASSET_CONDITIONS = new Set(["Good", "Needs Repair"]);

export async function GET(request: Request) {
  const guard = await requireApiAuth({
    allowedRoles: ["admin", "accountant", "group"],
    allowMockRead: true,
  });
  if (!guard.ok) return guard.response;

  const url = new URL(request.url);
  const monthFilter = url.searchParams.get("month");
  const campusFilter = url.searchParams.get("campusId");

  if (guard.mode === "mock") {
    let expenses = [
      {
        id: "exp-1",
        expense_month: "2026-12",
        expense_date: "2026-12-03",
        category: "Utilities",
        title: "LESCO Electricity Bill",
        amount_pkr: 64500,
        status: "Paid",
      },
    ];
    if (monthFilter) expenses = expenses.filter((e) => e.expense_month === monthFilter);
    return apiOk({
      mode: "mock",
      expenses,
      assets: [
        {
          id: "ast-1",
          name: "Dell OptiPlex Lab PCs",
          category: "IT & Labs",
          qty: 24,
          value_pkr: 1440000,
          condition: "Good",
        },
      ],
    });
  }

  const schoolId = guard.profile.school_id;
  if (!schoolId) return apiError("No school scope assigned.", 400);

  let expQuery = guard.supabase
    .from("expenses")
    .select("*")
    .eq("school_id", schoolId)
    .order("expense_date", { ascending: false });

  if (guard.profile.role === "group") {
    if (campusFilter) expQuery = expQuery.eq("campus_id", campusFilter);
  } else {
    if (!guard.profile.campus_id) return apiError("Campus scope missing.", 403);
    expQuery = expQuery.eq("campus_id", guard.profile.campus_id);
  }

  if (monthFilter) expQuery = expQuery.eq("expense_month", monthFilter);

  const expRes = await expQuery;
  if (expRes.error) return apiError(expRes.error.message, 500);

  // Accountant cannot access assets per RLS (admin & group only)
  if (guard.profile.role === "accountant") {
    return apiOk({ mode: "supabase", expenses: expRes.data ?? [], assets: [] });
  }

  let assetQuery = guard.supabase
    .from("assets")
    .select("*")
    .eq("school_id", schoolId)
    .order("created_at", { ascending: false });

  if (guard.profile.role === "group") {
    if (campusFilter) assetQuery = assetQuery.eq("campus_id", campusFilter);
  } else if (guard.profile.campus_id) {
    assetQuery = assetQuery.eq("campus_id", guard.profile.campus_id);
  }

  const assetRes = await assetQuery;
  if (assetRes.error) return apiError(assetRes.error.message, 500);

  return apiOk({
    mode: "supabase",
    expenses: expRes.data ?? [],
    assets: assetRes.data ?? [],
  });
}

interface CreateExpenseOrAssetPayload {
  kind?: "expense" | "asset";
  // Expense fields
  expense_month?: string;
  month?: string;
  expense_date?: string;
  category?: string;
  title?: string;
  amount_pkr?: number;
  status?: "Paid" | "Pending";
  // Asset fields
  name?: string;
  qty?: number;
  value_pkr?: number;
  condition?: "Good" | "Needs Repair";
}

export async function POST(request: Request) {
  const guard = await requireApiAuth({
    allowedRoles: ["admin", "accountant"],
    allowMockRead: false,
    requireWritable: true,
  });
  if (!guard.ok) return guard.response;

  const schoolId = guard.profile.school_id;
  const campusId = guard.profile.campus_id;
  if (!schoolId || !campusId) return apiError("Campus scope missing.", 403);

  const body = await parseJsonBody<CreateExpenseOrAssetPayload>(request);
  if (!body || (body.kind !== "expense" && body.kind !== "asset")) {
    return apiError("kind must be 'expense' or 'asset'.", 400);
  }

  if (body.kind === "asset") {
    if (guard.profile.role !== "admin") {
      return apiError("Only School Admin can create campus assets.", 403);
    }
    const name = body.name?.trim() ?? "";
    const category = body.category?.trim() ?? "";
    const qty = Number(body.qty ?? 1);
    const valuePKR = Number(body.value_pkr ?? 0);
    const condition = body.condition ?? "Good";

    if (!name || !category) return apiError("Asset name and category are required.", 400);
    if (!Number.isInteger(qty) || qty < 1) return apiError("qty must be an integer >= 1.", 400);
    if (!Number.isFinite(valuePKR) || valuePKR < 0) return apiError("value_pkr cannot be negative.", 400);
    if (!ALLOWED_ASSET_CONDITIONS.has(condition)) {
      return apiError("Invalid asset condition.", 400);
    }

    const { data, error } = await guard.supabase
      .from("assets")
      .insert({
        school_id: schoolId,
        campus_id: campusId,
        name: name.slice(0, 120),
        category: category.slice(0, 60),
        qty,
        value_pkr: Math.round(valuePKR),
        condition,
      })
      .select()
      .single();

    if (error) return apiError(error.message, 500);
    return apiOk({ asset: data }, 201);
  }

  // Expense creation
  const title = body.title?.trim() ?? "";
  const category = body.category?.trim() ?? "";
  const amountPKR = Number(body.amount_pkr ?? 0);
  const status = body.status ?? "Paid";
  const expenseDate = body.expense_date?.trim() || new Date().toISOString().slice(0, 10);
  const expenseMonth =
    body.expense_month?.trim() || body.month?.trim() || expenseDate.slice(0, 7);

  if (!title || !category) return apiError("Expense title and category are required.", 400);
  if (!Number.isFinite(amountPKR) || amountPKR <= 0) {
    return apiError("amount_pkr must be a positive number.", 400);
  }
  if (!ALLOWED_EXPENSE_STATUSES.has(status)) return apiError("Invalid expense status.", 400);
  if (!isValidIsoDate(expenseDate)) return apiError("expense_date must be YYYY-MM-DD.", 400);
  if (!/^\d{4}-\d{2}$/.test(expenseMonth)) return apiError("expense_month must be YYYY-MM.", 400);

  const { data: session, error: sessErr } = await guard.supabase
    .from("academic_sessions")
    .select("id")
    .eq("school_id", schoolId)
    .eq("is_default", true)
    .limit(1)
    .single();

  if (sessErr || !session) {
    return apiError("Active academic session not found.", 400);
  }

  const { data, error } = await guard.supabase
    .from("expenses")
    .insert({
      school_id: schoolId,
      campus_id: campusId,
      session_id: session.id,
      expense_month: expenseMonth,
      expense_date: expenseDate,
      category: category.slice(0, 60),
      title: title.slice(0, 140),
      amount_pkr: Math.round(amountPKR),
      status,
    })
    .select()
    .single();

  if (error) return apiError(error.message, 500);
  return apiOk({ expense: data }, 201);
}

export async function DELETE(request: Request) {
  const guard = await requireApiAuth({
    allowedRoles: ["admin", "accountant"],
    allowMockRead: false,
    requireWritable: true,
  });
  if (!guard.ok) return guard.response;

  const schoolId = guard.profile.school_id;
  const campusId = guard.profile.campus_id;
  if (!schoolId || !campusId) return apiError("Campus scope missing.", 403);

  const url = new URL(request.url);
  const kind = url.searchParams.get("kind");
  const id = url.searchParams.get("id");

  if (!id || (kind !== "expense" && kind !== "asset")) {
    return apiError("Query params kind ('expense'|'asset') and id are required.", 400);
  }

  if (kind === "asset" && guard.profile.role !== "admin") {
    return apiError("Only School Admin can delete campus assets.", 403);
  }

  const table = kind === "asset" ? "assets" : "expenses";
  const { error } = await guard.supabase
    .from(table)
    .delete()
    .eq("id", id)
    .eq("school_id", schoolId)
    .eq("campus_id", campusId);

  if (error) return apiError(error.message, 500);
  return apiOk({ deleted: true, kind, id });
}
