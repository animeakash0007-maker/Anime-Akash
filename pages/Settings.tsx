
import React, { useState, useEffect } from 'react';
import { db } from '../db';
import { Habit } from '../types';
import { 
  Plus, 
  Trash2, 
  Sparkles, 
  Wand2, 
  X,
  Dumbbell,
  Book,
  Clock,
  Activity,
  Zap,
  LayoutGrid
} from 'lucide-react';
import { getHabitInsights } from '../geminiService';

const COLORS = [
  '#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#8b5cf6', '#0ea5e9', '#0f172a'
];

const ICONS = [
  { name: 'ic_gym', comp: Dumbbell },
  { name: 'ic_book', comp: Book },
  { name: 'ic_clock', comp: Clock },
  { name: 'default', comp: Activity },
];

const IconMap: Record<string, any> = {
  'ic_gym': Dumbbell,
  'ic_book': Book,
  'ic_clock': Clock,
  'default': Activity
};

const Settings: React.FC = () => {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [newHabitName, setNewHabitName] = useState('');
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);
  const [selectedIcon, setSelectedIcon] = useState(ICONS[0].name);
  const [insights, setInsights] = useState<{name: string, tips: string[]} | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);

  useEffect(() => {
    setHabits(db.getHabits());
  }, []);

  const handleAdd = () => {
    if (!newHabitName.trim()) return;
    db.saveHabit({
      name: newHabitName,
      iconName: selectedIcon,
      color: selectedColor
    });
    setNewHabitName('');
    setHabits(db.getHabits());
  };

  const handleDelete = (id: number) => {
    db.deleteHabit(id);
    setHabits(db.getHabits());
  };

  const handleGetInsights = async (habit: Habit) => {
    setLoadingAI(true);
    const tips = await getHabitInsights(habit.name);
    setInsights({ name: habit.name, tips });
    setLoadingAI(false);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-32 pt-2 px-4">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-4">
           <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-50 rounded-full border border-indigo-100">
             <LayoutGrid className="w-4 h-4 text-indigo-500" />
             <span className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.2em]">Architecture</span>
           </div>
           <h2 className="text-5xl font-black text-slate-900 tracking-tight">System Habits</h2>
           <p className="text-slate-500 font-medium">Engineer your daily protocols for maximum efficiency.</p>
        </div>
      </div>

      <div className="bg-white p-12 rounded-[3.5rem] border border-slate-200/60 shadow-xl shadow-slate-200/20 space-y-12">
        <div className="space-y-4">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] ml-2">Protocol Designation</label>
          <input 
            type="text" 
            placeholder="e.g., Deep Focus Session" 
            className="w-full px-10 py-7 rounded-[2rem] border border-slate-100 bg-slate-50 focus:bg-white focus:outline-none focus:ring-8 focus:ring-indigo-100 transition-all text-2xl font-black text-slate-900 placeholder:text-slate-200"
            value={newHabitName}
            onChange={(e) => setNewHabitName(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
          <div className="space-y-6">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] ml-2">Chromatic Palette</label>
            <div className="flex flex-wrap gap-5">
              {COLORS.map(c => (
                <button 
                  key={c}
                  onClick={() => setSelectedColor(c)}
                  className={`w-12 h-12 rounded-2xl transition-all hover:scale-125 shadow-sm border-4 border-transparent ${selectedColor === c ? 'scale-125 !border-slate-900 ring-8 ring-slate-50' : ''}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] ml-2">Symbolic Logic</label>
            <div className="flex flex-wrap gap-5">
              {ICONS.map(icon => {
                const IconComp = icon.comp;
                return (
                  <button 
                    key={icon.name}
                    onClick={() => setSelectedIcon(icon.name)}
                    className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center transition-all border-2 ${
                      selectedIcon === icon.name 
                      ? 'bg-slate-900 border-slate-900 text-white shadow-2xl scale-110' 
                      : 'bg-white border-slate-100 text-slate-300 hover:border-indigo-200 hover:text-indigo-500'
                    }`}
                  >
                    <IconComp className="w-6 h-6" strokeWidth={2.5} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <button 
          onClick={handleAdd}
          className="w-full bg-slate-950 text-white py-8 rounded-[2.5rem] font-black text-xl hover:bg-indigo-600 transition-all shadow-2xl flex items-center justify-center gap-4 active:scale-95 group"
        >
          <Plus className="w-8 h-8 transition-transform group-hover:rotate-90" strokeWidth={3} /> 
          Commit to System
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center gap-3 px-2">
             <div className="w-8 h-8 rounded-xl bg-slate-900 flex items-center justify-center text-white">
                <Zap className="w-4 h-4 fill-current" />
             </div>
             <h2 className="text-2xl font-black text-slate-900 tracking-tight">Active Protocols</h2>
          </div>
          
          <div className="space-y-4">
            {habits.map(habit => {
              const IconComp = IconMap[habit.iconName] || IconMap['default'];
              return (
                <div key={habit.id} className="premium-card p-8 flex items-center justify-between group">
                  <div className="flex items-center gap-6">
                    <div 
                      className="w-16 h-16 rounded-[1.5rem] flex items-center justify-center text-white shadow-xl transition-transform group-hover:scale-110" 
                      style={{ backgroundColor: habit.color }}
                    >
                      <IconComp className="w-7 h-7" strokeWidth={2.5} />
                    </div>
                    <div>
                      <p className="font-black text-slate-900 text-xl tracking-tight">{habit.name}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">High-Priority Routine</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-all">
                     <button 
                      onClick={() => handleGetInsights(habit)}
                      className="w-12 h-12 flex items-center justify-center bg-indigo-50 text-indigo-600 rounded-2xl hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                     >
                       <Sparkles className="w-5 h-5" />
                     </button>
                     <button 
                      onClick={() => handleDelete(habit.id)}
                      className="w-12 h-12 flex items-center justify-center bg-rose-50 text-rose-600 rounded-2xl hover:bg-rose-600 hover:text-white transition-all shadow-sm"
                     >
                       <Trash2 className="w-5 h-5" />
                     </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="sticky top-10 h-fit">
          {loadingAI ? (
            <div className="bg-white p-20 rounded-[3.5rem] border border-slate-100 shadow-xl flex flex-col items-center justify-center text-center space-y-8">
               <div className="relative">
                  <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center animate-bounce">
                    <Wand2 className="w-12 h-12 text-indigo-400" />
                  </div>
                  <div className="absolute inset-0 border-4 border-indigo-200 border-dashed rounded-full animate-spin-slow" />
               </div>
               <p className="text-slate-400 font-black uppercase tracking-[0.25em] text-[10px]">Gemini Syncing...</p>
            </div>
          ) : insights ? (
            <div className="bg-slate-950 p-12 rounded-[4rem] text-white relative animate-enter shadow-2xl border-t border-white/10">
              <button 
                onClick={() => setInsights(null)}
                className="absolute top-10 right-10 text-slate-500 hover:text-white transition-colors p-2 bg-white/5 rounded-xl"
              >
                <X className="w-6 h-6" />
              </button>
              
              <div className="flex flex-col gap-10">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-3 px-4 py-2 bg-indigo-500/10 rounded-2xl border border-indigo-500/20">
                    <Sparkles className="w-5 h-5 text-indigo-400" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Strategic Audit</span>
                  </div>
                  <h3 className="text-3xl font-black tracking-tight leading-none text-white">System Optimization</h3>
                </div>

                <ul className="space-y-10">
                  {insights.tips.map((tip, idx) => (
                    <li key={idx} className="flex gap-6 items-start group">
                      <div className="bg-white/5 text-slate-400 w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 font-black text-sm border border-white/10 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                        {idx + 1}
                      </div>
                      <p className="text-slate-300 font-medium leading-relaxed text-sm italic group-hover:text-white transition-colors">"{tip}"</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50/50 border-4 border-dashed border-slate-200 p-20 rounded-[4rem] flex flex-col items-center justify-center text-center space-y-8">
              <div className="w-24 h-24 bg-white rounded-[2rem] shadow-sm flex items-center justify-center text-slate-200 border border-slate-100">
                <Sparkles className="w-12 h-12" />
              </div>
              <div className="space-y-4">
                 <p className="text-slate-900 font-black text-lg tracking-tight">System Consultant</p>
                 <p className="text-slate-400 text-sm font-medium px-4 leading-relaxed italic">Invoke Gemini AI for advanced strategy suggestions on any active protocol.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
