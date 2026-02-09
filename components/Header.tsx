
import React from 'react';
import { User, Language, Theme } from '../types';
import { translations } from '../translations';

interface HeaderProps {
  user: User | null;
  onLogout: () => void;
  lang: Language;
  setLang: (l: Language) => void;
  theme: Theme;
  toggleTheme: () => void;
  toggleSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ user, lang, setLang, theme, toggleTheme, toggleSidebar }) => {
  const t = translations[lang];

  return (
    <header className={`h-16 md:h-20 border-b px-4 md:px-8 flex items-center justify-between transition-all duration-500 z-40 relative ${
      theme === 'dark' ? 'bg-slate-900/50 backdrop-blur-xl border-white/5' : 'bg-white/80 backdrop-blur-xl border-gray-100'
    }`}>
      <div className="flex items-center gap-3 md:gap-6">
        {/* زر السايدبار للجوال */}
        <button 
          onClick={toggleSidebar}
          className="lg:hidden p-2.5 bg-slate-100 dark:bg-white/5 rounded-xl text-slate-500 dark:text-slate-400 active:scale-90 transition-transform"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16m-7 6h7" />
          </svg>
        </button>

        <div className="hidden sm:flex flex-col">
          <span className={`text-[10px] font-black uppercase tracking-widest ${theme === 'dark' ? 'text-slate-500' : 'text-gray-400'}`}>{t.welcome}</span>
          <span className={`text-sm md:text-base font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{user?.username}</span>
        </div>
      </div>
      
      <div className="flex items-center gap-2 md:gap-4">
        {/* Theme Toggle */}
        <button 
          onClick={toggleTheme}
          className={`p-2.5 rounded-xl transition-all active:scale-90 ${theme === 'dark' ? 'bg-white/5 text-yellow-400 hover:bg-white/10' : 'bg-gray-100 text-slate-600 hover:bg-gray-200'}`}
        >
          {theme === 'light' ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 9H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
          )}
        </button>

        {/* Language Toggle */}
        <button 
          onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
          className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-90 ${theme === 'dark' ? 'bg-white/5 text-slate-300 hover:bg-white/10' : 'bg-gray-100 text-slate-600 hover:bg-gray-200'}`}
        >
          {lang === 'en' ? 'AR' : 'EN'}
        </button>

        <div className="h-8 w-px bg-gray-200 dark:bg-white/10 mx-1 hidden md:block"></div>

        <div className="flex items-center gap-3 pl-2">
           <img 
            src={`https://ui-avatars.com/api/?name=${user?.username}&background=random&bold=true`} 
            alt="Avatar" 
            className="w-9 h-9 md:w-11 md:h-11 rounded-2xl border-2 border-white/10 shadow-lg object-cover"
          />
        </div>
      </div>
    </header>
  );
};

export default Header;
