
import React from 'react';
import { Role, Language } from '../types';
import { translations } from '../translations';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: any) => void;
  userRole: Role;
  onLogout: () => void;
  lang: Language;
  isOpen: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, userRole, onLogout, lang, isOpen }) => {
  const t = translations[lang];

  const navItems = [
    { id: 'dashboard', label: t.dashboard, icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { id: 'devices', label: t.devices, icon: 'M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z' },
    { id: 'direct', label: t.directMessage, icon: 'M12 19l9 2-9-18-9 18 9-2zm0 0v-8' },
    { id: 'bulk', label: t.bulkMessaging, icon: 'M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z' },
  ];

  if (userRole === Role.ADMIN) {
    navItems.push({ id: 'admin', label: t.admin, icon: 'M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4' });
  }

  const sidebarClasses = `
    fixed inset-y-0 z-50 w-72 bg-slate-950 text-white flex flex-col shrink-0 
    transition-all duration-500 transform lg:static lg:translate-x-0
    ${isOpen ? 'translate-x-0' : (lang === 'ar' ? 'translate-x-full' : '-translate-x-full')}
    shadow-2xl border-r border-white/5 overflow-hidden
  `;

  return (
    <aside className={sidebarClasses}>
      {/* جسيمات متحركة داخل السايدبار */}
      <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
        <div className="absolute top-10 left-10 w-32 h-32 bg-green-500 rounded-full blur-[60px] animate-pulse"></div>
      </div>
      
      <div className="p-10 relative flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 group cursor-pointer">
          <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-emerald-600 rounded-[1.5rem] flex items-center justify-center shadow-2xl shadow-green-500/30 logo-pulse relative group-hover:rotate-[360deg] transition-transform duration-1000">
             <div className="absolute inset-0 bg-white/20 rounded-[1.5rem] opacity-0 group-hover:opacity-100 transition-opacity"></div>
             <svg className="w-9 h-9 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
             </svg>
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white via-green-400 to-slate-400">
              WA CORE
            </h1>
            <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.4em]">Advanced SaaS</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-6 space-y-4 mt-8 relative">
        {navItems.map((item, idx) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            style={{ animationDelay: `${idx * 100}ms` }}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-500 relative group overflow-hidden animate-in fade-in slide-in-from-left-4 ${
              activeTab === item.id 
                ? 'bg-gradient-to-r from-green-600 to-emerald-700 text-white shadow-lg shadow-green-500/20 scale-[1.02]' 
                : 'text-slate-500 hover:bg-white/5 hover:text-slate-200'
            }`}
          >
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${activeTab === item.id ? 'bg-white/10' : 'bg-transparent'}`}>
              <svg className={`w-5 h-5 transition-transform group-hover:scale-125 duration-500 ${activeTab === item.id ? 'text-white' : 'text-slate-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d={item.icon} />
              </svg>
            </div>
            <span className="font-bold text-[11px] uppercase tracking-[0.2em]">{item.label}</span>
            {activeTab === item.id && <div className="absolute right-0 w-1.5 h-6 bg-green-400 rounded-l-full animate-pulse"></div>}
          </button>
        ))}
      </nav>

      <div className="p-8 border-t border-white/5 relative">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-red-400/80 font-bold uppercase tracking-widest text-[10px] hover:bg-red-500/10 hover:text-red-500 transition-all group overflow-hidden"
        >
          <div className="relative z-10 flex items-center gap-4">
            <svg className="w-5 h-5 transition-transform group-hover:-translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            {t.logout}
          </div>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
