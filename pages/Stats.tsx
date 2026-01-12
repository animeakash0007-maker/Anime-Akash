
import React, { useMemo } from 'react';
import { db } from '../db';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { format, eachMonthOfInterval, endOfMonth, addMonths, getDaysInMonth, startOfMonth } from 'date-fns';
import { Sparkles, Calendar as CalendarIcon, Heart, TrendingUp, BarChart3, Activity } from 'lucide-react';
import { MonthStat } from '../types';

const Stats: React.FC = () => {
  const habits = db.getHabits();
  const logs = db.getLogs();
  const moods = db.getMoodLogs();
  
  const yearlyStats = useMemo(() => {
    const end = new Date();
    const start = addMonths(end, -11);
    const months = eachMonthOfInterval({ start, end });

    const habitData: any[] = [];
    const monthCards: MonthStat[] = [];

    months.forEach(month => {
      const mStart = startOfMonth(month);
      const mEnd = endOfMonth(month);
      const monthName = format(month, 'MMM');
      const fullMonthName = format(month, 'MMMM');
      
      const monthLogs = logs.filter(l => {
        const d = new Date(l.date);
        return d >= mStart && d <= mEnd;
      });
      
      const completedCount = monthLogs.length;
      const totalHabitsCount = habits.length;
      const daysInThisMonth = getDaysInMonth(month);
      const maxPossible = totalHabitsCount * daysInThisMonth;
      const percentage = maxPossible > 0 ? Math.round((completedCount * 100) / maxPossible) : 0;

      habitData.push({
        name: monthName,
        count: completedCount,
        percentage: percentage
      });

      monthCards.push({
        monthName: fullMonthName,
        completedCount,
        progressPercent: percentage
      });
    });

    return { habitData, monthCards };
  }, [logs, habits]);

  const correlationData = useMemo(() => {
    // Combine mood and completion rate for the last 30 days
    const data: any[] = [];
    for (let i = 29; i >= 0; i--) {
      const date = format(addMonths(new Date(), 0).setDate(new Date().getDate() - i), 'yyyy-MM-dd');
      const dayLogs = logs.filter(l => l.date === date);
      const dayMood = moods.find(m => m.date === date);
      
      const completionRate = habits.length > 0 ? (dayLogs.length / habits.length) * 100 : 0;
      
      data.push({
        date: format(new Date(date), 'MMM d'),
        completion: completionRate,
        mood: (dayMood?.moodScore || 0) * 10 // Scale mood to 100 for comparison
      });
    }
    return data;
  }, [logs, moods, habits]);

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-24 px-4 pt-4 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-2">
            <span className="notion-highlight text-[10px] font-black text-indigo-600 uppercase tracking-widest px-2 py-0.5">Systems Analytics</span>
          </div>
          <h2 className="text-4xl font-extrabold text-[#37352f] tracking-tight">Data Dashboard</h2>
          <p className="text-slate-400 font-medium">Visualizing the intersection of habit discipline and mental state</p>
        </div>
        <div className="flex items-center gap-4 bg-white border border-slate-100 p-2 rounded-2xl shadow-sm">
           <div className="flex flex-col items-center px-4 border-r border-slate-50">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Avg Mood</span>
              <span className="text-xl font-black text-rose-500">7.2</span>
           </div>
           <div className="flex flex-col items-center px-4">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Consistency</span>
              <span className="text-xl font-black text-emerald-500">84%</span>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Habit Completion Bar Chart */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
             <div className="flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-indigo-500" />
               <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Monthly Throughput</span>
             </div>
             <BarChart3 className="w-4 h-4 text-slate-300" />
          </div>
          <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={yearlyStats.habitData}>
                <CartesianGrid vertical={false} stroke="#f8fafc" strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }}
                />
                <YAxis hide />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px', fontSize: '12px', fontWeight: 'bold' }}
                />
                <Bar dataKey="percentage" radius={[6, 6, 6, 6]} barSize={24}>
                  {yearlyStats.habitData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.percentage > 70 ? '#6366f1' : '#cbd5e1'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Correlation Chart */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
             <div className="flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-rose-500" />
               <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Mood vs Completion Correlation</span>
             </div>
             <Activity className="w-4 h-4 text-slate-300" />
          </div>
          <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={correlationData}>
                <defs>
                  <linearGradient id="colorMood" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorHabit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#f8fafc" strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 9, fill: '#94a3b8', fontWeight: 600 }}
                />
                <YAxis hide domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px', fontSize: '12px', fontWeight: 'bold' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="mood" 
                  stroke="#f43f5e" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorMood)" 
                  name="Mood Level"
                  animationDuration={1500}
                />
                <Area 
                  type="monotone" 
                  dataKey="completion" 
                  stroke="#10b981" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorHabit)" 
                  name="Habit Rate"
                  animationDuration={1500}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
           <div className="flex items-center gap-2 px-1">
              <CalendarIcon className="w-4 h-4 text-slate-300" />
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Historical Performance Breakdown</span>
           </div>
           <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            {yearlyStats.monthCards.slice(-6).map((stat, idx) => (
              <div key={idx} className="bg-white border border-slate-50 rounded-[2rem] p-6 hover:border-indigo-100 transition-all flex flex-col justify-between h-40">
                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{stat.monthName}</p>
                <div className="space-y-2">
                   <p className="text-3xl font-black text-slate-900">{stat.progressPercent}%</p>
                   <div className="h-1.5 w-full bg-slate-50 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${stat.progressPercent > 70 ? 'bg-indigo-500' : 'bg-slate-200'}`} style={{ width: `${stat.progressPercent}%` }} />
                   </div>
                </div>
              </div>
            ))}
           </div>
        </div>

        <div className="space-y-6">
           <div className="flex items-center gap-2 px-1">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">AI Strategic Insight</span>
           </div>
           <div className="bg-[#37352f] rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl h-full flex flex-col justify-center">
              <div className="relative z-10 space-y-4">
                 <h4 className="text-lg font-black tracking-tight text-amber-200">Consistency Peak</h4>
                 <p className="text-sm text-slate-300 leading-relaxed font-medium italic">
                   "You perform 24% better on days where your mood score is above 7. Consider front-loading your hardest habits to take advantage of morning motivation peaks."
                 </p>
              </div>
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
           </div>
        </div>
      </div>
    </div>
  );
};

export default Stats;
