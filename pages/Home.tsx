
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../db';
import { Habit, HabitLog, MoodLog } from '../types';
import { 
  CheckCircle2, 
  Target, 
  Smile, 
  TrendingUp, 
  Sparkles, 
  Plus,
  Dumbbell,
  Book,
  Clock,
  Activity,
  BarChart2,
  Heart,
  X,
  PieChart,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Zap
} from 'lucide-react';
import { getDailyMotivation } from '../geminiService';
import { format, addDays, isSameDay } from 'date-fns';

const IconMap: Record<string, any> = {
  'ic_gym': Dumbbell,
  'ic_book': Book,
  'ic_clock': Clock,
  'default': Activity
};

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [mood, setMood] = useState<MoodLog>({
    date: new Date().toISOString().split('T')[0],
    moodScore: 5,
    motivationScore: 5
  });
  const [motivation, setMotivation] = useState<string>("Loading your daily spark...");
  const [showMoodPicker, setShowMoodPicker] = useState(false);
  
  const today = new Date().toISOString().split('T')[0];

  const refreshData = useCallback(() => {
    setHabits(db.getHabits());
    setLogs(db.getLogs());
    const allMoods = db.getMoodLogs();
    const todayMood = allMoods.find(m => m.date === today);
    if (todayMood) setMood(todayMood);
  }, [today]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const currentWeekDays = useMemo(() => {
    const now = new Date();
    const day = now.getDay();
    const diffToMonday = day === 0 ? -6 : 1 - day;
    const start = new Date(now);
    start.setDate(now.getDate() + diffToMonday);
    start.setHours(0, 0, 0, 0);

    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, []);

  const streaks = useMemo(() => {
    return habits.map(h => ({ id: h.id, ...db.getHabitStreaks(h.id) }));
  }, [habits, logs]);

  const totalStreak = useMemo(() => {
    if (streaks.length === 0) return 0;
    return Math.max(...streaks.map(s => s.current));
  }, [streaks]);

  const completionRate = useMemo(() => {
    const todayLogs = logs.filter(l => l.date === today);
    return habits.length > 0 ? Math.round((todayLogs.length / habits.length) * 100) : 0;
  }, [logs, habits, today]);

  useEffect(() => {
    if (habits.length > 0) {
      getDailyMotivation(completionRate, mood.moodScore).then(setMotivation);
    }
  }, [completionRate, mood.moodScore, habits.length]);

  const onCheckClick = (habitId: number, date: string, isChecked: boolean) => {
    db.handleCheck(habitId, date, isChecked);
    refreshData();
  };

  const handleMoodSelect = (score: number) => {
    const updated = { ...mood, moodScore: score, motivationScore: score };
    setMood(updated);
    db.upsertMood(updated);
    setShowMoodPicker(false);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-32 pt-4">
      {/* Notion-style Header */}
      <div className="px-4 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="notion-highlight text-xs font-bold text-blue-600 uppercase tracking-widest">Dashboard</span>
          </div>
          <h1 className="text-4xl font-extrabold text-[#37352f] tracking-tight">
            Habit <span className="text-slate-400">Tracker</span>
          </h1>
          <p className="text-slate-400 font-medium">{format(new Date(), 'MMMM yyyy')}</p>
        </div>
        
        <div className="flex gap-3">
          <button 
            onClick={() => setShowMoodPicker(true)}
            className="bg-[#fef1f2] text-[#e11d48] px-5 py-2.5 rounded-full text-sm font-bold hover:bg-[#ffe4e6] transition-all flex items-center gap-2"
          >
            <Heart className="w-4 h-4 fill-current" />
            Mood
          </button>
          <button 
            onClick={() => navigate('/stats')}
            className="bg-[#f0f9ff] text-[#0369a1] px-5 py-2.5 rounded-full text-sm font-bold hover:bg-[#e0f2fe] transition-all flex items-center gap-2"
          >
            <BarChart2 className="w-4 h-4" />
            Stats
          </button>
        </div>
      </div>

      {/* Progress Dashboard Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 px-4">
        <div className="bg-emerald-50/50 p-6 rounded-3xl border border-emerald-100 flex flex-col justify-between h-40 group hover:shadow-lg transition-all">
          <div className="flex justify-between items-start">
            <div className="bg-white p-2.5 rounded-xl shadow-sm">
              <CheckCircle2 className="w-6 h-6 text-emerald-500" />
            </div>
            <span className="text-emerald-700 text-xs font-bold bg-emerald-100 px-2 py-1 rounded-lg">Today</span>
          </div>
          <div>
             <p className="text-3xl font-black text-emerald-900">{completionRate}%</p>
             <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mt-1">Goal Completion</p>
          </div>
        </div>

        <div className="bg-amber-50/50 p-6 rounded-3xl border border-amber-100 flex flex-col justify-between h-40 group hover:shadow-lg transition-all">
          <div className="flex justify-between items-start">
            <div className="bg-white p-2.5 rounded-xl shadow-sm">
              <Smile className="w-6 h-6 text-amber-500" />
            </div>
          </div>
          <div>
             <p className="text-3xl font-black text-amber-900">{mood.moodScore}/10</p>
             <p className="text-xs font-bold text-amber-600 uppercase tracking-widest mt-1">Daily Spirit</p>
          </div>
        </div>

        <div className="bg-[#37352f] p-6 rounded-3xl border border-slate-700 flex flex-col justify-between h-40 group hover:shadow-lg transition-all text-white">
          <div className="flex justify-between items-start">
            <div className="bg-white/10 p-2.5 rounded-xl shadow-sm">
              <Zap className="w-6 h-6 text-amber-300" />
            </div>
            <span className="text-amber-200 text-[10px] font-black uppercase tracking-widest">Global Streak</span>
          </div>
          <div>
             <p className="text-4xl font-black">{totalStreak} <span className="text-lg font-medium text-slate-400">Days</span></p>
             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Consistency Drive</p>
          </div>
        </div>
      </div>

      {/* Habit Checklist Grid */}
      <div className="px-4 space-y-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xl font-bold text-[#37352f] flex items-center gap-2">
             <Calendar className="w-5 h-5 text-slate-400" />
             Weekly Roadmap
          </h3>
          <div className="flex gap-2">
            <button className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors"><ChevronLeft className="w-5 h-5" /></button>
            <button className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors"><ChevronRight className="w-5 h-5" /></button>
          </div>
        </div>

        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto hide-scrollbar">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-slate-50 bg-slate-50/50">
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] w-64">Habit Name</th>
                  {currentWeekDays.map(day => (
                    <th key={day.toISOString()} className="px-4 py-4 text-center">
                      <div className={`flex flex-col items-center p-1 rounded-xl transition-all ${isSameDay(day, new Date()) ? 'bg-indigo-50 text-indigo-600' : 'text-slate-400'}`}>
                        <span className="text-[10px] font-bold uppercase tracking-widest">{format(day, 'EEE')}</span>
                        <span className="text-lg font-black">{format(day, 'd')}</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {habits.map(habit => {
                  const habitStreak = streaks.find(s => s.id === habit.id)?.current || 0;
                  return (
                    <tr key={habit.id} className="hover:bg-slate-50/50 transition-all group">
                      <td className="px-6 py-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0 shadow-sm" style={{ backgroundColor: habit.color }}>
                            {React.createElement(IconMap[habit.iconName] || IconMap['default'], { className: 'w-4 h-4' })}
                          </div>
                          <div className="flex flex-col truncate">
                            <span className="font-bold text-slate-700 text-sm">{habit.name}</span>
                            <span className="text-[9px] font-black uppercase text-amber-500 tracking-tighter">Streak: {habitStreak}d</span>
                          </div>
                        </div>
                      </td>
                      {currentWeekDays.map(day => {
                        const dateStr = format(day, 'yyyy-MM-dd');
                        const isCompleted = logs.some(l => l.habitId === habit.id && l.date === dateStr);
                        const isFuture = day > new Date();
                        
                        return (
                          <td key={dateStr} className="px-4 py-6 text-center">
                            <button
                              disabled={isFuture}
                              onClick={() => onCheckClick(habit.id, dateStr, !isCompleted)}
                              className={`w-8 h-8 rounded-xl border-2 flex items-center justify-center transition-all mx-auto ${
                                isCompleted 
                                  ? 'bg-emerald-500 border-emerald-500 text-white shadow-md shadow-emerald-100 scale-110' 
                                  : isFuture 
                                    ? 'border-slate-100 bg-slate-50/30 cursor-not-allowed text-transparent'
                                    : 'border-slate-200 bg-white hover:border-indigo-400 hover:scale-105 text-transparent'
                              }`}
                            >
                              <CheckCircle2 className="w-5 h-5" />
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
                {habits.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-20 text-center text-slate-400 font-medium">
                       No habits tracked. Start by adding a new one.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Motivation Section & Footer Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 px-4">
        <div className="bg-[#37352f] rounded-[2.5rem] p-10 text-white relative overflow-hidden flex flex-col justify-center min-h-[200px] shadow-xl">
           <div className="relative z-10 space-y-6">
              <div className="flex items-center gap-2">
                 <div className="p-2 bg-white/10 rounded-xl">
                    <Sparkles className="w-5 h-5 text-indigo-300" />
                 </div>
                 <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-300">Growth Spark</span>
              </div>
              <p className="text-xl font-medium leading-relaxed italic text-slate-200">
                "{motivation}"
              </p>
           </div>
           <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
        </div>

        <div className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-sm flex flex-col justify-center gap-6">
           <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400">
                 <PieChart className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-slate-800">Operational Breakdown</h4>
                <p className="text-sm text-slate-400">Monthly Performance Cycles</p>
              </div>
           </div>
           
           <div className="space-y-4">
              {[
                { label: 'Consistency', progress: completionRate, color: 'bg-emerald-500' },
                { label: 'Discipline', progress: totalStreak > 0 ? 90 : 20, color: 'bg-amber-500' },
                { label: 'Drive', progress: mood.motivationScore * 10, color: 'bg-indigo-500' },
              ].map(item => (
                <div key={item.label} className="space-y-1">
                   <div className="flex justify-between text-[10px] font-black uppercase text-slate-400 tracking-widest">
                      <span>{item.label}</span>
                      <span>{item.progress}%</span>
                   </div>
                   <div className="h-2 w-full bg-slate-50 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-1000 ${item.color}`}
                        style={{ width: `${item.progress}%` }}
                      />
                   </div>
                </div>
              ))}
           </div>
        </div>
      </div>

      {/* Mood Picker Modal */}
      {showMoodPicker && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl animate-in fade-in zoom-in-95 duration-200 border border-slate-100">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-[#37352f]">Daily State</h3>
              <button onClick={() => setShowMoodPicker(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            <p className="text-slate-500 font-medium text-sm mb-8 italic">"How are you feeling today?"</p>
            <div className="grid grid-cols-5 gap-3">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                <button
                  key={num}
                  onClick={() => handleMoodSelect(num)}
                  className={`aspect-square flex items-center justify-center rounded-2xl font-black text-lg transition-all active:scale-90 ${
                    mood.moodScore === num 
                    ? 'bg-[#e11d48] text-white shadow-lg shadow-rose-200' 
                    : 'bg-slate-50 text-slate-400 hover:bg-slate-100'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
            <div className="flex justify-between mt-6 text-[10px] font-black uppercase tracking-widest text-slate-300 px-1">
              <span>Low</span>
              <span>Excellent</span>
            </div>
          </div>
        </div>
      )}

      {/* Floating Action Button */}
      <button 
        onClick={() => navigate('/settings')} 
        className="fixed bottom-24 right-6 md:bottom-12 md:right-12 w-16 h-16 bg-[#37352f] rounded-full text-white shadow-2xl flex items-center justify-center hover:scale-110 transition-all z-40 active:scale-95 group"
      >
        <Plus className="w-8 h-8 group-hover:rotate-90 transition-transform" strokeWidth={3} />
      </button>
    </div>
  );
};

export default Home;
