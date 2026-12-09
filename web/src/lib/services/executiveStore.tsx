"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type StaffRoleLabel = "School Admin" | "Accountant" | "Teacher";

export interface ExecutiveStaffMember {
  id: string;
  school_id: string;
  campus_id: string;
  campusName: string;
  name: string;
  role: StaffRoleLabel;
  assignment: string;
  email: string;
  phone: string;
  status: "Active" | "On Leave";
}

export interface CampusFinanceSummary {
  campus_id: string;
  campusName: string;
  headName: string;
  studentsCount: number;
  billedPKR: number;
  collectedPKR: number;
  overduePKR: number;
  attendancePct: number;
  onlineClassesCount: number;
  testsCompleted: number;
}

export interface ExecutiveNotice {
  id: string;
  school_id: string;
  campusScope: string; // "All Campuses" or campus name
  kind: "Notice" | "PTM";
  title: string;
  date: string;
  audience: "Parents & Staff" | "All Staff" | "Parents Only";
  summary: string;
}

export type IssueType = "Complaint" | "Suggestion" | "Feedback";
export type IssueStatus = "Open" | "In Review" | "Resolved";

export interface ExecutiveIssue {
  id: string;
  school_id: string;
  campus_id: string;
  campusName: string;
  type: IssueType;
  subject: string;
  detail: string;
  reporterName: string;
  reporterRole: "Parent" | "Teacher" | "School Admin";
  date: string;
  status: IssueStatus;
  response: string;
}

const INITIAL_CAMPUS_STATS: CampusFinanceSummary[] = [
  {
    campus_id: "cmp-1",
    campusName: "Campus 1 — DHA",
    headName: "Dr. Nadia Karim",
    studentsCount: 412,
    billedPKR: 6180000,
    collectedPKR: 5620000,
    overduePKR: 560000,
    attendancePct: 94.6,
    onlineClassesCount: 28,
    testsCompleted: 19,
  },
  {
    campus_id: "cmp-2",
    campusName: "Campus 2 — Clifton",
    headName: "Mr. Tariq Mahmood",
    studentsCount: 328,
    billedPKR: 4920000,
    collectedPKR: 4310000,
    overduePKR: 610000,
    attendancePct: 91.8,
    onlineClassesCount: 22,
    testsCompleted: 15,
  },
  {
    campus_id: "cmp-3",
    campusName: "Campus 3 — PECHS",
    headName: "Ms. Hina Qureshi",
    studentsCount: 295,
    billedPKR: 4425000,
    collectedPKR: 3980000,
    overduePKR: 445000,
    attendancePct: 93.2,
    onlineClassesCount: 18,
    testsCompleted: 14,
  },
];

const INITIAL_STAFF: ExecutiveStaffMember[] = [
  {
    id: "stf-1",
    school_id: "sch-1",
    campus_id: "cmp-1",
    campusName: "Campus 1 — DHA",
    name: "Dr. Nadia Karim",
    role: "School Admin",
    assignment: "Campus Head · DHA",
    email: "admin.c1@beacons.edu",
    phone: "+92 300 331 5566",
    status: "Active",
  },
  {
    id: "stf-2",
    school_id: "sch-1",
    campus_id: "cmp-2",
    campusName: "Campus 2 — Clifton",
    name: "Mr. Tariq Mahmood",
    role: "School Admin",
    assignment: "Campus Head · Clifton",
    email: "admin.c2@beacons.edu",
    phone: "+92 300 662 8899",
    status: "Active",
  },
  {
    id: "stf-3",
    school_id: "sch-1",
    campus_id: "cmp-3",
    campusName: "Campus 3 — PECHS",
    name: "Ms. Hina Qureshi",
    role: "School Admin",
    assignment: "Campus Head · PECHS",
    email: "admin.c3@beacons.edu",
    phone: "+92 300 774 1122",
    status: "Active",
  },
  {
    id: "stf-4",
    school_id: "sch-1",
    campus_id: "cmp-1",
    campusName: "Campus 1 — DHA",
    name: "Bilal Ahmed",
    role: "Accountant",
    assignment: "Fee & Challan Desk",
    email: "accounts.c1@beacons.edu",
    phone: "+92 300 441 6677",
    status: "Active",
  },
  {
    id: "stf-5",
    school_id: "sch-1",
    campus_id: "cmp-1",
    campusName: "Campus 1 — DHA",
    name: "Ms. Sarah Ahmed",
    role: "Teacher",
    assignment: "Class One-A · English & Math",
    email: "sarah.ahmed@beacons.edu",
    phone: "+92 300 551 7788",
    status: "Active",
  },
  {
    id: "stf-6",
    school_id: "sch-1",
    campus_id: "cmp-2",
    campusName: "Campus 2 — Clifton",
    name: "Mr. Usman Raza",
    role: "Teacher",
    assignment: "Grade 6-B · Science",
    email: "usman.raza@beacons.edu",
    phone: "+92 321 884 9910",
    status: "Active",
  },
  {
    id: "stf-7",
    school_id: "sch-1",
    campus_id: "cmp-3",
    campusName: "Campus 3 — PECHS",
    name: "Ms. Ayesha Siddiqui",
    role: "Accountant",
    assignment: "Collections & Defaulters",
    email: "accounts.c3@beacons.edu",
    phone: "+92 333 901 4432",
    status: "On Leave",
  },
];

