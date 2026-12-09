"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type {
  BillingState,
  EnabledRoles,
  FeatureKey,
  LockoutMode,
  PlanTier,
  School,
} from "@/lib/types/domain";
import { MOCK_SCHOOLS } from "@/lib/services/mockData";
import { useAuth } from "@/components/auth/AuthProvider";

export interface PlanConfig {
  tier: PlanTier;
  monthlyFeePKR: number;
  studentLimit: number | null;
  campusLimit: number | null;
  tagline: string;
  highlights: string[];
}

export interface DeletedSchoolRecord {
  school: School;
  deletedAt: string;
  daysLeftToRestore: number;
  reason: string;
}

export interface BillingRuleConfig {
  graceDays: number;
  trialDays: number;
  defaultLockoutMode: LockoutMode;
  remindDaysBefore: [number, number, number];
  templates: {
    reminder: { subject: string; body: string };
    grace: { subject: string; body: string };
    lockout: { subject: string; body: string };
  };
}

export interface RevenuePoint {
  month: string;
  short: string;
  mrrPKR: number;
  schools: number;
  churnPKR: number;
}

export interface FeatureMeta {
  key: FeatureKey;
  name: string;
  desc: string;
  minPlan: PlanTier;
}

export const FEATURE_CATALOG: FeatureMeta[] = [
  { key: "campuses", name: "Multi-Campus Isolation", desc: "Manage multiple branches with strict campus_id boundaries.", minPlan: "Enterprise" },
  { key: "students", name: "Students & Admissions", desc: "Student directory, class enrollments, and admission records.", minPlan: "Starter" },
  { key: "siblings", name: "Sibling Family Discounts", desc: "Link family IDs and auto-apply sibling fee concessions.", minPlan: "Growth" },
  { key: "attendance", name: "Daily Attendance", desc: "Homeroom attendance marking, alerts, and monthly summaries.", minPlan: "Starter" },
  { key: "online", name: "Online Classes & History", desc: "Live class links, teacher logs, and date-filtered history.", minPlan: "Growth" },
  { key: "diary", name: "Daily Homework Diary", desc: "Subject-wise homework publishing visible to parents.", minPlan: "Starter" },
  { key: "testsched", name: "Test Schedule", desc: "Class test calendar and syllabus announcements.", minPlan: "Starter" },
  { key: "testreports", name: "Test Reports", desc: "Class-level and student-level test performance analytics.", minPlan: "Growth" },
  { key: "exams", name: "Exams & Report Cards", desc: "Term mark entry, grading scales, and printable report cards.", minPlan: "Starter" },
  { key: "fees", name: "Fees, Challans & Receipts", desc: "Monthly PKR vouchers, payment tracking, and defaulters list.", minPlan: "Starter" },
  { key: "expenses", name: "Expenses & Assets", desc: "Campus operational expenses and fixed asset register.", minPlan: "Growth" },
  { key: "ptm", name: "Notices & PTM", desc: "School-wide notices and parent-teacher meeting scheduling.", minPlan: "Growth" },
  { key: "complaints", name: "Complaints & Feedback", desc: "Structured parent/teacher issues with response tracking.", minPlan: "Starter" },
  { key: "guides", name: "How To Use Video Guides", desc: "Role-specific walkthrough library inside every portal.", minPlan: "Starter" },
];

export const REVENUE_SERIES: RevenuePoint[] = [
  { month: "2026-07", short: "Jul", mrrPKR: 186000, schools: 6, churnPKR: 0 },
  { month: "2026-08", short: "Aug", mrrPKR: 214000, schools: 7, churnPKR: 14000 },
  { month: "2026-09", short: "Sep", mrrPKR: 242000, schools: 8, churnPKR: 0 },
  { month: "2026-10", short: "Oct", mrrPKR: 270000, schools: 9, churnPKR: 0 },
  { month: "2026-11", short: "Nov", mrrPKR: 298000, schools: 10, churnPKR: 14000 },
  { month: "2026-12", short: "Dec", mrrPKR: 346000, schools: 11, churnPKR: 0 },
];

