import { apiError, apiOk, requireApiAuth } from "@/lib/supabase/apiGuard";
import { MOCK_SCHOOLS, MOCK_STUDENTS } from "@/lib/services/mockData";

export async function GET() {
  const guard = await requireApiAuth({
    allowedRoles: ["group"],
    allowMockRead: true,
  });
  if (!guard.ok) return guard.response;

  if (guard.mode === "mock") {
    const school = MOCK_SCHOOLS[0];
    return apiOk({
      mode: "mock",
      school: {
        id: school.id,
        name: school.name,
        slug: school.slug,
        plan: school.plan,
        status: school.status,
      },
      summary: {
        totalCampuses: school.campuses.length,
        totalStudents: MOCK_STUDENTS.length,
        totalStaff: 24,
        openIssues: 2,
      },
      campuses: school.campuses,
    });
  }

  const schoolId = guard.profile.school_id;
  if (!schoolId) {
    return apiError("No school scope assigned to this account.", 400);
  }

  const [schoolRes, campusesRes, studentsRes, staffRes, issuesRes, challansRes] =
    await Promise.all([
      guard.supabase
        .from("schools")
        .select("id, name, slug, plan, status, student_limit, assistant_name")
        .eq("id", schoolId)
        .single(),
      guard.supabase
        .from("campuses")
        .select("id, slug, name, city, head_name")
        .eq("school_id", schoolId)
        .order("created_at", { ascending: true }),
      guard.supabase
        .from("students")
        .select("id, campus_id")
        .eq("school_id", schoolId)
        .eq("is_active", true),
      guard.supabase
        .from("profiles")
        .select("id, campus_id, role")
        .eq("school_id", schoolId)
        .eq("is_active", true)
        .in("role", ["group", "admin", "accountant", "teacher"]),
      guard.supabase
        .from("issues")
        .select("id, status, campus_id")
        .eq("school_id", schoolId),
      guard.supabase
        .from("fee_challans")
        .select("campus_id, tuition_pkr, activity_pkr, computer_pkr, discount_amount_pkr, fine_pkr, paid_pkr, status")
        .eq("school_id", schoolId),
    ]);

  const subError =
    schoolRes.error ||
    campusesRes.error ||
    studentsRes.error ||
    staffRes.error ||
    issuesRes.error ||
    challansRes.error;
  if (subError) return apiError(subError.message, 500);

  const students = studentsRes.data ?? [];
  const staff = staffRes.data ?? [];
  const issues = issuesRes.data ?? [];
  const challans = challansRes.data ?? [];

  const totalCollectedPKR = challans.reduce((sum, c) => sum + Number(c.paid_pkr ?? 0), 0);
  const totalBilledPKR = challans.reduce(
    (sum, c) =>
      sum +
      Math.max(
        0,
        Number(c.tuition_pkr ?? 0) +
          Number(c.activity_pkr ?? 0) +
          Number(c.computer_pkr ?? 0) +
          Number(c.fine_pkr ?? 0) -
          Number(c.discount_amount_pkr ?? 0)
      ),
    0
  );

  return apiOk({
    mode: "supabase",
    school: schoolRes.data,
    summary: {
      totalCampuses: (campusesRes.data ?? []).length,
      totalStudents: students.length,
      totalStaff: staff.length,
      openIssues: issues.filter((i) => i.status !== "Resolved").length,
      totalCollectedPKR,
      totalPendingPKR: Math.max(0, totalBilledPKR - totalCollectedPKR),
    },
    campuses: (campusesRes.data ?? []).map((campus) => ({
      ...campus,
      studentCount: students.filter((s) => s.campus_id === campus.id).length,
      staffCount: staff.filter((st) => st.campus_id === campus.id).length,
    })),
  });
}
