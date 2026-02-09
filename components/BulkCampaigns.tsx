
import React, { useState, useContext, useEffect } from 'react';
import { api } from '../services/api';
import { LangContext, SessionContext } from '../App';
import { translations } from '../translations';

const BulkCampaigns: React.FC = () => {
  const { lang } = useContext(LangContext);
  const { activeSessionId } = useContext(SessionContext);
  const t = translations[lang];
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [stats, setStats] = useState({ count: 0, duplicates: 0 });

  const [form, setForm] = useState({ 
    sessionId: activeSessionId, 
    message: '', 
    numbers: '', 
    file: null as File | null 
  });

  useEffect(() => {
    if (activeSessionId) {
      setForm(prev => ({ ...prev, sessionId: activeSessionId }));
    }
  }, [activeSessionId]);

  const cleanNumbers = (rawText: string) => {
    const matches = rawText.match(/\d{8,15}/g) || [];
    const cleanedList: string[] = [];
    let duplicateCount = 0;
    const seen = new Set();
    
    matches.forEach(num => {
      if (seen.has(num)) {
        duplicateCount++;
      } else {
        seen.add(num);
        cleanedList.push(num);
      }
    });
    return { cleanedList, duplicateCount };
  };

  const handleManualClean = () => {
    const { cleanedList, duplicateCount } = cleanNumbers(form.numbers);
    setForm(prev => ({ ...prev, numbers: cleanedList.join('\n') }));
    setStats({ count: cleanedList.length, duplicates: duplicateCount });
    if (cleanedList.length > 0) {
      setSuccess(lang === 'ar' ? `تم استخراج ${cleanedList.length} أرقام صالحة.` : `Extracted ${cleanedList.length} valid numbers.`);
    }
  };

  useEffect(() => {
    const { cleanedList } = cleanNumbers(form.numbers);
    setStats(prev => ({ ...prev, count: cleanedList.length }));
  }, [form.numbers]);

  const handleExcelUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const { cleanedList, duplicateCount } = cleanNumbers(text);
      if (cleanedList.length > 0) {
        setForm(prev => ({ ...prev, numbers: cleanedList.join('\n') }));
        setStats({ count: cleanedList.length, duplicates: duplicateCount });
      }
    };
    reader.readAsText(file);
  };

  const handleStartCampaign = async (isMedia: boolean) => {
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      const { cleanedList } = cleanNumbers(form.numbers);
      if (cleanedList.length === 0) throw new Error(lang === 'ar' ? 'يرجى إدخال أرقام صالحة.' : 'Please enter valid numbers.');
      if (!form.sessionId) throw new Error(lang === 'ar' ? 'معرف الجلسة مطلوب.' : 'Session ID is required.');

      if (isMedia) {
        if (!form.file) throw new Error(lang === 'ar' ? 'يرجى إرفاق صورة أو ملف.' : 'Please attach a file.');
        const formData = new FormData();
        formData.append('sessionId', form.sessionId);
        formData.append('message', form.message);
        formData.append('numbers', JSON.stringify(cleanedList)); 
        formData.append('file', form.file);
        await api.post('/whatsapp/bulk-media', formData, true);
      } else {
        const payload = {
          sessionId: form.sessionId,
          message: form.message,
          numbers: cleanedList 
        };
        await api.post('/whatsapp/bulk-text', payload);
      }
      setSuccess(lang === 'ar' ? `تم إرسال الحملة لـ ${cleanedList.length} رقم بنجاح!` : `Campaign sent to ${cleanedList.length} numbers successfully!`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-1000 pb-20">
      <div className="bg-white dark:bg-slate-900 rounded-[3rem] md:rounded-[5rem] p-8 md:p-16 shadow-2xl relative overflow-hidden border border-gray-100 dark:border-white/5 transition-colors duration-500">
        
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/5 dark:bg-indigo-600/10 blur-[120px] rounded-full -mr-48 -mt-48 pointer-events-none"></div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 mb-16 relative z-10">
           <div className="flex items-center gap-6">
              <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-indigo-500 to-blue-600 text-white rounded-[2rem] flex items-center justify-center shadow-2xl shadow-indigo-500/20">
                 <svg className="w-8 h-8 md:w-10 md:h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" /></svg>
              </div>
              <div>
                 <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tighter">{t.bulkMessaging}</h2>
                 <p className="text-slate-400 dark:text-slate-500 font-bold text-xs uppercase tracking-[0.3em] mt-2">{lang === 'ar' ? 'إرسال جماعي ذكي وفوري' : 'Intelligent instant bulk messaging'}</p>
              </div>
           </div>

           <div className="flex items-center gap-3 bg-slate-50 dark:bg-white/5 p-2 rounded-2xl border border-gray-100 dark:border-white/5 transition-colors">
              <div className="px-6 py-3 text-center">
                 <p className="text-indigo-600 dark:text-indigo-400 text-2xl font-black leading-none">{stats.count}</p>
                 <p className="text-slate-400 dark:text-slate-500 text-[9px] font-black uppercase tracking-widest mt-1">{lang === 'ar' ? 'رقم مصفى' : 'Numbers'}</p>
              </div>
              <div className="w-px h-8 bg-gray-200 dark:bg-white/10"></div>
              <div className="px-6 py-3 text-center">
                 <p className="text-orange-500 dark:text-orange-400 text-2xl font-black leading-none">{stats.duplicates}</p>
                 <p className="text-slate-400 dark:text-slate-500 text-[9px] font-black uppercase tracking-widest mt-1">{lang === 'ar' ? 'مكرر' : 'Duplicates'}</p>
              </div>
           </div>
        </div>

        {success && <div className="mb-10 p-6 bg-green-500/10 text-green-600 dark:text-green-400 rounded-3xl font-black uppercase tracking-widest text-[10px] border border-green-500/20 relative z-10 animate-in slide-in-from-top-4">{success}</div>}
        {error && <div className="mb-10 p-6 bg-red-500/10 text-red-600 dark:text-red-400 rounded-3xl font-black uppercase tracking-widest text-[10px] border border-red-500/20 relative z-10 animate-in slide-in-from-top-4">{error}</div>}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 relative z-10">
          <div className="space-y-10">
            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] px-2">{t.sourceAccount}</label>
              <div className="relative group">
                <input 
                  className={`w-full bg-slate-50 dark:bg-white/5 border-2 border-transparent focus:border-indigo-500/50 focus:bg-white dark:focus:bg-white/10 rounded-3xl p-6 font-bold outline-none transition-all shadow-inner text-slate-900 dark:text-white ${activeSessionId ? 'border-indigo-500/20 pr-28' : ''}`}
                  placeholder="e.g. sess_2_..."
                  value={form.sessionId}
                  onChange={e => setForm({...form, sessionId: e.target.value})}
                />
                {activeSessionId && (
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2 bg-indigo-500/10 px-3 py-1.5 rounded-xl border border-indigo-500/20">
                     <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse"></span>
                     <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest">{lang === 'ar' ? 'تلقائي' : 'Auto'}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between px-2">
                 <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">{t.bulkNumbers}</label>
                 <div className="flex gap-4">
                   <button onClick={handleManualClean} className="text-[9px] font-black text-indigo-500 uppercase tracking-widest bg-indigo-500/10 px-3 py-1.5 rounded-lg border border-indigo-500/20">{lang === 'ar' ? 'تنسيق القائمة' : 'Format List'}</button>
                   <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest cursor-pointer hover:text-white transition-colors bg-white/5 px-3 py-1.5 rounded-lg border border-white/10">
                      {t.uploadExcel}
                      <input type="file" className="hidden" accept=".csv,.txt" onChange={handleExcelUpload} />
                   </label>
                 </div>
              </div>
              <div className="relative">
                <textarea 
                  className="w-full bg-slate-50 dark:bg-white/5 border-2 border-transparent focus:border-indigo-500/50 focus:bg-white dark:focus:bg-white/10 rounded-[2.5rem] p-8 font-mono text-sm min-h-[400px] outline-none transition-all shadow-inner text-slate-900 dark:text-indigo-100 placeholder:text-slate-300 dark:placeholder:text-slate-800 leading-relaxed custom-scrollbar"
                  placeholder={lang === 'ar' ? "ضع الأرقام هنا.. سيتم فصلها تلقائياً" : "Paste numbers here.. they will be separated automatically"}
                  value={form.numbers}
                  onChange={e => setForm({...form, numbers: e.target.value})}
                />
              </div>
            </div>
          </div>

          <div className="space-y-10">
            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] px-2">{t.messageContent}</label>
              <textarea 
                className="w-full bg-slate-50 dark:bg-white/5 border-2 border-transparent focus:border-indigo-500/50 focus:bg-white dark:focus:bg-white/10 rounded-[2.5rem] p-8 font-medium min-h-[300px] outline-none transition-all resize-none shadow-inner text-slate-900 dark:text-white leading-relaxed placeholder:text-slate-300 dark:placeholder:text-slate-800"
                placeholder={lang === 'ar' ? 'محتوى الرسالة...' : 'Blast content...'}
                value={form.message}
                onChange={e => setForm({...form, message: e.target.value})}
              />
            </div>

            <div className="space-y-6">
               <div className="p-8 bg-slate-50 dark:bg-white/5 rounded-[2.5rem] border border-gray-100 dark:border-white/5 space-y-8">
                  <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{lang === 'ar' ? 'إرفاق ميديا (اختياري)' : 'Media Attachment (Optional)'}</p>
                  <label className={`cursor-pointer group flex flex-col items-center justify-center gap-4 w-full p-8 rounded-[2rem] transition-all border-2 border-dashed ${form.file ? 'border-indigo-500 bg-indigo-500/5' : 'border-gray-200 dark:border-white/10 hover:border-indigo-500/50'}`}>
                    <input type="file" className="hidden" onChange={e => setForm({...form, file: e.target.files?.[0] || null})} />
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${form.file ? 'bg-indigo-500 text-white shadow-lg' : 'bg-gray-200 dark:bg-white/5 text-slate-400 group-hover:scale-110'}`}>
                       <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                    </div>
                    <span className={`text-[10px] font-black uppercase tracking-widest ${form.file ? 'text-indigo-600 dark:text-white' : 'text-slate-400'}`}>
                       {form.file ? form.file.name : (lang === 'ar' ? 'اختر ملفاً' : 'Select a file')}
                    </span>
                  </label>
               </div>

               <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
                  <button onClick={() => handleStartCampaign(false)} disabled={loading || !form.sessionId || !form.numbers} className="py-6 bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white rounded-[1.5rem] font-black uppercase tracking-[0.2em] text-[10px] hover:bg-slate-200 dark:hover:bg-white/20 transition-all border border-gray-200 dark:border-white/10 active:scale-95 disabled:opacity-30">
                    {loading && !form.file ? <div className="w-5 h-5 border-2 border-slate-900/30 border-t-slate-900 rounded-full animate-spin mx-auto"></div> : t.textBlast}
                  </button>
                  <button onClick={() => handleStartCampaign(true)} disabled={loading || !form.sessionId || !form.numbers || !form.file} className="py-6 bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-[1.5rem] font-black uppercase tracking-[0.2em] text-[10px] hover:from-indigo-500 hover:to-blue-500 transition-all shadow-2xl shadow-indigo-600/20 active:scale-95 disabled:opacity-30">
                    {loading && form.file ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin mx-auto"></div> : t.mediaBlast}
                  </button>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BulkCampaigns;
