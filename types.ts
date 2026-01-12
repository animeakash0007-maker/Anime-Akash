
export interface Habit {
  id: number;
  name: string;
  iconName: string;
  color: string; // Tailwind color class or hex
}

export interface HabitLog {
  id: number;
  habitId: number;
  date: string; // ISO String (YYYY-MM-DD)
  isCompleted: boolean;
}

export interface MoodLog {
  date: string; // ISO String (YYYY-MM-DD)
  moodScore: number; // 1-10
  motivationScore: number; // 1-10
}

export interface UserProfile {
  name: string;
  dob: string; // YYYY-MM-DD
  height: number; // cm
  weight: number; // kg
}

export interface DailySummary {
  date: string;
  completionRate: number;
  moodScore: number;
  motivationScore: number;
}

export interface MonthStat {
  monthName: string;
  completedCount: number;
  progressPercent: number;
}

export interface HabitAnalysis {
  name: string;
  goal: number;
  actual: number;
}
