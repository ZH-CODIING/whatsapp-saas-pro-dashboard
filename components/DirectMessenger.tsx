
import React, { useState, useEffect, useContext } from 'react';
import { api } from '../services/api';
import { LangContext, SessionContext } from '../App';
import { translations } from '../translations';

const DirectMessenger: React.FC = () => {
  const { lang } = useContext(LangContext);
  const { activeSessionId } = useContext(SessionContext);
  const t = translations[lang];
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [form, setForm] = useState({ sessionId: activeSessionId, to: '', message: '', file: null as File | null });

  useEffect(() => {
    if (activeSessionId) {
      setForm(prev => ({ ...prev, sessionId: activeSessionId }));
    }
  }, [activeSessionId]);

  useEffect(() => {
    if (form.file) {
      const url = URL.createObjectURL(form.file);
      setFilePreview(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setFilePreview(null);
    }
  }, [form.file]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const formData = new FormData();
      formData.append('sessionId', form.sessionId);
      formData.append('to', form.to);
      formData.append('message', form.message);
      if (form.file) formData.append('file', form.file);
      await api.post('/whatsapp/send', formData, true);
      setSuccess(lang === 'ar' ? 'تم إرسال الرسالة بنجاح!' : 'Message sent successfully!');
      setForm({ ...form, message: '', to: '', file: null });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-1000 pb-20">
      <div className="bg-white dark:bg-slate-900 rounded-[3.5rem] md:rounded-[5rem] p-8 md:p-16 shadow-2xl relative overflow-hidden border border-gray-100 dark:border-white/5 transition-colors duration-500">
        
        <div className="absolute top-0 left-0 w-full h-full opacity-[0.03] dark:opacity-[0.05] pointer-events-none">
           <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
             <circle cx="10%" cy="10%" r="20" fill="#3b82f6" />
           </svg>
        </div>

        <div className="flex items-center gap-8 mb-16 relative z-10">
           <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-[2rem] flex items-center justify-center shadow-2xl shadow-blue-500/20">
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
           </div>
           <div>
              <h2 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tighter">{t.directMessage}</h2>
              <p className="text-slate-400 dark:text-slate-500 font-bold text-xs uppercase tracking-[0.3em] mt-2">{lang === 'ar' ? 'تواصل مباشر مع أي رقم' : 'Direct communication with any number'}</p>
           </div>
        </div>

        {success && <div className="mb-10 p-6 bg-green-500/10 text-green-600 dark:text-green-400 rounded-3xl font-black uppercase tracking-widest text-[10px] border border-green-500/20 relative z-10">{success}</div>}
        {error && <div className="mb-10 p-6 bg-red-500/10 text-red-600 dark:text-red-400 rounded-3xl font-black uppercase tracking-widest text-[10px] border border-red-500/20 relative z-10">{error}</div>}

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-16 relative z-10">
          <form onSubmit={handleSend} className="lg:col-span-3 space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] px-2">{t.sourceAccount}</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-6 flex items-center text-slate-400 dark:text-slate-600 group-focus-within:text-blue-500">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  </div>
                  <input 
                    className={`w-full bg-slate-50 dark:bg-white/5 border-2 border-transparent focus:border-blue-500/50 focus:bg-white dark:focus:bg-white/10 rounded-3xl p-6 pl-16 font-bold outline-none transition-all shadow-inner text-slate-900 dark:text-white placeholder:text-slate-300 dark:placeholder:text-slate-700 ${activeSessionId ? 'border-blue-500/20 pr-32' : ''}`}
                    placeholder="Session ID"
                    value={form.sessionId}
                    onChange={e => setForm({...form, sessionId: e.target.value})}
                    required
                  />
                  {activeSessionId && (
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2 bg-green-500/10 px-3 py-1.5 rounded-xl border border-green-500/20">
                       <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                       <span className="text-[9px] font-black text-green-600 dark:text-green-400 uppercase tracking-widest">
                        {lang === 'ar' ? 'نشطة' : 'Active'}
                       </span>
                    </div>
                  )}
                </div>
              </div>
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] px-2">{t.destination}</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-6 flex items-center text-slate-400 dark:text-slate-600">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                  </div>
                  <input 
                    className="w-full bg-slate-50 dark:bg-white/5 border-2 border-transparent focus:border-blue-500/50 focus:bg-white dark:focus:bg-white/10 rounded-3xl p-6 pl-16 font-bold outline-none transition-all shadow-inner text-slate-900 dark:text-white placeholder:text-slate-300 dark:placeholder:text-slate-700"
                    placeholder="2010..."
                    value={form.to}
                    onChange={e => setForm({...form, to: e.target.value})}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] px-2">{t.messageContent}</label>
              <textarea 
                className="w-full bg-slate-50 dark:bg-white/5 border-2 border-transparent focus:border-blue-500/50 focus:bg-white dark:focus:bg-white/10 rounded-[2.5rem] p-8 font-medium min-h-[250px] outline-none transition-all resize-none shadow-inner text-slate-900 dark:text-white leading-relaxed placeholder:text-slate-300 dark:placeholder:text-slate-800"
                placeholder={lang === 'ar' ? 'اكتب رسالتك هنا...' : 'Type your message...'}
                value={form.message}
                onChange={e => setForm({...form, message: e.target.value})}
                required
              />
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-8 pt-6">
               <label className="cursor-pointer group flex items-center gap-6 w-full sm:w-auto p-6 bg-slate-50 dark:bg-white/5 rounded-[2rem] hover:bg-slate-100 dark:hover:bg-white/10 transition-all border border-gray-100 dark:border-white/5 hover:border-blue-500/30">
                  <input type="file" className="hidden" onChange={e => setForm({...form, file: e.target.files?.[0] || null})} />
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${form.file ? 'bg-blue-500 text-white' : 'bg-gray-200 dark:bg-white/5 text-slate-400 group-hover:scale-110'}`}>
                     <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>
                  </div>
                  <div>
                    <span className={`block text-[11px] font-black uppercase tracking-widest ${form.file ? 'text-blue-600 dark:text-white' : 'text-slate-400'}`}>
                      {form.file ? form.file.name : (lang === 'ar' ? 'إرفاق وسائط' : 'Attach Media')}
                    </span>
                    <span className="text-slate-400 text-[9px] font-bold uppercase mt-1">{lang === 'ar' ? 'صور، فيديوهات، أو ملفات' : 'Image, Video, or PDF'}</span>
                  </div>
               </label>

               <button disabled={loading} className="w-full sm:w-auto px-20 py-6 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-3xl font-black uppercase tracking-[0.2em] text-[11px] hover:from-blue-500 hover:to-indigo-600 shadow-2xl shadow-blue-500/20 active:scale-95 transition-all disabled:opacity-50">
                  {loading ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div> : t.sendNow}
               </button>
            </div>
          </form>

          <div className="lg:col-span-2 hidden lg:block">
             <div className="sticky top-10">
                <div className="space-y-4 mb-8 text-center">
                   <p className="text-[10px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-[0.3em]">{lang === 'ar' ? 'معاينة الرسالة' : 'Message Preview'}</p>
                   <div className="h-1 w-12 bg-blue-500/30 mx-auto rounded-full"></div>
                </div>
                <div className="bg-slate-100 dark:bg-slate-800/50 rounded-[4rem] p-4 border border-gray-200 dark:border-white/5 shadow-2xl relative">
                   <div className="bg-[#0b141a] rounded-[3.5rem] overflow-hidden min-h-[500px] relative flex flex-col">
                      <div className="bg-[#1f2c33] p-6 flex items-center justify-between">
                         <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-slate-700 rounded-full"></div>
                            <div className="space-y-1"><div className="w-20 h-2 bg-slate-600 rounded"></div><div className="w-12 h-1 bg-slate-700 rounded"></div></div>
                         </div>
                      </div>
                      <div className="flex-1 p-6 space-y-4 overflow-y-auto" style={{backgroundImage: 'url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")', backgroundSize: '400px'}}>
                         <div className="flex justify-end animate-in fade-in slide-in-from-bottom-2">
                            <div className="bg-[#005c4b] text-[#e9edef] p-4 rounded-3xl rounded-tr-none shadow-lg max-w-[90%] space-y-3">
                               {filePreview && <div className="rounded-xl overflow-hidden bg-black/20"><img src={filePreview} alt="Preview" className="w-full object-cover max-h-40" /></div>}
                               <p className="text-sm leading-relaxed whitespace-pre-wrap">{form.message || (lang === 'ar' ? 'سوف تظهر رسالتك هنا...' : 'Your message will appear here...')}</p>
                            </div>
                         </div>
                      </div>
                   </div>
                   <div className="absolute top-8 left-1/2 -translate-x-1/2 w-24 h-6 bg-slate-900 rounded-full z-20 border border-white/5"></div>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DirectMessenger;
