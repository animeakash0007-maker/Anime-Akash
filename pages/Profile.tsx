
import React, { useState, useEffect, useMemo } from 'react';
import { db } from '../db';
import { UserProfile } from '../types';
import { differenceInYears } from 'date-fns';
import { User, Calendar, Ruler, Weight, Save, CheckCircle2, BadgeCheck } from 'lucide-react';

const Profile: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile>(db.getUserProfile());
  const [isSaved, setIsSaved] = useState(false);

  const age = useMemo(() => {
    try {
      return differenceInYears(new Date(), new Date(profile.dob));
    } catch {
      return 0;
    }
  }, [profile.dob]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({
      ...prev,
      [name]: name === 'height' || name === 'weight' ? Number(value) : value
    }));
    setIsSaved(false);
  };

  const handleSave = () => {
    db.saveUserProfile(profile);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-24 px-4 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-2">
            <span className="notion-highlight text-[10px] font-black text-indigo-600 uppercase tracking-widest px-2 py-0.5">Member Identity</span>
          </div>
          <h2 className="text-4xl font-extrabold text-[#37352f] tracking-tight">User Profile</h2>
          <p className="text-slate-400 font-medium">Manage your physiological metrics for personalized tracking</p>
        </div>
        
        {isSaved && (
          <div className="flex items-center gap-2 bg-emerald-50 text-emerald-600 px-4 py-2 rounded-2xl border border-emerald-100 animate-in fade-in slide-in-from-top-4">
            <CheckCircle2 className="w-5 h-5" />
            <span className="text-sm font-bold">Protocol Updated</span>
          </div>
        )}
      </div>

      {/* Hero Stats Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-100 p-8 rounded-[2.5rem] shadow-sm flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-500">
            <Calendar className="w-8 h-8" />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Calculated Age</p>
            <p className="text-3xl font-black text-slate-900">{age} <span className="text-sm font-medium text-slate-400">Yrs</span></p>
          </div>
        </div>

        <div className="bg-white border border-slate-100 p-8 rounded-[2.5rem] shadow-sm flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-500">
            <Ruler className="w-8 h-8" />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Height Metric</p>
            <p className="text-3xl font-black text-slate-900">{profile.height} <span className="text-sm font-medium text-slate-400">Cm</span></p>
          </div>
        </div>

        <div className="bg-white border border-slate-100 p-8 rounded-[2.5rem] shadow-sm flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-500">
            <Weight className="w-8 h-8" />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Weight Metric</p>
            <p className="text-3xl font-black text-slate-900">{profile.weight} <span className="text-sm font-medium text-slate-400">Kg</span></p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm space-y-8">
            <div className="flex items-center gap-3 border-b border-slate-50 pb-6">
              <User className="w-6 h-6 text-slate-400" />
              <h3 className="text-xl font-bold text-[#37352f]">Personal Configuration</h3>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Legal Name</label>
                <input 
                  type="text"
                  name="name"
                  value={profile.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  className="w-full px-6 py-4 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100 transition-all font-bold text-[#37352f]"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Date of Birth</label>
                <div className="relative">
                  <input 
                    type="date"
                    name="dob"
                    value={profile.dob}
                    onChange={handleChange}
                    className="w-full px-6 py-4 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100 transition-all font-bold text-[#37352f]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Height (cm)</label>
                  <input 
                    type="number"
                    name="height"
                    value={profile.height}
                    onChange={handleChange}
                    className="w-full px-6 py-4 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100 transition-all font-bold text-[#37352f]"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Weight (kg)</label>
                  <input 
                    type="number"
                    name="weight"
                    value={profile.weight}
                    onChange={handleChange}
                    className="w-full px-6 py-4 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100 transition-all font-bold text-[#37352f]"
                  />
                </div>
              </div>
            </div>

            <button 
              onClick={handleSave}
              className="w-full bg-[#37352f] text-white py-6 rounded-[2rem] font-black text-lg hover:bg-black transition-all shadow-xl flex items-center justify-center gap-4 active:scale-95 group"
            >
              <Save className="w-6 h-6 group-hover:rotate-12 transition-transform" />
              Commit Changes
            </button>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-[#37352f] rounded-[3rem] p-10 text-white relative overflow-hidden shadow-2xl space-y-8">
            <div className="relative z-10 flex flex-col items-center text-center space-y-6">
              <div className="w-24 h-24 rounded-[2rem] bg-white/10 flex items-center justify-center border border-white/5 shadow-2xl backdrop-blur-sm">
                <BadgeCheck className="w-12 h-12 text-indigo-400" />
              </div>
              <div>
                <h4 className="text-xl font-black tracking-tight">{profile.name}</h4>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Certified Habit Tracker</p>
              </div>
            </div>

            <div className="pt-8 border-t border-white/5 space-y-6 relative z-10">
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Membership</span>
                <span className="font-bold text-indigo-400">Founding Member</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Data Locality</span>
                <span className="font-bold text-slate-300">Edge Stored</span>
              </div>
            </div>

            <div className="absolute top-0 left-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-[100px]" />
          </div>

          <div className="bg-indigo-50 rounded-[2.5rem] p-8 border border-indigo-100">
             <p className="text-xs font-medium text-indigo-700 leading-relaxed italic">
               "Your physiological data helps calibrate habit streaks and effort levels. We use age-calculated metrics to suggest optimal meditation and physical activity targets."
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
