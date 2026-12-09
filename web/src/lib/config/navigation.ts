import type { FeatureKey, Role } from "@/lib/types/domain";

export type NavIconName =
  | "layout-dashboard"
  | "trending-up"
  | "building-2"
  | "credit-card"
  | "sliders"
  | "shield-alert"
  | "trash-2"
  | "play-circle"
  | "settings"
  | "map-pin"
  | "users"
  | "wallet"
  | "activity"
  | "megaphone"
  | "message-square"
  | "graduation-cap"
  | "calendar-check"
  | "video"
  | "clipboard-list"
  | "file-bar-chart"
  | "receipt"
  | "book-open"
  | "award"
  | "alert-circle"
  | "layers";

export interface NavItem {
  id: string;
  label: string;
  shortLabel: string;
  href: string;
  icon: NavIconName;
  featureKey?: FeatureKey;
  section?: "main" | "system";
}

export const ROLE_NAV_ITEMS: Record<Role, NavItem[]> = {
  superadmin: [
    { id: "sa-overview", label: "Overview", shortLabel: "Overview", href: "/super-admin", icon: "layout-dashboard", section: "main" },
    { id: "sa-revenue", label: "Revenue & Growth", shortLabel: "Revenue", href: "/super-admin/revenue", icon: "trending-up", section: "main" },
    { id: "sa-schools", label: "Schools & Billing", shortLabel: "Schools", href: "/super-admin/schools", icon: "building-2", section: "main" },
    { id: "sa-plans", label: "Plans & Pricing", shortLabel: "Plans", href: "/super-admin/plans", icon: "credit-card", section: "main" },
    { id: "sa-features", label: "Feature Toggles", shortLabel: "Features", href: "/super-admin/features", icon: "sliders", section: "main" },
    { id: "sa-billing", label: "Billing & Lockout", shortLabel: "Lockout", href: "/super-admin/billing", icon: "shield-alert", section: "main" },
    { id: "sa-deleted", label: "Deleted Schools", shortLabel: "Deleted", href: "/super-admin/deleted", icon: "trash-2", section: "main" },
    { id: "sa-guides", label: "How To Use", shortLabel: "Guides", href: "/super-admin/guides", icon: "play-circle", section: "system" },
    { id: "sa-settings", label: "Account Settings", shortLabel: "Settings", href: "/super-admin/settings", icon: "settings", section: "system" },
  ],
  group: [
    { id: "gp-overview", label: "Overview", shortLabel: "Overview", href: "/executive", icon: "layout-dashboard", section: "main" },
    { id: "gp-campus", label: "Campus Selector", shortLabel: "Campuses", href: "/executive/campuses", icon: "map-pin", featureKey: "campuses", section: "main" },
    { id: "gp-staff", label: "Staff Directory", shortLabel: "Staff", href: "/executive/staff", icon: "users", section: "main" },
    { id: "gp-finance", label: "Finance Summary", shortLabel: "Finance", href: "/executive/finance", icon: "wallet", featureKey: "fees", section: "main" },
    { id: "gp-ops", label: "Operations & Attendance", shortLabel: "Ops", href: "/executive/ops", icon: "activity", featureKey: "attendance", section: "main" },
    { id: "gp-notices", label: "Notices & PTM", shortLabel: "Notices", href: "/executive/notices", icon: "megaphone", featureKey: "ptm", section: "main" },
    { id: "gp-complaints", label: "Complaints & Feedback", shortLabel: "Issues", href: "/executive/complaints", icon: "message-square", featureKey: "complaints", section: "main" },
    { id: "gp-guides", label: "How To Use", shortLabel: "Guides", href: "/executive/guides", icon: "play-circle", featureKey: "guides", section: "system" },
    { id: "gp-settings", label: "Account Settings", shortLabel: "Settings", href: "/executive/settings", icon: "settings", section: "system" },
  ],
  admin: [
    { id: "ad-overview", label: "Overview", shortLabel: "Overview", href: "/admin", icon: "layout-dashboard", section: "main" },
    { id: "ad-setup", label: "School Setup", shortLabel: "Setup", href: "/admin/setup", icon: "layers", section: "main" },
    { id: "ad-students", label: "Students & Admissions", shortLabel: "Students", href: "/admin/students", icon: "graduation-cap", featureKey: "students", section: "main" },
    { id: "ad-attendance", label: "Attendance", shortLabel: "Attendance", href: "/admin/attendance", icon: "calendar-check", featureKey: "attendance", section: "main" },
    { id: "ad-online", label: "Online Classes", shortLabel: "Online", href: "/admin/online", icon: "video", featureKey: "online", section: "main" },
    { id: "ad-tests", label: "Test Schedule", shortLabel: "Tests", href: "/admin/test-schedule", icon: "clipboard-list", featureKey: "testsched", section: "main" },
    { id: "ad-test-reports", label: "Test Reports", shortLabel: "Reports", href: "/admin/test-reports", icon: "file-bar-chart", featureKey: "testreports", section: "main" },
    { id: "ad-reports", label: "Operational Reports", shortLabel: "Ops", href: "/admin/reports", icon: "activity", section: "main" },
    { id: "ad-expenses", label: "Expenses & Assets", shortLabel: "Expenses", href: "/admin/expenses", icon: "receipt", featureKey: "expenses", section: "main" },
    { id: "ad-complaints", label: "Complaints & Feedback", shortLabel: "Issues", href: "/admin/complaints", icon: "message-square", featureKey: "complaints", section: "main" },
    { id: "ad-guides", label: "How To Use", shortLabel: "Guides", href: "/admin/guides", icon: "play-circle", featureKey: "guides", section: "system" },
    { id: "ad-settings", label: "Account Settings", shortLabel: "Settings", href: "/admin/settings", icon: "settings", section: "system" },
  ],
  accountant: [
    { id: "ac-overview", label: "Overview", shortLabel: "Overview", href: "/accountant", icon: "layout-dashboard", section: "main" },
    { id: "ac-class-fees", label: "Class Fees", shortLabel: "Class Fees", href: "/accountant/class-fees", icon: "layers", featureKey: "fees", section: "main" },
    { id: "ac-challans", label: "Fees & Challans", shortLabel: "Challans", href: "/accountant/challans", icon: "receipt", featureKey: "fees", section: "main" },
    { id: "ac-collections", label: "Collections", shortLabel: "Collected", href: "/accountant/collections", icon: "wallet", featureKey: "fees", section: "main" },
    { id: "ac-defaulters", label: "Defaulters List", shortLabel: "Defaulters", href: "/accountant/defaulters", icon: "alert-circle", featureKey: "fees", section: "main" },
    { id: "ac-guides", label: "How To Use", shortLabel: "Guides", href: "/accountant/guides", icon: "play-circle", featureKey: "guides", section: "system" },
    { id: "ac-settings", label: "Account Settings", shortLabel: "Settings", href: "/accountant/settings", icon: "settings", section: "system" },
  ],
  teacher: [
    { id: "t-overview", label: "Overview", shortLabel: "Overview", href: "/teacher", icon: "layout-dashboard", section: "main" },
    { id: "t-attendance", label: "Mark Attendance", shortLabel: "Attendance", href: "/teacher/attendance", icon: "calendar-check", featureKey: "attendance", section: "main" },
    { id: "t-diary", label: "Daily Diary", shortLabel: "Diary", href: "/teacher/diary", icon: "book-open", featureKey: "diary", section: "main" },
    { id: "t-online", label: "Online Classes", shortLabel: "Online", href: "/teacher/online", icon: "video", featureKey: "online", section: "main" },
    { id: "t-tests", label: "Test Schedule", shortLabel: "Tests", href: "/teacher/tests", icon: "clipboard-list", featureKey: "testsched", section: "main" },
    { id: "t-exams", label: "Exam Marks", shortLabel: "Exams", href: "/teacher/exams", icon: "award", featureKey: "exams", section: "main" },
    { id: "t-students", label: "My Students", shortLabel: "Students", href: "/teacher/students", icon: "graduation-cap", featureKey: "students", section: "main" },
    { id: "t-feedback", label: "Feedback To School", shortLabel: "Feedback", href: "/teacher/feedback", icon: "message-square", featureKey: "complaints", section: "main" },
    { id: "t-guides", label: "How To Use", shortLabel: "Guides", href: "/teacher/guides", icon: "play-circle", featureKey: "guides", section: "system" },
    { id: "t-settings", label: "Account Settings", shortLabel: "Settings", href: "/teacher/settings", icon: "settings", section: "system" },
  ],
  parent: [
    { id: "p-overview", label: "Overview", shortLabel: "Overview", href: "/parent", icon: "layout-dashboard", section: "main" },
    { id: "p-attendance", label: "Attendance", shortLabel: "Attendance", href: "/parent/attendance", icon: "calendar-check", featureKey: "attendance", section: "main" },
    { id: "p-diary", label: "Daily Diary", shortLabel: "Diary", href: "/parent/diary", icon: "book-open", featureKey: "diary", section: "main" },
    { id: "p-online", label: "Online Classes", shortLabel: "Online", href: "/parent/online", icon: "video", featureKey: "online", section: "main" },
    { id: "p-exams", label: "Tests & Exams", shortLabel: "Exams", href: "/parent/exams", icon: "clipboard-list", featureKey: "exams", section: "main" },
    { id: "p-fees", label: "Fees & Challans", shortLabel: "Fees", href: "/parent/fees", icon: "receipt", featureKey: "fees", section: "main" },
    { id: "p-report", label: "Report Card", shortLabel: "Report", href: "/parent/report-card", icon: "award", featureKey: "exams", section: "main" },
    { id: "p-feedback", label: "Feedback & Requests", shortLabel: "Feedback", href: "/parent/feedback", icon: "message-square", featureKey: "complaints", section: "main" },
    { id: "p-guides", label: "How To Use", shortLabel: "Guides", href: "/parent/guides", icon: "play-circle", featureKey: "guides", section: "system" },
    { id: "p-settings", label: "Account Settings", shortLabel: "Settings", href: "/parent/settings", icon: "settings", section: "system" },
  ],
};

export const MOBILE_BOTTOM_NAV_IDS: Record<Role, [string, string, string]> = {
  superadmin: ["sa-overview", "sa-revenue", "sa-schools"],
  group: ["gp-overview", "gp-campus", "gp-finance"],
  admin: ["ad-overview", "ad-students", "ad-attendance"],
  accountant: ["ac-overview", "ac-class-fees", "ac-challans"],
  teacher: ["t-overview", "t-attendance", "t-diary"],
  parent: ["p-overview", "p-attendance", "p-fees"],
};
