"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  BACKGROUND_PRESETS,
  type NotificationItem,
  type Role,
} from "@/lib/types/domain";
import { MOCK_NOTIFICATIONS } from "@/lib/services/mockData";

export interface VideoGuide {
  id: string;
  role: Role;
  title: string;
  summary: string;
  duration: string;
  category: string;
  videoUrl?: string;
  fileName?: string;
  updatedAt: string;
}

const DEFAULT_VIDEO_GUIDES: VideoGuide[] = [
  {
    id: "vg-sa-1",
    role: "superadmin",
    title: "Onboarding A New Multi-Campus School",
    summary:
      "Create a school tenant with a 15-Day Free Trial, assign Principal credentials, and configure enabled roles.",
    duration: "03:45",
    category: "Onboarding",
    updatedAt: "04 Dec 2026",
  },
  {
    id: "vg-sa-2",
    role: "superadmin",
    title: "First-Payment Anniversary Billing & Lockout Rules",
    summary:
      "Configure Grace Period alerts, Blur Mode vs. Force Sign-Out lockout, and automated renewal reminders.",
    duration: "04:20",
    category: "Billing",
    updatedAt: "06 Dec 2026",
  },
  {
    id: "vg-gp-1",
    role: "group",
    title: "Comparing Multi-Campus Attendance & Collections",
    summary:
      "Drill down from network overview into individual campuses using the 3-level Campus Selector.",
    duration: "03:15",
    category: "Campuses",
    updatedAt: "05 Dec 2026",
  },
  {
    id: "vg-gp-2",
    role: "group",
    title: "Reviewing Escalated Complaints & Parent Feedback",
    summary:
      "Inspect reporter details, update status, and send official responses across all campuses.",
    duration: "02:50",
    category: "Governance",
    updatedAt: "07 Dec 2026",
  },
  {
    id: "vg-ad-1",
    role: "admin",
    title: "Admitting Students & Linking Sibling Discounts",
    summary:
      "Register new students for Session 2026–27, link family IDs, and verify class capacity.",
    duration: "04:10",
    category: "Admissions",
    updatedAt: "04 Dec 2026",
  },
  {
    id: "vg-ad-2",
    role: "admin",
    title: "Managing Staff Roles & Campus Feature Controls",
    summary:
      "Add teachers and staff while respecting self-role immutability and last-active-admin protection.",
    duration: "03:30",
    category: "School Setup",
    updatedAt: "06 Dec 2026",
  },
  {
    id: "vg-ac-1",
    role: "accountant",
    title: "Generating Monthly Fee Challans & Recording Payments",
    summary:
      "Issue bulk monthly vouchers by class, apply sibling discounts, and print instant PKR receipts.",
    duration: "03:55",
    category: "Challans",
    updatedAt: "05 Dec 2026",
  },
  {
    id: "vg-ac-2",
    role: "accountant",
    title: "Following Up On Overdue Defaulters",
    summary:
      "Filter defaulters by aging bucket (30+, 60+, 90+ days) and export clean PDF/CSV statements.",
    duration: "02:40",
    category: "Collections",
    updatedAt: "07 Dec 2026",
  },
  {
    id: "vg-t-1",
    role: "teacher",
    title: "Marking Daily Attendance & Posting Homework Diary",
    summary:
      "Mark your homeroom present/absent in seconds and publish subject-wise homework for parents.",
    duration: "02:55",
    category: "Daily Routine",
    updatedAt: "04 Dec 2026",
  },
  {
    id: "vg-t-2",
    role: "teacher",
    title: "Scheduling Class Tests & Entering Exam Marks",
    summary:
      "Create upcoming tests, enter student scores, and submit finalized marks for report cards.",
    duration: "03:40",
    category: "Assessments",
    updatedAt: "06 Dec 2026",
  },
  {
    id: "vg-p-1",
    role: "parent",
    title: "Checking Attendance, Homework Diary & Online Classes",
    summary:
      "Switch between your children and review daily attendance, homework, and live class links.",
    duration: "02:20",
    category: "Getting Started",
    updatedAt: "05 Dec 2026",
  },
  {
    id: "vg-p-2",
    role: "parent",
    title: "Viewing Fee Challans & Downloading Report Cards",
    summary:
      "Check upcoming fee due dates, print paid vouchers, and save term report cards as PDF.",
    duration: "02:35",
    category: "Fees & Reports",
    updatedAt: "07 Dec 2026",
  },
];