const INITIAL_PLANS: PlanConfig[] = [
  {
    tier: "Starter",
    monthlyFeePKR: 14000,
    studentLimit: 300,
    campusLimit: 1,
    tagline: "Single-campus schools getting started with core academics & fees.",
    highlights: [
      "Up to 300 active students",
      "1 campus · Core Attendance, Diary & Fees",
      "School Admin, Teacher & Parent portals",
    ],
  },
  {
    tier: "Growth",
    monthlyFeePKR: 28000,
    studentLimit: 800,
    campusLimit: 2,
    tagline: "Growing schools needing Online Classes, Expenses & Test Reports.",
    highlights: [
      "Up to 800 active students",
      "Up to 2 campuses · Sibling Discounts & Expenses",
      "Dedicated Accountant & Online Classes",
    ],
  },
  {
    tier: "Enterprise",
    monthlyFeePKR: 48000,
    studentLimit: null,
    campusLimit: null,
    tagline: "Multi-campus school networks with Executive Principal oversight.",
    highlights: [
      "Unlimited students & unlimited campuses",
      "Executive Principal 3-level Campus Selector",
      "Custom branded login URLs & priority SLA",
    ],
  },
];

const INITIAL_DELETED: DeletedSchoolRecord[] = [
  {
    school: {
      ...MOCK_SCHOOLS[2],
      id: "sch-del-1",
      slug: "meridian-prep",
      name: "Meridian Prep School",
      city: "Rawalpindi",
      principalEmail: "principal@meridianprep.edu",
      plan: "Starter",
      monthlyFeePKR: 14000,
      studentLimit: 300,
      status: "Locked",
    },
    deletedAt: "2026-11-28",
    daysLeftToRestore: 5,
    reason: "Requested seasonal pause before Term 2 renewal",
  },
  {
    school: {
      ...MOCK_SCHOOLS[1],
      id: "sch-del-2",
      slug: "horizon-academy",
      name: "Horizon City Academy",
      city: "Faisalabad",
      principalEmail: "director@horizoncity.edu",
      plan: "Growth",
      monthlyFeePKR: 28000,
      studentLimit: 800,
      status: "Locked",
    },
    deletedAt: "2026-12-02",
    daysLeftToRestore: 24,
    reason: "Merged into another campus group",
  },
];

const INITIAL_BILLING_RULES: BillingRuleConfig = {
  graceDays: 7,
  trialDays: 15,
  defaultLockoutMode: "blur",
  remindDaysBefore: [7, 3, 1],
  templates: {
    reminder: {
      subject: "SkolGrid Renewal Reminder — {{school_name}} ({{amount_pkr}})",
      body: "Hello {{principal_name}}, your First-Payment Anniversary renewal for {{school_name}} is due on {{due_date}}. Please settle {{amount_pkr}} to keep all campuses active without interruption.",
    },
    grace: {
      subject: "Action Needed: {{school_name}} Entered {{grace_days}}-Day Grace Period",
      body: "Hello {{principal_name}}, your SkolGrid invoice of {{amount_pkr}} is past due. Your school has {{grace_days}} days of Grace Period before automatic lockout takes effect.",
    },
    lockout: {
      subject: "Subscription Suspended — {{school_name}}",
      body: "Hello {{principal_name}}, {{school_name}} has reached the end of its Grace Period and is now in Lockout Mode ({{lockout_mode}}). Contact SkolGrid billing to restore access immediately.",
    },
  },
};

export interface NewSchoolInput {
  name: string;
  slug: string;
  city: string;
  principalEmail: string;
  plan: PlanTier;
  monthlyFeePKR: number;
  startTrial: boolean;
  enabledRoles: EnabledRoles;
}

interface SuperAdminContextValue {
  schools: School[];
  plans: PlanConfig[];
  deletedSchools: DeletedSchoolRecord[];
  billingRules: BillingRuleConfig;
  addSchool: (input: NewSchoolInput) => School;
  editSchool: (
    schoolId: string,
    patch: Partial<
      Pick<
        School,
        | "name"
        | "slug"
        | "city"
        | "principalEmail"
        | "plan"
        | "monthlyFeePKR"
        | "studentLimit"
        | "status"
        | "lockoutMode"
        | "enabledRoles"
        | "nextInvoiceDate"
      >
    >
  ) => void;
  softDeleteSchool: (schoolId: string, reason?: string) => void;
  restoreSchool: (schoolId: string) => void;
  permanentlyDeleteSchool: (schoolId: string) => void;
  toggleSchoolFeature: (schoolId: string, feature: FeatureKey) => void;
  updatePlanConfig: (tier: PlanTier, patch: Partial<PlanConfig>) => void;
  updateBillingRules: (patch: Partial<BillingRuleConfig>) => void;
}

