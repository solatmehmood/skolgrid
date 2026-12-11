"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { Student } from "@/lib/types/domain";
import { MOCK_STUDENTS } from "@/lib/services/mockData";

export type AttendanceStatus = "Present" | "Late" | "Absent";

export interface DiaryEntry {
  id: string;
  school_id: string;
  campus_id: string;
  date: string;
  className: string;
  subject: string;
  title: string;
  instructions: string;
}

export interface TeacherOnlineClass {
  id: string;
  school_id: string;
  campus_id: string;
  date: string;
  time: string;
  className: string;
  subject: string;
  platform: "Zoom" | "Google Meet";
  meetingUrl: string;
  status: "Scheduled" | "Completed";
}

export interface TeacherTest {
  id: string;
  school_id: string;
  campus_id: string;
  date: string;
  className: string;
  subject: string;
  title: string;
  totalMarks: number;
  avgScore?: number;
  status: "Scheduled" | "Completed";
}

export interface TeacherFeedbackItem {
  id: string;
  school_id: string;
  campus_id: string;
  date: string;
  type: "Suggestion" | "Complaint" | "Feedback";
  subject: string;
  detail: string;
  status: "Open" | "In Review" | "Resolved";
  response?: string;
}

const TEACHER_STUDENTS: Student[] = MOCK_STUDENTS.filter(
  (s) => s.className === "Class One-A" || s.className === "Nursery-A"
);

const INITIAL_DIARY: DiaryEntry[] = [
  {
    id: "dry-1",
    school_id: "sch-1",
    campus_id: "cmp-1",
    date: "2026-12-08",
    className: "Class One-A",
    subject: "English",
    title: "Workbook Page 42 — Nouns & Verbs",
    instructions:
      "Complete Exercises A & B neatly in the English notebook and practice reading aloud.",
  },
  {
    id: "dry-2",
    school_id: "sch-1",
    campus_id: "cmp-1",
    date: "2026-12-08",
    className: "Class One-A",
    subject: "Mathematics",
    title: "2-Digit Addition Practice Sheet",
    instructions:
      "Solve questions 1–10 on page 58. Show carry-over steps clearly.",
  },
  {
    id: "dry-3",
    school_id: "sch-1",
    campus_id: "cmp-1",
    date: "2026-12-07",
    className: "Nursery-A",
    subject: "Phonics",
    title: "Letter Sounds M, N, O",
    instructions: "Trace the letters and color the matching pictures.",
  },
];

const INITIAL_ONLINE: TeacherOnlineClass[] = [
  {
    id: "ton-1",
    school_id: "sch-1",
    campus_id: "cmp-1",
    date: "2026-12-09",
    time: "10:00 AM",
    className: "Class One-A",
    subject: "English Grammar",
    platform: "Zoom",
    meetingUrl: "https://zoom.us/j/8849201122",
    status: "Scheduled",
  },
  {
    id: "ton-2",
    school_id: "sch-1",
    campus_id: "cmp-1",
    date: "2026-12-08",
    time: "10:00 AM",
    className: "Class One-A",
    subject: "Reading Circle",
    platform: "Google Meet",
    meetingUrl: "https://meet.google.com/abc-defg-hij",
    status: "Completed",
  },
];

const INITIAL_TESTS: TeacherTest[] = [
  {
    id: "tt-1",
    school_id: "sch-1",
    campus_id: "cmp-1",
    date: "2026-12-12",
    className: "Class One-A",
    subject: "English",
    title: "Reading Comprehension Quiz",
    totalMarks: 25,
    status: "Scheduled",
  },
  {
    id: "tt-2",
    school_id: "sch-1",
    campus_id: "cmp-1",
    date: "2026-12-04",
    className: "Class One-A",
    subject: "Mathematics",
    title: "Chapter 5 Addition Quiz",
    totalMarks: 25,
    avgScore: 21.4,
    status: "Completed",
  },
];

const INITIAL_FEEDBACK: TeacherFeedbackItem[] = [
  {
    id: "tf-1",
    school_id: "sch-1",
    campus_id: "cmp-1",
    date: "2026-12-05",
    type: "Suggestion",
    subject: "Add Extra Reading Corner Books",
    detail:
      "Class One-A students finish weekly storybooks quickly and would love a refreshed Urdu & English shelf.",
    status: "In Review",
    response: "Order sent to library vendor by School Admin.",
  },
];