const INITIAL_NOTICES: ExecutiveNotice[] = [
  {
    id: "not-1",
    school_id: "sch-1",
    campusScope: "All Campuses",
    kind: "PTM",
    title: "Term 2 Parent-Teacher Meeting (All Campuses)",
    date: "2026-12-19",
    audience: "Parents & Staff",
    summary:
      "Report card review and mid-term academic progress discussions from 09:00 AM to 01:30 PM across DHA, Clifton, and PECHS.",
  },
  {
    id: "not-2",
    school_id: "sch-1",
    campusScope: "Campus 1 — DHA",
    kind: "Notice",
    title: "Winter Timings Effective From 14 December",
    date: "2026-12-14",
    audience: "Parents & Staff",
    summary:
      "Morning assembly will begin at 08:15 AM and dismissal will be at 01:45 PM for primary classes.",
  },
  {
    id: "not-3",
    school_id: "sch-1",
    campusScope: "All Campuses",
    kind: "Notice",
    title: "Annual Sports Week Registration Open",
    date: "2026-12-22",
    audience: "Parents Only",
    summary:
      "Parents may confirm student participation through class teachers by 16 December 2026.",
  },
];

const INITIAL_ISSUES: ExecutiveIssue[] = [
  {
    id: "iss-1",
    school_id: "sch-1",
    campus_id: "cmp-1",
    campusName: "Campus 1 — DHA",
    type: "Complaint",
    subject: "School Gate Dismissal Congestion",
    detail:
      "Between 01:30 PM and 01:50 PM, Gate 2 experiences heavy vehicle buildup. Staggering Nursery and Grade 1 dismissal by 10 minutes would help significantly.",
    reporterName: "Imran Malik",
    reporterRole: "Parent",
    date: "2026-12-06",
    status: "Open",
    response: "",
  },
  {
    id: "iss-2",
    school_id: "sch-1",
    campus_id: "cmp-2",
    campusName: "Campus 2 — Clifton",
    type: "Suggestion",
    subject: "Add Extra Science Lab Slot For Grade 6",
    detail:
      "Students in Grade 6-B would benefit from a second weekly lab period ahead of Term 2 practical assessments.",
    reporterName: "Mr. Usman Raza",
    reporterRole: "Teacher",
    date: "2026-12-05",
    status: "In Review",
    response: "Shared with Clifton timetable coordinator for next week's schedule.",
  },
  {
    id: "iss-3",
    school_id: "sch-1",
    campus_id: "cmp-3",
    campusName: "Campus 3 — PECHS",
    type: "Feedback",
    subject: "Appreciation For Online Revision Classes",
    detail:
      "The recorded weekend math revision sessions have been very helpful for exam preparation.",
    reporterName: "Mrs. Farah Zeeshan",
    reporterRole: "Parent",
    date: "2026-12-04",
    status: "Resolved",
    response: "Thank you for the feedback — shared with the PECHS teaching team.",
  },
];

