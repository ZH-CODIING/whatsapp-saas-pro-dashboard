
import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { User, Language, Theme } from '../types';
import { translations } from '../translations';

interface LoginProps {
  onLogin: (token: string, user: User) => void;
  lang: Language;
  setLang: (l: Language) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin, lang, setLang }) => {
  const t = translations[lang];
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [theme, setTheme] = useState<Theme>((localStorage.getItem('theme') as Theme) || 'dark');

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const data = await api.post(endpoint, { username, password });
      
      if (isRegister) {
        setIsRegister(false);
        setError(lang === 'ar' ? 'تم التسجيل بنجاح! سجل دخولك الآن.' : 'Account created! Please login.');
      } else {
        onLogin(data.token, data.user);
      }
    } catch (err: any) {
      setError(err.message || (lang === 'ar' ? 'فشلت عملية المصادقة' : 'Auth failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden transition-colors duration-700 ${
      theme === 'dark' ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'
    }`}>
      
      {/* جسيمات الخلفية المتحركة */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
         <div className="absolute top-[10%] left-[20%] w-64 h-64 bg-green-500/10 blur-[120px] rounded-full float-animation"></div>
         <div className="absolute bottom-[10%] right-[20%] w-80 h-80 bg-blue-500/10 blur-[150px] rounded-full float-animation" style={{animationDelay: '-3s'}}></div>
      </div>

      <div className={`absolute top-8 flex items-center gap-3 ${lang === 'ar' ? 'left-8' : 'right-8'} z-50`}>
        <button 
          onClick={() => { const n = theme === 'dark' ? 'light' : 'dark'; setTheme(n); localStorage.setItem('theme', n); }}
          className="p-3 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 hover:bg-white/10 transition-all shadow-xl"
        >
          {theme === 'light' ? (
            <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
          ) : (
            <svg className="w-5 h-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 9H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
          )}
        </button>
        <button 
          onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
          className="px-5 py-3 bg-white/5 backdrop-blur-md rounded-2xl text-[10px] font-black uppercase tracking-widest border border-white/10 hover:bg-white/10 transition-all shadow-xl"
        >
          {lang === 'en' ? 'العربية' : 'English'}
        </button>
      </div>

      <div className="w-full max-w-lg page-transition relative z-10">
        <div className="text-center mb-12">
          <div className="w-24 h-24 bg-gradient-to-tr from-green-400 to-emerald-600 rounded-[2.5rem] mx-auto mb-8 flex items-center justify-center shadow-3xl shadow-green-500/30 pulse-glow relative group cursor-pointer active:scale-90 transition-transform">
             <div className="absolute inset-0 bg-white/20 scale-0 group-hover:scale-100 rounded-[2.5rem] transition-transform duration-500"></div>
             <svg className="w-12 h-12 text-white relative z-10" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12c0 2.17.7 4.19 1.94 5.86L3 21l3.14-1.14C7.81 21.3 9.83 22 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2zm0 18c-1.84 0-3.55-.53-5-1.45l-.36-.22-1.89.69.7-1.84-.24-.38C4.19 15.37 3.5 13.74 3.5 12c0-4.69 3.81-8.5 8.5-8.5s8.5 3.81 8.5 8.5-3.81 8.5-8.5 8.5zm3.5-11L10 14.5l-2.5-2.5" />
             </svg>
          </div>
          <h1 className="text-5xl font-black mb-4 tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white via-green-400 to-slate-400">
            WhatsApp ProSaaS
          </h1>
          <p className="text-slate-500 font-bold uppercase text-[10px] tracking-[0.5em]">The Automation Powerhouse</p>
        </div>

        <div className={`rounded-[4rem] p-12 md:p-16 shadow-2xl transition-all duration-700 border ${
          theme === 'dark' ? 'bg-slate-900/80 backdrop-blur-2xl border-white/5' : 'bg-white border-slate-200'
        }`}>
          <div className="flex p-2 bg-black/10 dark:bg-black/20 rounded-3xl mb-12">
            <button 
              onClick={() => setIsRegister(false)}
              className={`flex-1 py-4 text-[11px] font-black uppercase tracking-widest rounded-2xl transition-all duration-500 ${!isRegister ? 'bg-green-600 text-white shadow-xl' : 'text-slate-500'}`}
            >
              {t.login}
            </button>
            <button 
              onClick={() => setIsRegister(true)}
              className={`flex-1 py-4 text-[11px] font-black uppercase tracking-widest rounded-2xl transition-all duration-500 ${isRegister ? 'bg-green-600 text-white shadow-xl' : 'text-slate-500'}`}
            >
              {t.register}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="group space-y-3">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest px-1 group-focus-within:text-green-500 transition-colors">{t.username}</label>
              <input 
                type="text" 
                className={`w-full px-8 py-6 rounded-[2rem] outline-none transition-all duration-500 font-bold border-2 ${
                  theme === 'dark' ? 'bg-black/20 border-transparent focus:border-green-600 focus:bg-black/40 text-white' : 'bg-slate-50 border-transparent focus:border-green-600 focus:bg-white text-slate-900'
                }`}
                placeholder="Ex: hossam_77"
                value={username}
                onChange={e => setUsername(e.target.value)}
                required
              />
            </div>
            <div className="group space-y-3">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest px-1 group-focus-within:text-green-500 transition-colors">{t.password}</label>
              <input 
                type="password" 
                className={`w-full px-8 py-6 rounded-[2rem] outline-none transition-all duration-500 font-bold border-2 ${
                  theme === 'dark' ? 'bg-black/20 border-transparent focus:border-green-600 focus:bg-black/40 text-white' : 'bg-slate-50 border-transparent focus:border-green-600 focus:bg-white text-slate-900'
                }`}
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <div className="text-[10px] font-black uppercase tracking-widest p-6 rounded-3xl animate-in fade-in slide-in-from-bottom-2 bg-red-500/10 text-red-500 border border-red-500/20">
                {error}
              </div>
            )}

            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-7 bg-green-600 text-white font-black uppercase tracking-[0.3em] text-xs rounded-[2rem] hover:bg-green-500 hover:scale-[1.02] active:scale-95 transition-all shadow-3xl shadow-green-600/30 disabled:opacity-50 flex items-center justify-center gap-4"
            >
              {loading ? <div className="w-5 h-5 border-4 border-white/30 border-t-white rounded-full animate-spin"></div> : (isRegister ? t.createAccount : t.login)}
            </button>
          </form>
        </div>
        <p className="text-center mt-12 text-[10px] font-black uppercase tracking-[0.5em] text-slate-600">Encrypted Cloud Link Active</p>
      </div>
    </div>
  );
};

export default Login;
