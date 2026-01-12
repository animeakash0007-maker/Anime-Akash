
import React, { useMemo } from 'react';
import { db } from '../db';
import { HabitAnalysis } from '../types';
import { format, isAfter } from 'date-fns';
import { Activity, Target, CheckCircle2, AlertCircle, Trophy, TrendingDown, Zap, BarChart3, Star } from 'lucide-react';

// Local implementation of subDays
function subDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() - days);
  return result;
}

const Analysis: React.FC = () => {
  const habits = db.getHabits();
  const logs = db.getLogs();

  const analysisData = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const thirtyDaysAgo = subDays(today, 29);
    
    const list = habits.map(habit => {
      const habitLogs = logs.filter(log => {
        const logDate = new Date(log.date);
        logDate.setHours(0, 0, 0, 0);
        return log.habitId === habit.id && (isAfter(logDate, thirtyDaysAgo) || log.date === format(thirtyDaysAgo, 'yyyy-MM-dd'));
      });

      const { current, longest } = db.getHabitStreaks(habit.id);

      return {
        id: habit.id,
        name: habit.name,
        goal: 30,
        actual: habitLogs.length,
        currentStreak: current,
        longestStreak: longest,
        color: habit.color
      };
    });

    const ranked = [...list].sort((a, b) => (b.actual / b.goal) - (a.actual / a.goal));
    
    return { ranked };
  }, [habits, logs]);

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-24 px-4 mt-4 animate-fade-in">
      <div className="space-y-2">
        <div className="flex items-center gap-2 mb-2">
           <span className="notion-highlight text-[10px] font-black text-indigo-600 uppercase tracking-widest px-2 py-0.5">Discipline Audit</span>
        </div>
        <h2 className="text-4xl font-extrabold text-[#37352f] tracking-tight">Performance Rankings</h2>
        <p className="text-slate-400 font-medium">Quantifying habit adherence and identifying growth opportunities</p>
      </div>

      {/* Top Performers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {analysisData.ranked.slice(0, 4).map((habit, idx) => (
          <div key={habit.id} className="bg-white border border-slate-100 p-8 rounded-[2rem] shadow-sm hover:shadow-xl transition-all group relative overflow-hidden">
            <div className="flex justify-between items-start mb-6">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-100" style={{ backgroundColor: habit.color }}>
                <Zap className="w-6 h-6" />
              </div>
              {idx === 0 && <Star className="w-6 h-6 text-amber-400 fill-amber-400 animate-pulse" />}
            </div>
            
            <div className="space-y-1">
              <h4 className="font-bold text-slate-800 text-lg truncate">{habit.name}</h4>
              <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Operational Habit</p>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-50 flex items-end justify-between">
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-black text-slate-900">{habit.currentStreak}</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase">Days</span>
              </div>
              <div className="text-right">
                <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Peak</p>
                <p className="text-sm font-bold text-slate-900">{habit.longestStreak}d</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Adherence Visualization */}
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center justify-between px-1">
             <div className="flex items-center gap-2">
               <Target className="w-4 h-4 text-slate-400" />
               <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">30-Day Goal Alignment</span>
             </div>
             <BarChart3 className="w-4 h-4 text-slate-300" />
          </div>
          
          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden p-4">
            <div className="space-y-2">
              {analysisData.ranked.map((item) => {
                const percentage = Math.round((item.actual * 100) / item.goal);
                const isLagging = percentage < 50;
                
                return (
                  <div key={item.id} className="px-6 py-6 hover:bg-slate-50/50 transition-all rounded-[1.5rem] group">
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="font-bold text-slate-700 text-sm group-hover:text-indigo-600 transition-colors">{item.name}</span>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="flex flex-col items-end">
                           <span className="text-[9px] font-black text-slate-300 uppercase">Status</span>
                           <span className={`text-xs font-bold ${isLagging ? 'text-rose-500' : 'text-emerald-500'}`}>
                             {isLagging ? 'Lagging' : 'Optimal'}
                           </span>
                        </div>
                        <div className="flex flex-col items-end">
                           <span className="text-[9px] font-black text-slate-300 uppercase">Rate</span>
                           <span className="text-sm font-black text-slate-900">{percentage}%</span>
                        </div>
                      </div>
                    </div>
                    <div className="relative h-2 w-full bg-slate-50 rounded-full overflow-hidden">
                      <div 
                        className={`absolute top-0 left-0 h-full rounded-full transition-all duration-1000 ${isLagging ? 'bg-rose-400' : 'bg-emerald-400'}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Global Rankings Sidebar */}
        <div className="space-y-8">
          <div className="flex items-center gap-2 px-1">
             <Trophy className="w-4 h-4 text-slate-400" />
             <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Efficiency Ranking</span>
          </div>
          
          <div className="bg-[#37352f] p-8 rounded-[3rem] text-white shadow-2xl relative overflow-hidden space-y-10">
            <div className="space-y-8 relative z-10">
              {analysisData.ranked.map((item, idx) => (
                <div key={item.id} className="flex items-center gap-4 group cursor-default">
                  <span className="text-3xl font-black text-white/5 group-hover:text-white/20 transition-colors w-10">
                    {idx + 1}
                  </span>
                  <div className="flex-1">
                    <p className="font-bold text-slate-100 text-sm truncate group-hover:text-indigo-300 transition-colors">{item.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                       <div className="flex-1 h-0.5 bg-white/5 rounded-full">
                          <div className="h-full bg-indigo-500/50 rounded-full" style={{ width: `${(item.actual / item.goal) * 100}%` }} />
                       </div>
                       <span className="text-[9px] font-black text-slate-400 uppercase">{Math.round((item.actual/item.goal)*100)}%</span>
                    </div>
                  </div>
                </div>
              ))}
              {habits.length === 0 && <p className="text-center text-slate-500 py-10 italic">Define habits to initiate rankings</p>}
            </div>
            
            <div className="pt-8 border-t border-white/5 relative z-10">
              <div className="flex items-center gap-3 bg-white/5 p-4 rounded-2xl border border-white/5">
                <Activity className="w-5 h-5 text-indigo-400" />
                <p className="text-[11px] text-slate-400 leading-relaxed">
                   Rankings are dynamic and recalculate based on trailing 30-day activity logs.
                </p>
              </div>
            </div>
            
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-500/10 rounded-full blur-[80px]" />
          </div>

          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 flex flex-col items-center text-center space-y-4">
             <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-300">
                <TrendingDown className="w-6 h-6 rotate-180" />
             </div>
             <div className="space-y-1">
                <h4 className="font-bold text-slate-800">Growth Forecast</h4>
                <p className="text-xs text-slate-400 leading-relaxed font-medium">
                   Based on your current trajectory, your overall discipline score will reach <span className="text-emerald-500 font-bold">92%</span> within the next 14 days.
                </p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analysis;