const EX_STAFF_KEY = "skolgrid_ex_staff_v1";
const EX_NOTICES_KEY = "skolgrid_ex_notices_v1";
const EX_ISSUES_KEY = "skolgrid_ex_issues_v1";

interface ExecutiveContextValue {
  campusStats: CampusFinanceSummary[];
  staff: ExecutiveStaffMember[];
  notices: ExecutiveNotice[];
  issues: ExecutiveIssue[];
  addStaffMember: (member: Omit<ExecutiveStaffMember, "id" | "school_id">) => void;
  addNotice: (notice: Omit<ExecutiveNotice, "id" | "school_id">) => void;
  updateIssue: (
    id: string,
    patch: { status: IssueStatus; response: string }
  ) => void;
}

const ExecutiveContext = createContext<ExecutiveContextValue | null>(null);

export function ExecutiveProvider({ children }: { children: React.ReactNode }) {
  const [staff, setStaff] = useState<ExecutiveStaffMember[]>(INITIAL_STAFF);
  const [notices, setNotices] = useState<ExecutiveNotice[]>(INITIAL_NOTICES);
  const [issues, setIssues] = useState<ExecutiveIssue[]>(INITIAL_ISSUES);

  useEffect(() => {
    try {
      const sRaw = window.localStorage.getItem(EX_STAFF_KEY);
      if (sRaw) {
        const parsed = JSON.parse(sRaw) as ExecutiveStaffMember[];
        if (Array.isArray(parsed) && parsed.length > 0) setStaff(parsed);
      }
      const nRaw = window.localStorage.getItem(EX_NOTICES_KEY);
      if (nRaw) {
        const parsed = JSON.parse(nRaw) as ExecutiveNotice[];
        if (Array.isArray(parsed) && parsed.length > 0) setNotices(parsed);
      }
      const iRaw = window.localStorage.getItem(EX_ISSUES_KEY);
      if (iRaw) {
        const parsed = JSON.parse(iRaw) as ExecutiveIssue[];
        if (Array.isArray(parsed) && parsed.length > 0) setIssues(parsed);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const addStaffMember = useCallback(
    (member: Omit<ExecutiveStaffMember, "id" | "school_id">) => {
      setStaff((prev) => {
        const next: ExecutiveStaffMember[] = [
          { ...member, id: `stf-${Date.now()}`, school_id: "sch-1" },
          ...prev,
        ];
        try {
          window.localStorage.setItem(EX_STAFF_KEY, JSON.stringify(next));
        } catch {
          // Ignore quota errors
        }
        return next;
      });
    },
    []
  );

  const addNotice = useCallback(
    (notice: Omit<ExecutiveNotice, "id" | "school_id">) => {
      setNotices((prev) => {
        const next: ExecutiveNotice[] = [
          { ...notice, id: `not-${Date.now()}`, school_id: "sch-1" },
          ...prev,
        ];
        try {
          window.localStorage.setItem(EX_NOTICES_KEY, JSON.stringify(next));
        } catch {
          // Ignore quota errors
        }
        return next;
      });
    },
    []
  );

  const updateIssue = useCallback(
    (id: string, patch: { status: IssueStatus; response: string }) => {
      setIssues((prev) => {
        const next = prev.map((item) =>
          item.id === id ? { ...item, ...patch } : item
        );
        try {
          window.localStorage.setItem(EX_ISSUES_KEY, JSON.stringify(next));
        } catch {
          // Ignore quota errors
        }
        return next;
      });
    },
    []
  );

  const value = useMemo<ExecutiveContextValue>(
    () => ({
      campusStats: INITIAL_CAMPUS_STATS,
      staff,
      notices,
      issues,
      addStaffMember,
      addNotice,
      updateIssue,
    }),
    [addNotice, addStaffMember, issues, notices, staff, updateIssue]
  );

  return (
    <ExecutiveContext.Provider value={value}>
      {children}
    </ExecutiveContext.Provider>
  );
}

export function useExecutive() {
  const ctx = useContext(ExecutiveContext);
  if (!ctx) {
    throw new Error("useExecutive must be used inside <ExecutiveProvider>");
  }
  return ctx;
}
