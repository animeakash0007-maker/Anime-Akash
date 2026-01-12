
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
  Activity
} from 'lucide-react';
import { getHabitInsights } from '../geminiService';

const COLORS = [
  '#6366f1', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#8b5cf6', '#0ea5e9', '#37352f'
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
    <div className="max-w-4xl mx-auto space-y-12 pb-32 pt-4 px-4">
      <div className="space-y-1">
         <span className="notion-highlight text-xs font-bold text-indigo-600 uppercase tracking-widest">Configuration</span>
         <h2 className="text-3xl font-extrabold text-[#37352f] tracking-tight">System Habits</h2>
      </div>

      <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-10">
        <div className="space-y-4">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">New Habit Definition</label>
          <input 
            type="text" 
            placeholder="What will you track next?" 
            className="w-full px-8 py-5 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100 transition-all text-xl font-bold text-[#37352f]"
            value={newHabitName}
            onChange={(e) => setNewHabitName(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-4">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Visual Palette</label>
            <div className="flex flex-wrap gap-4">
              {COLORS.map(c => (
                <button 
                  key={c}
                  onClick={() => setSelectedColor(c)}
                  className={`w-10 h-10 rounded-xl transition-all hover:scale-110 shadow-sm ${selectedColor === c ? 'ring-2 ring-offset-4 ring-slate-800' : ''}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Iconography</label>
            <div className="flex flex-wrap gap-4">
              {ICONS.map(icon => {
                const IconComp = icon.comp;
                return (
                  <button 
                    key={icon.name}
                    onClick={() => setSelectedIcon(icon.name)}
                    className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${
                      selectedIcon === icon.name 
                      ? 'bg-[#37352f] text-white shadow-lg' 
                      : 'bg-slate-50 text-slate-400 hover:bg-slate-100'
                    }`}
                  >
                    <IconComp className="w-5 h-5" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <button 
          onClick={handleAdd}
          className="w-full bg-[#37352f] text-white py-6 rounded-3xl font-black text-lg hover:bg-black transition-all shadow-xl flex items-center justify-center gap-4 active:scale-95"
        >
          <Plus className="w-6 h-6" strokeWidth={3} /> Define Strategy
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-6">
          <h2 className="text-xl font-black text-[#37352f] px-2">Active Protocols</h2>
          <div className="space-y-4">
            {habits.map(habit => {
              const IconComp = IconMap[habit.iconName] || IconMap['default'];
              return (
                <div key={habit.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 flex items-center justify-between group hover:shadow-md transition-all">
                  <div className="flex items-center gap-4">
                    <div 
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-sm" 
                      style={{ backgroundColor: habit.color }}
                    >
                      <IconComp className="w-5 h-5" />
                    </div>
                    <p className="font-bold text-[#37352f] text-lg">{habit.name}</p>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                     <button 
                      onClick={() => handleGetInsights(habit)}
                      className="p-3 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                     >
                       <Sparkles className="w-5 h-5" />
                     </button>
                     <button 
                      onClick={() => handleDelete(habit.id)}
                      className="p-3 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                     >
                       <Trash2 className="w-5 h-5" />
                     </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="sticky top-8 h-fit">
          {loadingAI ? (
            <div className="bg-white p-16 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center space-y-6">
               <div className="bg-slate-50 p-8 rounded-full animate-pulse">
                  <Wand2 className="w-12 h-12 text-slate-300 animate-spin-slow" />
               </div>
               <p className="text-slate-400 font-black uppercase tracking-[0.2em] text-[10px]">Processing via Gemini AI...</p>
            </div>
          ) : insights ? (
            <div className="bg-[#37352f] p-10 rounded-[3rem] text-white relative animate-in zoom-in-95 duration-300 shadow-2xl">
              <button 
                onClick={() => setInsights(null)}
                className="absolute top-8 right-8 text-slate-500 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
              <div className="flex items-center gap-3 mb-10">
                <div className="bg-white/10 p-3 rounded-2xl shadow-xl">
                  <Sparkles className="w-6 h-6 text-amber-300" />
                </div>
                <h3 className="text-xl font-black uppercase tracking-tight">System Insights</h3>
              </div>
              <ul className="space-y-8">
                {insights.tips.map((tip, idx) => (
                  <li key={idx} className="flex gap-5 items-start">
                    <div className="bg-white/5 text-slate-400 w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-black text-sm border border-white/10">
                      {idx + 1}
                    </div>
                    <p className="text-slate-200 font-medium leading-relaxed text-sm italic">"{tip}"</p>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="bg-slate-50/50 border-2 border-dashed border-slate-100 p-16 rounded-[3rem] flex flex-col items-center justify-center text-center space-y-6">
              <Sparkles className="w-16 h-16 text-slate-200" />
              <div className="space-y-2">
                 <p className="text-slate-700 font-bold">Strategy Consultant</p>
                 <p className="text-slate-400 text-sm font-medium px-8 leading-relaxed">Select a habit protocol to receive automated performance strategies.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
