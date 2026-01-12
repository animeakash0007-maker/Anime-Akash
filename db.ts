
import { Habit, HabitLog, MoodLog, UserProfile } from './types';
// FIX: Removed subDays and parseISO as they were reported as missing from date-fns exports in this environment.
import { format, isSameDay } from 'date-fns';

const STORAGE_KEYS = {
  HABITS: 'habit_tracker_habits',
  LOGS: 'habit_tracker_logs',
  MOODS: 'habit_tracker_moods',
  PROFILE: 'habit_tracker_profile',
};

const DEFAULT_HABITS: Habit[] = [
  { id: 1, name: 'Morning Meditation', iconName: 'ic_clock', color: '#6366f1' },
  { id: 2, name: 'Read 20 Pages', iconName: 'ic_book', color: '#10b981' },
  { id: 3, name: 'Gym Workout', iconName: 'ic_gym', color: '#f59e0b' },
];

const DEFAULT_PROFILE: UserProfile = {
  name: 'Habit Explorer',
  dob: '1995-01-01',
  height: 175,
  weight: 70
};

export const db = {
  getHabits: (): Habit[] => {
    const data = localStorage.getItem(STORAGE_KEYS.HABITS);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(DEFAULT_HABITS));
      return DEFAULT_HABITS;
    }
    return JSON.parse(data);
  },

  saveHabit: (habit: Omit<Habit, 'id'>) => {
    const habits = db.getHabits();
    const newHabit = { ...habit, id: Date.now() };
    localStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify([...habits, newHabit]));
  },

  deleteHabit: (id: number) => {
    const habits = db.getHabits();
    localStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(habits.filter(h => h.id !== id)));
    const logs = db.getLogs();
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs.filter(l => l.habitId !== id)));
  },

  getLogs: (): HabitLog[] => {
    const data = localStorage.getItem(STORAGE_KEYS.LOGS);
    return data ? JSON.parse(data) : [];
  },

  handleCheck: (habitId: number, date: string, isChecked: boolean) => {
    const logs = db.getLogs();
    if (isChecked) {
      const newLog: HabitLog = {
        id: Date.now(),
        habitId,
        date,
        isCompleted: true
      };
      localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify([...logs, newLog]));
    } else {
      const filteredLogs = logs.filter(l => !(l.habitId === habitId && l.date === date));
      localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(filteredLogs));
    }
  },

  getMoodLogs: (): MoodLog[] => {
    const data = localStorage.getItem(STORAGE_KEYS.MOODS);
    return data ? JSON.parse(data) : [];
  },

  upsertMood: (mood: MoodLog) => {
    const moods = db.getMoodLogs();
    const existingIndex = moods.findIndex(m => m.date === mood.date);
    if (existingIndex > -1) {
      const updated = [...moods];
      updated[existingIndex] = mood;
      localStorage.setItem(STORAGE_KEYS.MOODS, JSON.stringify(updated));
    } else {
      localStorage.setItem(STORAGE_KEYS.MOODS, JSON.stringify([...moods, mood]));
    }
  },

  getUserProfile: (): UserProfile => {
    const data = localStorage.getItem(STORAGE_KEYS.PROFILE);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(DEFAULT_PROFILE));
      return DEFAULT_PROFILE;
    }
    return JSON.parse(data);
  },

  saveUserProfile: (profile: UserProfile) => {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  },

  // Advanced Analytics Helpers
  getHabitStreaks: (habitId: number) => {
    const logs = db.getLogs()
      .filter(l => l.habitId === habitId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    if (logs.length === 0) return { current: 0, longest: 0 };

    let current = 0;
    let longest = 0;
    let tempStreak = 0;
    
    const today = new Date();
    today.setHours(0,0,0,0);
    // FIX: Replaced subDays with addDays helper
    const yesterday = addDays(today, -1);
    
    // Check if current streak is still alive (done today or yesterday)
    const latestDate = new Date(logs[0].date);
    latestDate.setHours(0,0,0,0);
    
    const isStillActive = isSameDay(latestDate, today) || isSameDay(latestDate, yesterday);
    
    if (isStillActive) {
      let checkDate = latestDate;
      for (const log of logs) {
        const logDate = new Date(log.date);
        logDate.setHours(0,0,0,0);
        if (isSameDay(logDate, checkDate)) {
          current++;
          // FIX: Replaced subDays with addDays helper
          checkDate = addDays(checkDate, -1);
        } else {
          break;
        }
      }
    }

    // Longest Streak
    const sortedAsc = [...logs].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    let prevDate: Date | null = null;
    for (const log of sortedAsc) {
      const logDate = new Date(log.date);
      logDate.setHours(0,0,0,0);
      
      if (!prevDate) {
        tempStreak = 1;
      } else {
        const expectedNext = addDays(prevDate, 1);
        if (isSameDay(logDate, expectedNext)) {
          tempStreak++;
        } else {
          tempStreak = 1;
        }
      }
      longest = Math.max(longest, tempStreak);
      prevDate = logDate;
    }

    return { current, longest };
  }
};

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}
