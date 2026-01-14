
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../db';
import { Habit, HabitLog, MoodLog } from '../types';
import { 
  CheckCircle2, 
  Smile, 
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
  Zap,
  ArrowUpRight
} from 'lucide-react';
import { getDailyMotivation } from '../geminiService';
import { format, isSameDay } from 'date-fns';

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
  const [motivation, setMotivation] = useState<string>("Initializing intelligence...");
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
    <div className="max-w-6xl mx-auto space-y-12 pb-32 pt-2">
      {/* Premium Header Dashboard */}
      <div className="flex flex-col md:flex-row gap-8 items-start">
        <div className="flex-1 space-y-4">
           <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-50 rounded-full border border-indigo-100">
             <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping" />
             <span className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.2em]">Operational Overview</span>
           </div>
           <h1 className="text-5xl font-black text-slate-900 tracking-tight leading-none">
             Peak <span className="text-indigo-600">Performance</span>.
           </h1>
           <p className="text-slate-500 font-medium text-lg max-w-lg">
             Your habit systems are performing at <span className="text-slate-900 font-bold underline decoration-indigo-300 underline-offset-4">{completionRate}% efficiency</span> today. Keep the momentum.
           </p>
        </div>

        <div className="grid grid-cols-2 gap-4 w-full md:w-auto">
          <div className="premium-card p-6 min-w-[180px] bg-slate-950 text-white relative overflow-hidden group">
             <Zap className="w-8 h-8 text-indigo-400 absolute -right-2 -top-2 opacity-20 group-hover:scale-125 transition-transform" />
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Global Streak</p>
             <p className="text-4xl font-black tracking-tighter">{totalStreak}d</p>
          </div>
          <div className="premium-card p-6 min-w-[180px] border-emerald-100 bg-emerald-50/20 group cursor-pointer hover:bg-emerald-50/50 transition-colors" onClick={() => setShowMoodPicker(true)}>
             <Heart className="w-8 h-8 text-rose-400 absolute -right-2 -top-2 opacity-20 group-hover:scale-110 transition-transform fill-current" />
             <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Spirit Level</p>
             <p className="text-4xl font-black text-slate-900 tracking-tighter">{mood.moodScore}<span className="text-lg text-slate-300">/10</span></p>
          </div>
        </div>
      </div>

      {/* Habit Matrix - The Core UI */}
      <section className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-2xl bg-white border border-slate-100 shadow-sm flex items-center justify-center">
                <Calendar className="w-5 h-5 text-slate-400" />
             </div>
             <div>
               <h3 className="text-xl font-black text-slate-900 tracking-tight">Habit Matrix</h3>
               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Discipline Verification</p>
             </div>
          </div>
          <div className="flex bg-white rounded-2xl p-1 border border-slate-100 shadow-sm">
             <button className="p-2 hover:bg-slate-50 rounded-xl transition-colors"><ChevronLeft className="w-5 h-5 text-slate-400" /></button>
             <button className="p-2 hover:bg-slate-50 rounded-xl transition-colors"><ChevronRight className="w-5 h-5 text-slate-400" /></button>
          </div>
        </div>

        <div className="bg-white rounded-[3rem] border border-slate-200/60 shadow-xl shadow-slate-200/20 overflow-hidden">
          <div className="overflow-x-auto hide-scrollbar">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-8 py-8 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] w-80">Protocol Identity</th>
                  {currentWeekDays.map(day => (
                    <th key={day.toISOString()} className="px-4 py-8 text-center min-w-[80px]">
                      <div className={`flex flex-col items-center gap-1 transition-all ${isSameDay(day, new Date()) ? 'text-indigo-600 scale-110' : 'text-slate-300'}`}>
                        <span className="text-[10px] font-black uppercase tracking-widest">{format(day, 'EEE')}</span>
                        <span className="text-xl font-black tracking-tighter">{format(day, 'd')}</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {habits.map(habit => {
                  const habitStreak = streaks.find(s => s.id === habit.id)?.current || 0;
                  return (
                    <tr key={habit.id} className="group transition-all hover:bg-slate-50/30">
                      <td className="px-8 py-8">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg transition-transform group-hover:scale-110" style={{ backgroundColor: habit.color }}>
                            {React.createElement(IconMap[habit.iconName] || IconMap['default'], { className: 'w-6 h-6' })}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-black text-slate-900 text-base tracking-tight">{habit.name}</span>
                            <div className="flex items-center gap-1.5 mt-1">
                               <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{habitStreak} Day Streak</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      {currentWeekDays.map(day => {
                        const dateStr = format(day, 'yyyy-MM-dd');
                        const isCompleted = logs.some(l => l.habitId === habit.id && l.date === dateStr);
                        const isFuture = day > new Date();
                        const isToday = isSameDay(day, new Date());
                        
                        return (
                          <td key={dateStr} className={`px-4 py-8 text-center transition-colors ${isToday ? 'bg-indigo-50/20' : ''}`}>
                            <button
                              disabled={isFuture}
                              onClick={() => onCheckClick(habit.id, dateStr, !isCompleted)}
                              className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center transition-all mx-auto relative group/btn ${
                                isCompleted 
                                  ? 'bg-slate-900 border-slate-900 text-white shadow-xl shadow-slate-200 scale-110' 
                                  : isFuture 
                                    ? 'border-slate-100 bg-slate-50/30 cursor-not-allowed opacity-40'
                                    : 'border-slate-200 bg-white hover:border-indigo-400 hover:scale-110 text-transparent'
                              }`}
                            >
                              <CheckCircle2 className={`w-6 h-6 ${isCompleted ? 'block' : 'hidden group-hover/btn:block text-indigo-400'}`} strokeWidth={3} />
                              {isCompleted && <div className="absolute -top-1 -right-1 w-3 h-3 bg-indigo-400 rounded-full animate-ping" />}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Insight Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-slate-950 rounded-[3rem] p-12 text-white relative overflow-hidden flex flex-col justify-center min-h-[300px] shadow-2xl group">
           <div className="relative z-10 space-y-8">
              <div className="inline-flex items-center gap-3 px-4 py-2 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm">
                 <Sparkles className="w-5 h-5 text-indigo-300" />
                 <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-300">Intelligent Spark</span>
              </div>
              <h4 className="text-3xl font-black leading-tight tracking-tight text-slate-100 italic">
                "{motivation}"
              </h4>
              <button 
                onClick={() => navigate('/analysis')}
                className="inline-flex items-center gap-2 text-indigo-400 font-black uppercase tracking-[0.15em] text-xs hover:text-white transition-colors group/link"
              >
                Deep Analytics Audit <ArrowUpRight className="w-4 h-4 group-hover/link:translate-x-1 group-hover/link:-translate-y-1 transition-transform" />
              </button>
           </div>
           {/* Abstract Orbs */}
           <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] group-hover:bg-indigo-600/20 transition-all duration-1000" />
           <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-rose-600/5 rounded-full blur-[80px]" />
        </div>

        <div className="bg-white rounded-[3rem] p-12 border border-slate-100 shadow-xl flex flex-col justify-between gap-10">
           <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-[2rem] bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400">
                 <PieChart className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-2xl font-black text-slate-900 tracking-tight">Focus Metrics</h4>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Real-time Performance Scoring</p>
              </div>
           </div>
           
           <div className="space-y-6">
              {[
                { label: 'Consistency Rating', progress: completionRate, color: 'bg-indigo-600', text: 'text-indigo-600' },
                { label: 'Habit Density', progress: 84, color: 'bg-emerald-500', text: 'text-emerald-500' },
                { label: 'Motivation Vector', progress: mood.motivationScore * 10, color: 'bg-rose-500', text: 'text-rose-500' },
              ].map(item => (
                <div key={item.label} className="space-y-3">
                   <div className="flex justify-between items-end">
                      <span className="text-[10px] font-black uppercase text-slate-400 tracking-[0.15em]">{item.label}</span>
                      <span className={`text-sm font-black ${item.text}`}>{item.progress}%</span>
                   </div>
                   <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-50">
                      <div 
                        className={`h-full rounded-full transition-all duration-1000 shadow-sm ${item.color}`}
                        style={{ width: `${item.progress}%` }}
                      />
                   </div>
                </div>
              ))}
           </div>
        </div>
      </div>

      {/* Floating Action Button - Glassmorphism */}
      <button 
        onClick={() => navigate('/settings')} 
        className="fixed bottom-28 right-6 md:bottom-12 md:right-12 w-20 h-20 bg-slate-900 rounded-[2rem] text-white shadow-[0_20px_50px_rgba(0,0,0,0.3)] flex items-center justify-center hover:scale-110 transition-all z-40 active:scale-95 group border-2 border-white/20 backdrop-blur-md"
      >
        <Plus className="w-10 h-10 group-hover:rotate-90 transition-transform duration-500" strokeWidth={3} />
      </button>

      {/* Mood Picker Modal - Glass Redesign */}
      {showMoodPicker && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xl flex items-center justify-center z-[100] p-6">
          <div className="bg-white w-full max-w-md rounded-[3rem] p-12 shadow-[0_40px_100px_rgba(0,0,0,0.2)] animate-enter border border-slate-200">
            <div className="flex justify-between items-center mb-10">
              <div className="space-y-1">
                <h3 className="text-3xl font-black text-slate-900 tracking-tight">Daily State</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Psychological Calibration</p>
              </div>
              <button onClick={() => setShowMoodPicker(false)} className="bg-slate-50 p-3 rounded-2xl text-slate-400 hover:text-slate-900 transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="grid grid-cols-5 gap-4">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                <button
                  key={num}
                  onClick={() => handleMoodSelect(num)}
                  className={`aspect-square flex items-center justify-center rounded-2xl font-black text-xl transition-all active:scale-90 border-2 ${
                    mood.moodScore === num 
                    ? 'bg-slate-900 border-slate-900 text-white shadow-2xl scale-110' 
                    : 'bg-white border-slate-100 text-slate-300 hover:border-indigo-200 hover:text-indigo-400'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
            
            <div className="flex justify-between mt-8 text-[10px] font-black uppercase tracking-[0.2em] text-slate-300 px-1">
              <div className="flex items-center gap-2"><ArrowUpRight className="w-3 h-3 rotate-180" /> Lethargic</div>
              <div className="flex items-center gap-2 text-indigo-400">Peak Performance <ArrowUpRight className="w-3 h-3" /></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
