
import React, { useState, useEffect, useContext } from 'react';
import { api } from '../services/api';
import { SessionInfo } from '../types';
import { LangContext, SessionContext } from '../App';
import { translations } from '../translations';

const WhatsAppDevices: React.FC = () => {
  const { lang } = useContext(LangContext);
  const { activeSessionId, setActiveSessionId } = useContext(SessionContext);
  const t = translations[lang];
  const [sessions, setSessions] = useState<SessionInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState('');
  const [pairingSession, setPairingSession] = useState<SessionInfo | null>(null);

  // دالة جلب الجلسات من السيرفر
  const fetchSessions = async () => {
    setFetching(true);
    setError('');
    try {
      const response = await api.get('/whatsapp/my-sessions');
      if (response.success && Array.isArray(response.sessions)) {
        // تحويل البيانات من تنسيق السيرفر إلى تنسيق الواجهة لدينا
        const mappedSessions: SessionInfo[] = response.sessions.map((s: any) => ({
          sessionId: s.session_id,
          // تحويل الحالة: ready -> CONNECTED, scan_required -> QR
          status: s.status === 'ready' ? 'CONNECTED' : (s.status === 'scan_required' ? 'QR' : 'DISCONNECTED'),
          is_active_in_memory: s.is_active_in_memory
        }));
        setSessions(mappedSessions);
        
        // إذا لم يكن هناك جلسة نشطة مختارة، وكان لدينا جلسات متصلة، نختار الأولى تلقائياً
        if (!activeSessionId && mappedSessions.length > 0) {
          const firstReady = mappedSessions.find(s => s.status === 'CONNECTED');
          if (firstReady) setActiveSessionId(firstReady.sessionId);
        }
      }
    } catch (err: any) {
      console.error('Failed to fetch sessions:', err);
      setError(lang === 'ar' ? 'فشل في جلب قائمة الجلسات' : 'Failed to retrieve session list');
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const handleInitNewSession = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await api.post('/whatsapp/init', {});
      if (result.sessionId) {
        const newSess: SessionInfo = { 
          sessionId: result.sessionId, 
          status: result.qr ? 'QR' : 'INITIALIZING', 
          qr: result.qr 
        };
        setPairingSession(newSess);
        setSessions(prev => [newSess, ...prev]);
        setActiveSessionId(result.sessionId);
      }
    } catch (err: any) { 
      setError(err.message); 
    } finally { 
      setLoading(false); 
    }
  };

  const handleDeleteSession = async (sid: string) => {
    if (!confirm(lang === 'ar' ? 'هل أنت متأكد من حذف هذه الجلسة؟' : 'Are you sure you want to delete this session?')) return;
    try { 
      // استخدام الروت المذكور في البوست مان لحذف الجلسة (قد يحتاج لروت الأدمن إذا لم يتوفر روت مستخدم)
      await api.delete(`/whatsapp/session/${sid}`); 
      setSessions(prev => prev.filter(s => s.sessionId !== sid)); 
      if (activeSessionId === sid) setActiveSessionId('');
    } catch (err: any) { 
      setError(err.message); 
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000 pb-24">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
        <div className="space-y-4">
           <div className="flex items-center gap-3">
              <span className={`w-2.5 h-2.5 rounded-full shadow-lg ${fetching ? 'bg-indigo-500 animate-spin' : 'bg-green-500 animate-pulse shadow-green-500/50'}`}></span>
              <p className="text-slate-500 dark:text-slate-400 font-black text-[10px] uppercase tracking-[0.3em]">{lang === 'ar' ? 'الجلسات الحية' : 'Live Connection Hub'}</p>
           </div>
           <h2 className="text-4xl md:text-6xl font-black text-slate-900 dark:text-white tracking-tighter leading-tight">{t.devices}</h2>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={fetchSessions} 
            disabled={fetching} 
            className="p-5 bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10 rounded-3xl text-slate-400 hover:text-indigo-500 transition-all shadow-sm active:scale-90"
            title={lang === 'ar' ? 'تحديث' : 'Refresh'}
          >
            <svg className={`w-6 h-6 ${fetching ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
          </button>
          
          <button onClick={handleInitNewSession} disabled={loading} className="group relative bg-slate-900 dark:bg-green-600 text-white px-10 py-5 rounded-[2rem] font-black uppercase tracking-[0.2em] text-xs shadow-2xl transition-all flex items-center justify-center gap-4 active:scale-95">
            {loading ? <div className="w-5 h-5 border-4 border-white/20 border-t-white rounded-full animate-spin"></div> : <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" /></svg>}
            <span>{t.linkDevice}</span>
          </button>
        </div>
      </div>

      {error && <div className="p-6 bg-red-500/10 border border-red-500/20 text-red-500 rounded-3xl font-black uppercase text-[10px] tracking-widest animate-in slide-in-from-top-4">{error}</div>}

      {/* Pairing / Initializing View */}
      {pairingSession && (
        <div className="bg-white dark:bg-slate-900 rounded-[4rem] shadow-2xl border border-gray-100 dark:border-white/5 p-12 md:p-20 relative overflow-hidden transition-colors">
            <div className="flex items-center justify-between mb-16 relative z-10">
               <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-green-500/10 text-green-600 rounded-[1.5rem] flex items-center justify-center shadow-inner"><svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01" /></svg></div>
                  <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{lang === 'ar' ? 'ربط حساب جديد' : 'Linking New Account'}</h3>
               </div>
               <button onClick={() => setPairingSession(null)} className="w-14 h-14 bg-slate-50 dark:bg-white/5 text-slate-400 hover:text-red-500 rounded-2xl transition-all flex items-center justify-center"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg></button>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center relative z-10">
              <div className="flex flex-col items-center">
                <div className="bg-white p-10 rounded-[4rem] shadow-2xl border border-gray-100 flex flex-col items-center relative group">
                  <div className="absolute inset-0 bg-green-500/5 blur-3xl rounded-full scale-75 group-hover:scale-100 transition-transform"></div>
                  {pairingSession.qr ? <img src={pairingSession.qr} alt="QR" className="w-64 h-64 md:w-80 md:h-80 relative z-10" /> : <div className="w-64 h-64 flex flex-col items-center justify-center animate-pulse text-slate-400 font-black uppercase text-[10px] tracking-widest gap-4"><div className="w-12 h-12 border-4 border-slate-200 border-t-indigo-500 rounded-full animate-spin"></div>{t.initializing}</div>}
                </div>
                <div className="mt-10 text-center bg-slate-50 dark:bg-white/5 px-8 py-4 rounded-2xl border border-gray-100 dark:border-white/5">
                  <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mb-1">{lang === 'ar' ? 'معرف الجلسة المولّد:' : 'Generated Session ID:'}</p>
                  <code className="text-indigo-600 dark:text-indigo-400 font-black text-sm select-all">{pairingSession.sessionId}</code>
                </div>
              </div>
              <div className="space-y-10">
                 {t.scanInstructions.map((step, i) => (
                   <div key={i} className="flex items-start gap-8 group">
                      <div className="w-14 h-14 bg-slate-50 dark:bg-white/5 text-slate-400 group-hover:bg-indigo-600 group-hover:text-white rounded-[1.25rem] flex items-center justify-center text-xl font-black shrink-0 transition-all duration-500 shadow-sm border border-transparent group-hover:border-indigo-500/30">{i + 1}</div>
                      <p className="text-slate-500 dark:text-slate-300 font-bold text-lg md:text-xl pt-2 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">{step}</p>
                   </div>
                 ))}
              </div>
            </div>
        </div>
      )}

      {/* Sessions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {sessions.map(s => (
          <div 
            key={s.sessionId} 
            onClick={() => setActiveSessionId(s.sessionId)}
            className={`group relative bg-white dark:bg-slate-800/50 backdrop-blur-sm p-8 rounded-[3.5rem] shadow-sm border-2 transition-all duration-500 hover:shadow-2xl cursor-pointer ${
              activeSessionId === s.sessionId ? 'border-indigo-500 dark:border-indigo-600 bg-indigo-50/30 dark:bg-indigo-500/5' : 'border-transparent hover:border-gray-200 dark:hover:border-slate-700'
            }`}
          >
            {activeSessionId === s.sessionId && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-indigo-500 text-white px-5 py-2 rounded-full text-[9px] font-black uppercase tracking-[0.2em] shadow-2xl z-20">
                {lang === 'ar' ? 'الجلسة المختارة' : 'Selected Active'}
              </div>
            )}

            <div className="flex items-center justify-between mb-8 relative z-10">
               <div className={`w-16 h-16 rounded-3xl flex items-center justify-center text-2xl font-black transition-all ${s.status === 'CONNECTED' ? 'bg-green-500 text-white shadow-lg shadow-green-500/30' : 'bg-slate-100 dark:bg-white/5 text-slate-400'}`}>
                  {s.sessionId.charAt(0).toUpperCase()}
               </div>
               <div className="text-right">
                  <div className="flex items-center justify-end gap-3 mb-1">
                    <span className={`w-2.5 h-2.5 rounded-full ${s.status === 'CONNECTED' ? 'bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-orange-500'}`}></span>
                    <span className={`text-[10px] font-black uppercase tracking-widest ${s.status === 'CONNECTED' ? 'text-green-500' : 'text-orange-500'}`}>
                      {s.status === 'CONNECTED' ? (lang === 'ar' ? 'متصل' : 'READY') : (lang === 'ar' ? 'بانتظار المسح' : 'SCAN REQ')}
                    </span>
                  </div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">{lang === 'ar' ? 'آخر نشاط: الآن' : 'Last activity: now'}</span>
               </div>
            </div>
            
            <div className="space-y-1 mb-6">
              <h3 className="text-xl font-black text-slate-900 dark:text-white truncate" title={s.sessionId}>{s.sessionId}</h3>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em]">{lang === 'ar' ? 'معرف الواتساب السحابي' : 'Cloud WA Identifier'}</p>
            </div>
            
            <div className="flex gap-4 pt-4 border-t border-gray-50 dark:border-white/5 relative z-10">
               <button onClick={(e) => { e.stopPropagation(); handleDeleteSession(s.sessionId); }} className="w-full py-4 bg-red-50 dark:bg-red-500/10 text-red-500 rounded-2xl hover:bg-red-500 hover:text-white transition-all text-[10px] font-black uppercase tracking-widest">
                  {lang === 'ar' ? 'حذف الجلسة' : 'Delete Session'}
               </button>
            </div>
          </div>
        ))}

        {sessions.length === 0 && !fetching && (
          <div className="col-span-full py-32 bg-slate-50 dark:bg-white/5 rounded-[4rem] border-4 border-dashed border-slate-100 dark:border-white/5 flex flex-col items-center justify-center text-center">
             <div className="w-24 h-24 bg-white dark:bg-white/5 rounded-full flex items-center justify-center mb-8 text-slate-200 dark:text-slate-700 shadow-inner">
                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
             </div>
             <p className="text-slate-400 dark:text-slate-500 font-bold text-lg">{lang === 'ar' ? 'قائمة الجلسات فارغة حالياً' : 'Your session list is currently empty'}</p>
             <button onClick={handleInitNewSession} className="mt-8 px-10 py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-500/20 active:scale-95">
               {lang === 'ar' ? 'إضافة أول حساب الآن' : 'Add your first account now'}
             </button>
          </div>
        )}

        {fetching && sessions.length === 0 && (
          <div className="col-span-full py-32 flex flex-col items-center justify-center">
             <div className="w-16 h-16 border-4 border-slate-200 border-t-indigo-500 rounded-full animate-spin mb-6"></div>
             <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">{lang === 'ar' ? 'جاري جلب بياناتك من السيرفر...' : 'Fetching your data from server...'}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default WhatsAppDevices;
