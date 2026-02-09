
import React, { useState, useEffect } from 'react';
import { AuthState, Role, User, Language, Theme } from './types';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Sidebar from './components/Sidebar';
import WhatsAppDevices from './components/WhatsAppDevices';
import DirectMessenger from './components/DirectMessenger';
import BulkCampaigns from './components/BulkCampaigns';
import AdminPanel from './components/AdminPanel';
import Header from './components/Header';

export const LangContext = React.createContext<{
  lang: Language;
  setLang: (l: Language) => void;
  t: any;
}>({ lang: 'en', setLang: () => {}, t: {} });

export const SessionContext = React.createContext<{
  activeSessionId: string;
  setActiveSessionId: (id: string) => void;
}>({ activeSessionId: '', setActiveSessionId: () => {} });

const App: React.FC = () => {
  const [auth, setAuth] = useState<AuthState>({
    token: localStorage.getItem('token'),
    user: JSON.parse(localStorage.getItem('user') || 'null'),
  });
  
  const [lang, setLang] = useState<Language>((localStorage.getItem('lang') as Language) || 'ar');
  const [theme, setTheme] = useState<Theme>((localStorage.getItem('theme') as Theme) || 'dark');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'devices' | 'direct' | 'bulk' | 'admin'>('dashboard');
  const [activeSessionId, setActiveSessionIdState] = useState<string>(localStorage.getItem('last_session_id') || '');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const setActiveSessionId = (id: string) => {
    setActiveSessionIdState(id);
    localStorage.setItem('last_session_id', id);
  };

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    localStorage.setItem('lang', lang);
  }, [lang]);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    setIsSidebarOpen(false);
  }, [activeTab]);

  const handleLogin = (token: string, user: User) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setAuth({ token, user });
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('last_session_id');
    setAuth({ token: null, user: null });
  };

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  if (!auth.token) {
    return (
      <LangContext.Provider value={{ lang, setLang, t: {} }}>
        <Login onLogin={handleLogin} lang={lang} setLang={setLang} />
      </LangContext.Provider>
    );
  }

  return (
    <LangContext.Provider value={{ lang, setLang, t: {} }}>
      <SessionContext.Provider value={{ activeSessionId, setActiveSessionId }}>
        <div className={`flex h-screen overflow-hidden transition-colors duration-700 ${theme === 'dark' ? 'bg-[#050505]' : 'bg-[#fafafa]'}`}>
          
          {/* خلفيات ثابتة لا تتأثر بالسكرول */}
          <div className="bg-particle w-[500px] h-[500px] -top-64 -left-64 opacity-50"></div>
          <div className="bg-particle w-[400px] h-[400px] -bottom-48 -right-48 opacity-30" style={{animationDelay: '-5s', background: 'linear-gradient(to left, rgba(59,130,246,0.2), rgba(139,92,246,0.2))'}}></div>
          
          {isSidebarOpen && (
            <div 
              className="fixed inset-0 bg-black/70 backdrop-blur-md z-[45] lg:hidden animate-in fade-in duration-300"
              onClick={() => setIsSidebarOpen(false)}
            ></div>
          )}

          <Sidebar 
            activeTab={activeTab} 
            setActiveTab={setActiveTab} 
            userRole={auth.user?.role || Role.USER} 
            onLogout={handleLogout}
            lang={lang}
            isOpen={isSidebarOpen}
          />
          
          <div className="flex-1 flex flex-col overflow-hidden relative z-10">
            <Header 
              user={auth.user} 
              onLogout={handleLogout} 
              lang={lang} 
              setLang={setLang} 
              theme={theme} 
              toggleTheme={toggleTheme} 
              toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
            />
            
            {/* المحتوى الآن يملك خلفية متدرجة تمنع ظهور الفراغات السوداء الحادة */}
            <main className={`flex-1 overflow-y-auto p-4 md:p-10 transition-all duration-500 ${
              theme === 'dark' 
                ? 'bg-gradient-to-b from-[#050505] via-[#080808] to-[#0a0a0a]' 
                : 'bg-gradient-to-b from-[#fafafa] to-[#f3f4f6]'
            }`}>
              <div className="page-transition min-h-full">
                {activeTab === 'dashboard' && <Dashboard user={auth.user!} />}
                {activeTab === 'devices' && <WhatsAppDevices />}
                {activeTab === 'direct' && <DirectMessenger />}
                {activeTab === 'bulk' && <BulkCampaigns />}
                {activeTab === 'admin' && auth.user?.role === Role.ADMIN && <AdminPanel />}
              </div>
            </main>
          </div>
        </div>
      </SessionContext.Provider>
    </LangContext.Provider>
  );
};

export default App;