const BG_STORAGE_KEY = "skolgrid_bg_color_v1";
const GUIDES_STORAGE_KEY = "skolgrid_video_guides_v1";

interface ShellContextValue {
  bgColor: string;
  setBgColor: (hex: string) => void;
  resetBgColor: () => void;
  notifications: NotificationItem[];
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  guides: VideoGuide[];
  addGuide: (guide: Omit<VideoGuide, "id" | "updatedAt">) => void;
  deleteGuide: (id: string) => void;
}

const ShellContext = createContext<ShellContextValue | null>(null);

export function ShellProvider({ children }: { children: React.ReactNode }) {
  const [bgColor, setBgColorState] = useState<string>(BACKGROUND_PRESETS[0].hex);
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(MOCK_NOTIFICATIONS);
  const [guides, setGuides] = useState<VideoGuide[]>(DEFAULT_VIDEO_GUIDES);

  useEffect(() => {
    try {
      const savedBg = window.localStorage.getItem(BG_STORAGE_KEY);
      if (savedBg && /^#[0-9a-fA-F]{6}$/.test(savedBg)) {
        setBgColorState(savedBg);
        document.documentElement.style.setProperty("--bg", savedBg);
      }
      const savedGuides = window.localStorage.getItem(GUIDES_STORAGE_KEY);
      if (savedGuides) {
        const parsed = JSON.parse(savedGuides) as VideoGuide[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setGuides(parsed);
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const setBgColor = useCallback((hex: string) => {
    if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return;
    setBgColorState(hex);
    document.documentElement.style.setProperty("--bg", hex);
    try {
      window.localStorage.setItem(BG_STORAGE_KEY, hex);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const resetBgColor = useCallback(() => {
    setBgColor(BACKGROUND_PRESETS[0].hex);
  }, [setBgColor]);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const addGuide = useCallback((guide: Omit<VideoGuide, "id" | "updatedAt">) => {
    const nextGuide: VideoGuide = {
      ...guide,
      id: `vg-${Date.now()}`,
      updatedAt: "08 Dec 2026",
    };
    setGuides((prev) => {
      const updated = [nextGuide, ...prev];
      try {
        // Persist metadata only (blob URLs are session-scoped)
        window.localStorage.setItem(GUIDES_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore quota errors
      }
      return updated;
    });
  }, []);

  const deleteGuide = useCallback((id: string) => {
    setGuides((prev) => {
      const updated = prev.filter((g) => g.id !== id);
      try {
        window.localStorage.setItem(GUIDES_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return updated;
    });
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const value = useMemo<ShellContextValue>(
    () => ({
      bgColor,
      setBgColor,
      resetBgColor,
      notifications,
      unreadCount,
      markNotificationRead,
      markAllNotificationsRead,
      guides,
      addGuide,
      deleteGuide,
    }),
    [
      addGuide,
      bgColor,
      deleteGuide,
      guides,
      markAllNotificationsRead,
      markNotificationRead,
      notifications,
      resetBgColor,
      setBgColor,
      unreadCount,
    ]
  );

  return (
    <ShellContext.Provider value={value}>{children}</ShellContext.Provider>
  );
}

export function useShell() {
  const ctx = useContext(ShellContext);
  if (!ctx) {
    throw new Error("useShell must be used inside <ShellProvider>");
  }
  return ctx;
}