interface TeacherContextValue {
  students: Student[];
  attendance: Record<string, AttendanceStatus>;
  diary: DiaryEntry[];
  onlineClasses: TeacherOnlineClass[];
  tests: TeacherTest[];
  examMarks: Record<string, number>;
  feedback: TeacherFeedbackItem[];
  setStudentAttendance: (studentId: string, status: AttendanceStatus) => void;
  markAllPresent: (studentIds: string[]) => void;
  addDiaryEntry: (entry: Omit<DiaryEntry, "id" | "school_id" | "campus_id">) => void;
  addOnlineClass: (
    item: Omit<TeacherOnlineClass, "id" | "school_id" | "campus_id" | "status">
  ) => void;
  addTest: (
    test: Omit<TeacherTest, "id" | "school_id" | "campus_id" | "status">
  ) => void;
  setExamMark: (studentId: string, score: number) => void;
  /** Returns the new row id (design toast "<id> submitted. Status: Open."). */
  addFeedback: (
    item: Omit<TeacherFeedbackItem, "id" | "school_id" | "campus_id" | "status">
  ) => string;
}

const TeacherContext = createContext<TeacherContextValue | null>(null);

export function TeacherProvider({ children }: { children: React.ReactNode }) {
  const [attendance, setAttendance] = useState<Record<string, AttendanceStatus>>({
    "ST-2601": "Present",
    "ST-2602": "Present",
    "ST-2603": "Late",
    "ST-2604": "Present",
  });
  const [diary, setDiary] = useState<DiaryEntry[]>(INITIAL_DIARY);
  const [onlineClasses, setOnlineClasses] =
    useState<TeacherOnlineClass[]>(INITIAL_ONLINE);
  const [tests, setTests] = useState<TeacherTest[]>(INITIAL_TESTS);
  const [examMarks, setExamMarks] = useState<Record<string, number>>({
    "ST-2601": 88,
    "ST-2602": 79,
    "ST-2603": 92,
    "ST-2604": 85,
  });
  const [feedback, setFeedback] =
    useState<TeacherFeedbackItem[]>(INITIAL_FEEDBACK);

  const setStudentAttendance = useCallback(
    (studentId: string, status: AttendanceStatus) => {
      setAttendance((prev) => ({ ...prev, [studentId]: status }));
    },
    []
  );

  const markAllPresent = useCallback((studentIds: string[]) => {
    setAttendance((prev) => {
      const next = { ...prev };
      studentIds.forEach((id) => {
        next[id] = "Present";
      });
      return next;
    });
  }, []);

  const addDiaryEntry = useCallback(
    (entry: Omit<DiaryEntry, "id" | "school_id" | "campus_id">) => {
      setDiary((prev) => [
        { ...entry, id: `dry-${Date.now()}`, school_id: "sch-1", campus_id: "cmp-1" },
        ...prev,
      ]);
    },
    []
  );

  const addOnlineClass = useCallback(
    (
      item: Omit<TeacherOnlineClass, "id" | "school_id" | "campus_id" | "status">
    ) => {
      setOnlineClasses((prev) => [
        {
          ...item,
          id: `ton-${Date.now()}`,
          school_id: "sch-1",
          campus_id: "cmp-1",
          status: "Scheduled",
        },
        ...prev,
      ]);
    },
    []
  );

  const addTest = useCallback(
    (test: Omit<TeacherTest, "id" | "school_id" | "campus_id" | "status">) => {
      setTests((prev) => [
        {
          ...test,
          id: `tt-${Date.now()}`,
          school_id: "sch-1",
          campus_id: "cmp-1",
          status: "Scheduled",
        },
        ...prev,
      ]);
    },
    []
  );

  const setExamMark = useCallback((studentId: string, score: number) => {
    setExamMarks((prev) => ({
      ...prev,
      [studentId]: Math.max(0, Math.min(100, score)),
    }));
  }, []);

  const addFeedback = useCallback(
    (
      item: Omit<TeacherFeedbackItem, "id" | "school_id" | "campus_id" | "status">
    ) => {
      const id = `tf-${Date.now()}`;
      setFeedback((prev) => [
        {
          ...item,
          id,
          school_id: "sch-1",
          campus_id: "cmp-1",
          status: "Open",
        },
        ...prev,
      ]);
      return id;
    },
    []
  );

  const value = useMemo<TeacherContextValue>(
    () => ({
      students: TEACHER_STUDENTS,
      attendance,
      diary,
      onlineClasses,
      tests,
      examMarks,
      feedback,
      setStudentAttendance,
      markAllPresent,
      addDiaryEntry,
      addOnlineClass,
      addTest,
      setExamMark,
      addFeedback,
    }),
    [
      addDiaryEntry,
      addFeedback,
      addOnlineClass,
      addTest,
      attendance,
      diary,
      examMarks,
      feedback,
      markAllPresent,
      onlineClasses,
      setExamMark,
      setStudentAttendance,
      tests,
    ]
  );

  return (
    <TeacherContext.Provider value={value}>{children}</TeacherContext.Provider>
  );
}

export function useTeacher() {
  const ctx = useContext(TeacherContext);
  if (!ctx) {
    throw new Error("useTeacher must be used inside <TeacherProvider>");
  }
  return ctx;
}
