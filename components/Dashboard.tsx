
import React, { useEffect, useState, useContext } from 'react';
import { User, Plan } from '../types';
import { api } from '../services/api';
import { LangContext } from '../App';
import { translations } from '../translations';

const Dashboard: React.FC<{ user: User }> = ({ user }) => {
  const { lang } = useContext(LangContext);
  const t = translations[lang];
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const response = await api.get('/plans');
        let plansArray: Plan[] = [];
        if (Array.isArray(response)) {
          plansArray = response;
        } else if (response && typeof response === 'object') {
          plansArray = response.plans || response.data || [];
        }
        setPlans(Array.isArray(plansArray) ? plansArray : []);
      } catch (err) {
        setPlans([]);
      } finally {
        setLoading(false);
      }
    };
    fetchPlans();
  }, []);

  const stats = [
    { label: t.activeSessions, value: '04', trend: '+2', color: 'from-green-400 to-emerald-600', icon: 'M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z' },
    { label: t.totalMessages, value: '8,249', trend: '+14%', color: 'from-blue-400 to-indigo-600', icon: 'M12 19l9 2-9-18-9 18 9-2zm0 0v-8' },
    { label: t.bulkCampaigns, value: '24', trend: 'Active', color: 'from-purple-400 to-pink-600', icon: 'M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z' },
  ];

  return (
    <div className="space-y-8 md:space-y-12 pb-12">
      
      {/* Hero Header Section */}
      <div className="relative overflow-hidden bg-slate-950 rounded-[2.5rem] md:rounded-[4rem] p-8 md:p-20 text-white shadow-3xl border border-white/5 group animate-in zoom-in-95 duration-700">
        <div className="absolute top-0 right-0 w-full h-full opacity-10 pointer-events-none transition-transform duration-1000 group-hover:scale-110">
           <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
             <path d="M0,100 C20,80 40,90 60,70 C80,50 100,60 100,40 L100,100 L0,100 Z" fill="currentColor" />
           </svg>
        </div>
        
        <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-10 md:gap-12">
           <div className="space-y-4 md:space-y-6 max-w-2xl reveal-stagger">
              <div className="flex items-center gap-3">
                 <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.8)]"></span>
                 <span className="text-green-400 text-[10px] font-black uppercase tracking-[0.4em]">{t.activeNow}</span>
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-7xl font-black tracking-tighter leading-[1.1]">
                {t.welcome} <br/><span className="text-green-500">{user.username}</span>
              </h1>
              <p className="text-slate-400 font-bold text-base md:text-xl leading-relaxed">
                {lang === 'ar' 
                  ? 'تم ترقية نظامك لأحدث إصدار أتمتة. استمتع بتجربة إرسال أسرع بـ 3 أضعاف.' 
                  : 'Your engine has been upgraded. Experience 3x faster automation delivery.'}
              </p>
           </div>
           
           <div className="glass-effect bg-white/5 rounded-[2rem] md:rounded-[3rem] p-6 md:p-10 grid grid-cols-2 gap-4 md:gap-8 shadow-2xl relative overflow-hidden group w-full xl:w-auto">
              <div className="absolute inset-0 bg-green-500/5 translate-x-full group-hover:translate-x-0 transition-transform duration-700"></div>
              <div className="text-center relative z-10">
                 <p className="text-2xl md:text-4xl font-black text-white">99.9%</p>
                 <p className="text-slate-500 text-[8px] md:text-[9px] font-black uppercase tracking-widest mt-2">{t.systemHealth}</p>
              </div>
              <div className="text-center relative z-10 border-l border-white/10">
                 <p className="text-2xl md:text-4xl font-black text-green-500">98.2%</p>
                 <p className="text-slate-500 text-[8px] md:text-[9px] font-black uppercase tracking-widest mt-2">{t.successRate}</p>
              </div>
           </div>
        </div>
      </div>

      {/* Modern Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 reveal-stagger">
        {stats.map((stat, idx) => (
          <div 
            key={idx} 
            className="group relative bg-white dark:bg-slate-900 p-8 md:p-10 rounded-[2.5rem] md:rounded-[3.5rem] shadow-sm border border-gray-100 dark:border-white/5 hover:shadow-3xl transition-all duration-500 hover:-translate-y-3 overflow-hidden"
          >
            <div className={`absolute -right-8 -top-8 w-40 h-40 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-[0.1] rounded-full blur-3xl transition-opacity duration-700`}></div>
            
            <div className="flex items-center justify-between mb-8">
               <div className={`w-14 h-14 md:w-16 md:h-16 bg-gradient-to-br ${stat.color} rounded-[1.5rem] md:rounded-[1.75rem] flex items-center justify-center text-white shadow-2xl shadow-current/30 group-hover:rotate-6 transition-all duration-500`}>
                  <svg className="w-7 h-7 md:w-8 md:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d={stat.icon} /></svg>
               </div>
               <span className="bg-green-500/10 text-green-600 dark:text-green-400 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border border-green-500/10">
                 {stat.trend}
               </span>
            </div>

            <div className="space-y-2">
               <p className="text-slate-400 text-[9px] font-black uppercase tracking-[0.3em]">{stat.label}</p>
               <h3 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tighter">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Plans Section */}
      <section className="space-y-8 md:space-y-12">
        <div className="flex items-center gap-4 md:gap-8 animate-in fade-in duration-1000">
          <h2 className="text-2xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tighter shrink-0">{t.availablePlans}</h2>
          <div className="h-px flex-1 bg-slate-200 dark:bg-white/5"></div>
        </div>
        
        {loading ? (
          <div className="py-24 md:py-32 flex flex-col items-center justify-center bg-white dark:bg-slate-900 rounded-[3rem] border-4 border-dashed border-slate-100 dark:border-white/5">
            <div className="w-12 h-12 md:w-16 md:h-16 border-4 border-green-500/20 border-t-green-500 rounded-full animate-spin mb-6"></div>
            <p className="text-slate-400 font-black uppercase tracking-[0.3em] text-[10px]">{t.loadingPlans}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10 reveal-stagger">
            {plans.map((plan, idx) => (
              <div 
                key={plan.id} 
                className={`relative bg-white dark:bg-slate-900 p-8 md:p-12 rounded-[3rem] md:rounded-[4.5rem] shadow-sm border-2 transition-all duration-700 hover:shadow-4xl group overflow-hidden ${
                  idx === 1 ? 'border-green-500/50 lg:scale-[1.03] z-10 shadow-2xl shadow-green-500/10' : 'border-transparent hover:border-slate-200 dark:hover:border-white/10'
                }`}
              >
                {idx === 1 && (
                  <div className="absolute top-0 left-0 right-0 bg-green-600 text-white text-center py-2 text-[8px] md:text-[9px] font-black uppercase tracking-[0.4em]">
                    {t.topPlan}
                  </div>
                )}

                <div className="mb-10">
                   <h3 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white mb-2 group-hover:text-green-500 transition-colors">{plan.name}</h3>
                   <div className="flex items-baseline gap-2">
                      <span className="text-5xl md:text-7xl font-black text-slate-900 dark:text-white tracking-tighter">${plan.price_monthly}</span>
                      <span className="text-slate-500 font-bold text-sm md:text-lg">/mo</span>
                   </div>
                </div>

                <div className="space-y-4 md:space-y-6 mb-12">
                   {[
                    { text: `${plan.max_sessions} ${t.activeSessions}`, active: true },
                    { text: t.bulkMessaging, active: true },
                    { text: "Priority Cloud Engine", active: plan.price_monthly > 40 },
                    { text: "Dedicated API Tunnel", active: plan.price_monthly > 80 }
                   ].map((feat, i) => (
                     <div key={i} className={`flex items-center gap-4 transition-all duration-500 ${feat.active ? 'opacity-100' : 'opacity-20 translate-x-2'}`}>
                        <div className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all ${feat.active ? 'bg-green-500 text-white shadow-lg shadow-green-500/20' : 'bg-slate-100 dark:bg-white/5 text-slate-400'}`}>
                           <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                        </div>
                        <span className="text-slate-700 dark:text-slate-400 font-bold text-sm md:text-base tracking-tight">{feat.text}</span>
                     </div>
                   ))}
                </div>

                <button className={`w-full py-5 md:py-7 rounded-[1.75rem] md:rounded-[2.25rem] font-black uppercase tracking-widest text-[10px] md:text-xs transition-all active:scale-95 shadow-3xl ${
                  idx === 1 
                    ? 'bg-green-600 text-white hover:bg-green-500 shadow-green-600/30' 
                    : 'bg-slate-100 dark:bg-white/5 text-slate-900 dark:text-white hover:bg-slate-900 hover:text-white'
                }`}>
                  {t.selectPlan}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
