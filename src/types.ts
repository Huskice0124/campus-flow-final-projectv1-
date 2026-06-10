/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Timetable Item for Course
export interface TimetableEvent {
  id: string;
  name: string;
  classroom: string;
  dayOfWeek: number; // 1 = Mon, 2 = Tue, 3 = Wed, 4 = Thu, 5 = Fri, 6 = Sat, 7 = Sun
  startTime: string; // e.g., "10:00"
  endTime: string;   // e.g., "12:00"
  color: string;     // preset tailwind background configurations
  isCompulsory: boolean; // 必修/選修
  teacher?: string;
}

// To-Do Task Item with auto-sync capability
export interface TaskItem {
  id: string;
  title: string;
  completed: boolean;
  dueDate: string; // YYYY-MM-DD
  priority: "high" | "medium" | "low";
  remarks?: string;
  syncToCalendar: boolean; // 是否自動連動行程表
}

// Part-time wage calculation and shifts tracking
export interface ShiftItem {
  id: string;
  jobName: string;
  date: string; // YYYY-MM-DD
  startTime: string; // e.g., "14:00"
  endTime: string;   // e.g., "18:00"
  hourlyWage: number; // 時薪 (TWD)
  location?: string;
  isPaid: boolean; // 是否已落袋（已發薪/未發薪）
  notes?: string;
}

// Integrated Notebook with AI learning insights
export interface StudyNote {
  id: string;
  title: string;
  content: string;
  courseId?: string; // 關聯的課程
  createdAt: string;
  aiSummary?: string; // AI generated key points
  aiQuiz?: string;    // AI generated review quiz
  isAnalyzing?: boolean;
}

// Weekly targeted goals
export interface WeeklyGoal {
  id: string;
  text: string;
  completed: boolean;
}

// Global user simulation state
export interface UserProfile {
  name: string;
  department: string;
  avatarUrl?: string;
  monthlyTargetIncome: number; // e.g., 15000 TWD
}
