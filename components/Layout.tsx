
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  BarChart3, 
  Settings as SettingsIcon, 
  CheckSquare, 
  Zap, 
  PieChart, 
  UserCircle,
  Bell,
  Search
} from 'lucide-react';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Tracker', icon: CheckSquare },
    { path: '/stats', label: 'Analytics', icon: BarChart3 },
    { path: '/analysis', label: 'Performance', icon: PieChart },
    { path: '/settings', label: 'Habits', icon: SettingsIcon },
    { path: '/profile', label: 'Profile', icon: UserCircle },
  ];

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Sidebar - Floating Design */}
      <aside className="w-72 p-6 flex flex-col hidden md:flex">
        <div className="bg-white border border-slate-200/60 rounded-[2.5rem] flex-1 flex flex-col shadow-sm">
          <div className="p-8 pb-4 flex items-center gap-3">
            <div className="bg-indigo-600 p-2.5 rounded-2xl shadow-lg shadow-indigo-100 animate-pulse">
              <Zap className="text-white w-6 h-6 fill-current" />
            </div>
            <span className="text-2xl font-black text-slate-900 tracking-tighter">Quest</span>
          </div>
          
          <div className="px-4 py-2">
            <div className="bg-slate-50/50 rounded-2xl px-4 py-2.5 flex items-center gap-2 border border-slate-100 mb-6">
              <Search className="w-4 h-4 text-slate-400" />
              <input type="text" placeholder="Search data..." className="bg-transparent border-none focus:outline-none text-xs font-medium text-slate-600 w-full" />
            </div>
          </div>

          <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto hide-scrollbar">
            <p className="px-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Core Console</p>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3.5 px-5 py-4 rounded-2xl transition-all duration-300 group ${
                    isActive 
                    ? 'bg-slate-900 text-white shadow-xl shadow-slate-200' 
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`w-5 h-5 transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110 text-slate-400'}`} />
                  <span className="text-sm font-bold tracking-tight">{item.label}</span>
                  {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400" />}
                </Link>
              );
            })}
          </nav>

          <div className="p-6">
            <div className="bg-indigo-50 rounded-[2rem] p-6 border border-indigo-100/50 relative overflow-hidden group">
              <div className="relative z-10">
                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Weekly Goal</p>
                <p className="text-sm font-black text-indigo-900 leading-tight">Elite Consistency Achieved</p>
                <div className="mt-4 h-1.5 w-full bg-indigo-200/50 rounded-full overflow-hidden">
                   <div className="h-full bg-indigo-600 w-3/4 rounded-full" />
                </div>
              </div>
              <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-indigo-600/5 rounded-full blur-2xl group-hover:bg-indigo-600/10 transition-colors" />
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <header className="h-24 bg-white/40 backdrop-blur-md flex items-center justify-between px-10 z-20">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              {navItems.find(n => n.path === location.pathname)?.label || 'Dashboard'}
            </h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.1em]">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
          </div>
          
          <div className="flex items-center gap-6">
             <button className="relative p-3 rounded-2xl bg-white border border-slate-100 text-slate-400 hover:text-slate-900 transition-colors group shadow-sm">
                <Bell className="w-5 h-5" />
                <span className="absolute top-3 right-3 w-2 h-2 bg-rose-500 rounded-full border-2 border-white" />
             </button>
             <div className="flex items-center gap-4 pl-4 border-l border-slate-200">
                <div className="text-right">
                   <p className="text-xs font-black text-slate-900">Alpha Member</p>
                   <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Pro Status</p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-slate-900 border-4 border-white shadow-xl flex items-center justify-center text-white font-black text-lg">
                   HQ
                </div>
             </div>
          </div>
        </header>
        
        <div className="flex-1 overflow-y-auto p-4 md:p-10 animate-enter">
          {children}
        </div>

        {/* Mobile Navigation - Redesigned Dock */}
        <nav className="md:hidden h-20 px-4 fixed bottom-6 left-0 right-0 z-50">
           <div className="bg-slate-900 rounded-[2rem] h-full shadow-2xl flex items-center justify-around px-2 border border-white/10 backdrop-blur-xl">
             {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link key={item.path} to={item.path} className="flex flex-col items-center group relative px-3">
                  <div className={`p-2.5 rounded-xl transition-all duration-300 ${isActive ? 'bg-indigo-600 -translate-y-2' : 'bg-transparent'}`}>
                    <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`} />
                  </div>
                  {isActive && <div className="absolute bottom-[-8px] w-1 h-1 rounded-full bg-white" />}
                </Link>
              );
            })}
           </div>
        </nav>
      </main>
    </div>
  );
};

export default Layout;