const SA_SCHOOLS_KEY = "skolgrid_sa_extra_schools_v1";
const SA_DELETED_KEY = "skolgrid_sa_deleted_v1";
const SA_PLANS_KEY = "skolgrid_sa_plans_v1";
const SA_RULES_KEY = "skolgrid_sa_rules_v1";

const SuperAdminContext = createContext<SuperAdminContextValue | null>(null);

export function SuperAdminProvider({ children }: { children: React.ReactNode }) {
  const { schools: authSchools, updateSchoolState } = useAuth();
  const [localSchools, setLocalSchools] = useState<School[]>(authSchools);
  const [plans, setPlans] = useState<PlanConfig[]>(INITIAL_PLANS);
  const [deletedSchools, setDeletedSchools] =
    useState<DeletedSchoolRecord[]>(INITIAL_DELETED);
  const [billingRules, setBillingRules] =
    useState<BillingRuleConfig>(INITIAL_BILLING_RULES);

  // Hydrate persisted Super Admin mutations
  useEffect(() => {
    try {
      const sRaw = window.localStorage.getItem(SA_SCHOOLS_KEY);
      if (sRaw) {
        const parsed = JSON.parse(sRaw) as School[];
        if (Array.isArray(parsed) && parsed.length > 0) setLocalSchools(parsed);
      }
      const dRaw = window.localStorage.getItem(SA_DELETED_KEY);
      if (dRaw) {
        const parsed = JSON.parse(dRaw) as DeletedSchoolRecord[];
        if (Array.isArray(parsed)) setDeletedSchools(parsed);
      }
      const pRaw = window.localStorage.getItem(SA_PLANS_KEY);
      if (pRaw) {
        const parsed = JSON.parse(pRaw) as PlanConfig[];
        if (Array.isArray(parsed) && parsed.length > 0) setPlans(parsed);
      }
      const rRaw = window.localStorage.getItem(SA_RULES_KEY);
      if (rRaw) {
        setBillingRules(JSON.parse(rRaw) as BillingRuleConfig);
      }
    } catch {
      // Ignore malformed storage
    }
  }, []);

  const persistSchools = useCallback((next: School[]) => {
    setLocalSchools(next);
    try {
      window.localStorage.setItem(SA_SCHOOLS_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  }, []);

  const persistDeleted = useCallback((next: DeletedSchoolRecord[]) => {
    setDeletedSchools(next);
    try {
      window.localStorage.setItem(SA_DELETED_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  }, []);

  const addSchool = useCallback(
    (input: NewSchoolInput): School => {
      const planDef = plans.find((p) => p.tier === input.plan);
      const id = `sch-${Date.now()}`;
      const cleanSlug = input.slug
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-|-$/g, "");
      const created: School = {
        id,
        slug: cleanSlug || `school-${Date.now()}`,
        name: input.name.trim(),
        city: input.city.trim() || "Lahore",
        country: "Pakistan",
        principalEmail: input.principalEmail.trim().toLowerCase(),
        plan: input.plan,
        monthlyFeePKR: input.monthlyFeePKR,
        studentLimit: planDef ? planDef.studentLimit : 300,
        status: input.startTrial ? "Trial" : "Active",
        lockoutMode: billingRules.defaultLockoutMode,
        accentColor: "#162B4D",
        enabledRoles: {
          ...input.enabledRoles,
          admin: true,
          teacher: true,
        },
        features: {
          campuses: input.plan === "Enterprise",
          students: true,
          siblings: input.plan !== "Starter",
          attendance: true,
          online: input.plan !== "Starter",
          diary: true,
          testsched: true,
          testreports: input.plan !== "Starter",
          exams: true,
          fees: true,
          expenses: input.plan !== "Starter",
          ptm: input.plan !== "Starter",
          complaints: true,
          guides: true,
        },
        createdAt: "2026-12-08",
        nextInvoiceDate: input.startTrial ? "2026-12-23" : "2027-01-08",
        trialEndsAt: input.startTrial ? "2026-12-23" : undefined,
        campuses: [
          {
            id: `cmp-${Date.now()}`,
            school_id: id,
            slug: "main",
            name: "Main Campus",
            city: input.city.trim() || "Lahore",
            headName: input.principalEmail.split("@")[0] || "Principal",
            studentsCount: 0,
            staffCount: 1,
            features: {},
          },
        ],
      };
      persistSchools([created, ...localSchools]);
      return created;
    },
    [billingRules.defaultLockoutMode, localSchools, persistSchools, plans]
  );

  const editSchool = useCallback(
    (
      schoolId: string,
      patch: Partial<
        Pick<
          School,
          | "name"
          | "slug"
          | "city"
          | "principalEmail"
          | "plan"
          | "monthlyFeePKR"
          | "studentLimit"
          | "status"
          | "lockoutMode"
          | "enabledRoles"
          | "nextInvoiceDate"
        >
      >
    ) => {
      const next = localSchools.map((s) =>
        s.id === schoolId ? { ...s, ...patch } : s
      );
      persistSchools(next);
      if (patch.status || patch.lockoutMode) {
        updateSchoolState(schoolId, {
          status: patch.status,
          lockoutMode: patch.lockoutMode,
        });
      }
    },
    [localSchools, persistSchools, updateSchoolState]
  );

  const softDeleteSchool = useCallback(
    (schoolId: string, reason = "Archived by Super Admin") => {
      const target = localSchools.find((s) => s.id === schoolId);
      if (!target) return;
      persistSchools(localSchools.filter((s) => s.id !== schoolId));
      const record: DeletedSchoolRecord = {
        school: target,
        deletedAt: "2026-12-08",
        daysLeftToRestore: 30,
        reason,
      };
      persistDeleted([record, ...deletedSchools]);
    },
    [deletedSchools, localSchools, persistDeleted, persistSchools]
  );

  const restoreSchool = useCallback(
    (schoolId: string) => {
      const rec = deletedSchools.find((d) => d.school.id === schoolId);
      if (!rec) return;
      persistDeleted(deletedSchools.filter((d) => d.school.id !== schoolId));
      persistSchools([{ ...rec.school, status: "Active" }, ...localSchools]);
    },
    [deletedSchools, localSchools, persistDeleted, persistSchools]
  );

  const permanentlyDeleteSchool = useCallback(
    (schoolId: string) => {
      persistDeleted(deletedSchools.filter((d) => d.school.id !== schoolId));
    },
    [deletedSchools, persistDeleted]
  );

  const toggleSchoolFeature = useCallback(
    (schoolId: string, feature: FeatureKey) => {
      const next = localSchools.map((s) => {
        if (s.id !== schoolId) return s;
        return {
          ...s,
          features: {
            ...s.features,
            [feature]: !s.features[feature],
          },
        };
      });
      persistSchools(next);
    },
    [localSchools, persistSchools]
  );

  const updatePlanConfig = useCallback(
    (tier: PlanTier, patch: Partial<PlanConfig>) => {
      setPlans((prev) => {
        const next = prev.map((p) => (p.tier === tier ? { ...p, ...patch } : p));
        try {
          window.localStorage.setItem(SA_PLANS_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });
    },
    []
  );

  const updateBillingRules = useCallback(
    (patch: Partial<BillingRuleConfig>) => {
      setBillingRules((prev) => {
        const next = { ...prev, ...patch };
        try {
          window.localStorage.setItem(SA_RULES_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });
    },
    []
  );

  const value = useMemo<SuperAdminContextValue>(
    () => ({
      schools: localSchools,
      plans,
      deletedSchools,
      billingRules,
      addSchool,
      editSchool,
      softDeleteSchool,
      restoreSchool,
      permanentlyDeleteSchool,
      toggleSchoolFeature,
      updatePlanConfig,
      updateBillingRules,
    }),
    [
      addSchool,
      billingRules,
      deletedSchools,
      editSchool,
      localSchools,
      permanentlyDeleteSchool,
      plans,
      restoreSchool,
      softDeleteSchool,
      toggleSchoolFeature,
      updateBillingRules,
      updatePlanConfig,
    ]
  );

  return (
    <SuperAdminContext.Provider value={value}>
      {children}
    </SuperAdminContext.Provider>
  );
}

export function useSuperAdmin() {
  const ctx = useContext(SuperAdminContext);
  if (!ctx) {
    throw new Error("useSuperAdmin must be used inside <SuperAdminProvider>");
  }
  return ctx;
}
