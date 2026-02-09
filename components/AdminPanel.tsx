
import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { UserStatus, Plan } from '../types';

const AdminPanel: React.FC = () => {
  const [users, setUsers] = useState<UserStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error', msg: string } | null>(null);
  
  // Force Kill State
  const [sessionToKill, setSessionToKill] = useState('');
  const [showKillConfirm, setShowKillConfirm] = useState(false);

  const [newPlan, setNewPlan] = useState({
    name: '',
    max_sessions: 5,
    price_monthly: 99
  });

  const fetchUsers = async () => {
    try {
      const response = await api.get('/admin/users-status');
      
      let usersArray: UserStatus[] = [];
      if (Array.isArray(response)) {
        usersArray = response;
      } else if (response && typeof response === 'object') {
        usersArray = response.users || response.data || [];
      }
      
      setUsers(Array.isArray(usersArray) ? usersArray : []);
    } catch (err) {
      console.error('Failed to fetch user status:', err);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await api.adminPost('/plans', newPlan);
      setFeedback({ type: 'success', msg: 'Plan created successfully' });
      setShowPlanModal(false);
    } catch (err) {
      setFeedback({ type: 'error', msg: 'Failed to create plan' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleForceKillSession = async () => {
    if (!sessionToKill) return;
    setActionLoading(true);
    setFeedback(null);
    try {
      // Using the user-provided endpoint: DELETE /api/admin/session/{session_id}
      // api.delete prepends /api, so this becomes /api/admin/session/{id}
      await api.delete(`/admin/session/${sessionToKill}`);
      setFeedback({ type: 'success', msg: `Session ${sessionToKill} has been forcibly terminated.` });
      setSessionToKill('');
      setShowKillConfirm(false);
      fetchUsers(); // Refresh counts to reflect changes
    } catch (err: any) {
      setFeedback({ type: 'error', msg: `Force termination failed: ${err.message || 'Check ID and permissions'}` });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Admin Command Center</h2>
          <p className="text-sm text-gray-500">Global system oversight and infrastructure management</p>
        </div>
        <button 
          onClick={() => setShowPlanModal(true)}
          className="bg-purple-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-purple-700 shadow-lg shadow-purple-500/20 transition-all flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Create New Plan
        </button>
      </div>

      {feedback && (
        <div className={`p-4 rounded-2xl text-sm font-bold animate-in fade-in slide-in-from-top-2 flex items-center justify-between gap-3 shadow-sm ${
          feedback.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'
        }`}>
          <div className="flex items-center gap-3">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={feedback.type === 'success' ? "M5 13l4 4L19 7" : "M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"} />
            </svg>
            {feedback.msg}
          </div>
          <button onClick={() => setFeedback(null)} className="p-1 hover:bg-black/5 rounded-full transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* User Status Table */}
        <div className="xl:col-span-2 bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100 bg-gray-50/50">
            <h3 className="text-lg font-bold text-gray-900">User Performance & Status</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b border-gray-100 text-gray-500 text-sm font-semibold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-5">Account</th>
                  <th className="px-6 py-5">Active Sessions</th>
                  <th className="px-6 py-5">Network Status</th>
                  <th className="px-6 py-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="text-center py-20">
                      <div className="flex flex-col items-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500 mb-4"></div>
                        <p className="text-gray-400 font-medium">Syncing with server...</p>
                      </div>
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-20 text-gray-400">
                      <p className="font-medium">No registered users in system</p>
                    </td>
                  </tr>
                ) : (
                  users.map(user => (
                    <tr key={user.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <img src={`https://ui-avatars.com/api/?name=${user.username}&background=random`} className="w-10 h-10 rounded-full border border-gray-100 shadow-sm" alt={user.username} />
                          <div>
                            <span className="font-bold text-gray-900 block">{user.username}</span>
                            <span className="text-xs text-gray-400 font-medium">{user.plan || 'Free Tier'}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                         <div className="flex items-center gap-2">
                            <div className="w-2.5 h-2.5 rounded-full bg-blue-500"></div>
                            <span className="font-bold text-gray-900">{user.sessions_count}</span>
                         </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${user.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {user.is_active ? 'Online' : 'Restricted'}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <button className="bg-gray-100 text-gray-600 px-4 py-2 rounded-xl font-bold text-xs hover:bg-gray-200 transition-all active:scale-95">Configure</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* System Administration Tools */}
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100 border-t-4 border-t-red-500">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-red-50 text-red-600 rounded-xl flex items-center justify-center shadow-inner">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-900">Force Termination</h3>
            </div>
            <p className="text-sm text-gray-500 mb-6 leading-relaxed">
              Administrative override to immediately sever a WhatsApp session connection. This is permanent and stops all active tasks for that session.
            </p>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Session Identifier</label>
                <input 
                  type="text" 
                  className="w-full px-5 py-4 bg-gray-50 border-2 border-transparent focus:border-red-500 focus:bg-white rounded-2xl outline-none transition-all placeholder:text-gray-300 font-mono text-sm shadow-inner"
                  placeholder="sess_2_1770..."
                  value={sessionToKill}
                  onChange={e => setSessionToKill(e.target.value)}
                />
              </div>
              <button 
                onClick={() => setShowKillConfirm(true)}
                disabled={!sessionToKill || actionLoading}
                className="w-full py-4 bg-red-600 text-white rounded-2xl font-black hover:bg-red-700 disabled:opacity-50 transition-all shadow-xl shadow-red-500/20 uppercase tracking-widest text-xs active:scale-[0.98]"
              >
                Execute Kill Command
              </button>
            </div>
          </div>

          <div className="bg-slate-900 p-8 rounded-[2rem] text-white shadow-xl shadow-slate-900/20">
            <h3 className="text-lg font-bold mb-6 flex items-center justify-between">
              System Metrics
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]"></span>
            </h3>
            <div className="space-y-5">
              <div className="flex justify-between items-center group">
                <span className="text-slate-400 text-sm group-hover:text-slate-200 transition-colors">Managed Accounts</span>
                <span className="font-bold bg-slate-800 px-3 py-1 rounded-lg">{users.length}</span>
              </div>
              <div className="flex justify-between items-center group">
                <span className="text-slate-400 text-sm group-hover:text-slate-200 transition-colors">Concurrent Sessions</span>
                <span className="font-bold bg-slate-800 px-3 py-1 rounded-lg">{users.reduce((acc, u) => acc + u.sessions_count, 0)}</span>
              </div>
              <div className="pt-5 border-t border-slate-800">
                <div className="flex items-center gap-3">
                   <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                   <span className="text-green-400 text-[10px] font-black uppercase tracking-widest">Engine Cluster: Online</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal for Force Kill */}
      {showKillConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white rounded-[2.5rem] shadow-2xl max-w-sm w-full p-10 animate-in zoom-in-95 duration-200 text-center border-t-8 border-red-600">
            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-inner">
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-2xl font-black text-gray-900 mb-3 uppercase tracking-tight">Warning</h3>
            <p className="text-gray-500 text-sm mb-10 leading-relaxed font-medium">
              You are overriding the system to terminate session: <br/><span className="font-mono bg-gray-100 px-2 py-1 rounded text-red-600 text-xs font-bold mt-2 inline-block">{sessionToKill}</span>. This action is irreversible.
            </p>
            <div className="space-y-3">
              <button 
                onClick={handleForceKillSession}
                disabled={actionLoading}
                className="w-full bg-red-600 text-white py-4 rounded-2xl font-black hover:bg-red-700 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-xl shadow-red-500/20 uppercase tracking-widest text-xs"
              >
                {actionLoading ? <div className="animate-spin w-4 h-4 border-2 border-white/30 border-t-white rounded-full"></div> : 'Confirm Termination'}
              </button>
              <button 
                onClick={() => setShowKillConfirm(false)}
                className="w-full bg-gray-100 text-gray-500 py-4 rounded-2xl font-bold hover:bg-gray-200 transition-all uppercase tracking-widest text-xs"
              >
                Abort Command
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Plan Modal */}
      {showPlanModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-[100] animate-in fade-in duration-300">
          <div className="bg-white rounded-[2.5rem] shadow-2xl max-w-md w-full p-10 animate-in zoom-in-95 duration-200">
            <h3 className="text-2xl font-black text-gray-900 mb-8 flex items-center gap-3">
               <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-7.714 2.143L11 21l-2.286-6.857L1 12l7.714-2.143L11 3z" /></svg>
               </div>
               New Subscription Tier
            </h3>
            <form onSubmit={handleCreatePlan} className="space-y-5">
              <div>
                <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest px-1">Plan Label</label>
                <input 
                  type="text" 
                  className="w-full px-5 py-4 bg-gray-50 border-2 border-transparent focus:border-purple-500 focus:bg-white rounded-2xl outline-none transition-all placeholder:text-gray-300 shadow-inner font-bold"
                  placeholder="e.g. Diamond Partner"
                  value={newPlan.name}
                  onChange={e => setNewPlan({...newPlan, name: e.target.value})}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest px-1">Session Limit</label>
                  <input 
                    type="number" 
                    className="w-full px-5 py-4 bg-gray-50 border-2 border-transparent focus:border-purple-500 focus:bg-white rounded-2xl outline-none transition-all shadow-inner font-bold"
                    value={newPlan.max_sessions}
                    onChange={e => setNewPlan({...newPlan, max_sessions: parseInt(e.target.value)})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-400 mb-2 uppercase tracking-widest px-1">Monthly Cost ($)</label>
                  <input 
                    type="number" 
                    className="w-full px-5 py-4 bg-gray-50 border-2 border-transparent focus:border-purple-500 focus:bg-white rounded-2xl outline-none transition-all shadow-inner font-bold"
                    value={newPlan.price_monthly}
                    onChange={e => setNewPlan({...newPlan, price_monthly: parseInt(e.target.value)})}
                    required
                  />
                </div>
              </div>
              <div className="flex gap-4 pt-6">
                <button 
                  type="button" 
                  onClick={() => setShowPlanModal(false)}
                  className="flex-1 px-4 py-4 bg-gray-100 text-gray-600 rounded-2xl font-bold hover:bg-gray-200 transition-all uppercase tracking-widest text-xs"
                >
                  Discard
                </button>
                <button 
                  type="submit" 
                  disabled={actionLoading}
                  className="flex-1 px-4 py-4 bg-purple-600 text-white rounded-2xl font-black hover:bg-purple-700 shadow-xl shadow-purple-500/20 transition-all uppercase tracking-widest text-xs"
                >
                  {actionLoading ? 'Deploying...' : 'Activate Plan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
