import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Clock, CheckCircle, AlertTriangle, BookMarked, ChevronRight, User } from 'lucide-react';
import { usersAPI, borrowAPI } from '../../utils/api';

const fmt = (d) => d ? new Date(d).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' }) : '—';

export default function MemberDashboard() {
  const [users, setUsers]   = useState([]);
  const [userId, setUserId] = useState('');
  const [stats, setStats]   = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load users for selector
  useEffect(() => {
    usersAPI.getAll({ limit: 100, role: 'member' }).then(r => setUsers(r.data.users)).catch(console.error);
  }, []);

  // Load stats when user changes
  useEffect(() => {
    if (!userId) { setStats(null); setRecent([]); return; }
    setLoading(true);
    Promise.all([
      borrowAPI.getStats({ userId }),
      borrowAPI.getAll({ userId, limit: 5 }),
    ]).then(([statsRes, borrowsRes]) => {
      setStats(statsRes.data);
      setRecent(borrowsRes.data.borrows);
    }).catch(console.error).finally(() => setLoading(false));
  }, [userId]);

  const selectedUser = users.find(u => u._id === userId);

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="page-title">Member Dashboard</h1>
        <p className="page-sub">Select a member to view their borrowing activity.</p>
      </div>

      {/* Member selector */}
      <div className="glass-card max-w-sm">
        <label className="label flex items-center gap-2"><User className="w-3.5 h-3.5"/> Select Member</label>
        <select value={userId} onChange={e => setUserId(e.target.value)} className="select-field">
          <option value="">— Choose a member —</option>
          {users.map(u => <option key={u._id} value={u._id}>{u.name} ({u.email})</option>)}
        </select>
      </div>

      {!userId && (
        <div className="glass-card text-center py-16">
          <BookMarked className="w-12 h-12 text-slate-600 mx-auto mb-3"/>
          <p className="text-slate-400">Select a member above to see their dashboard.</p>
        </div>
      )}

      {userId && loading && (
        <div className="flex items-center justify-center h-32">
          <div className="w-7 h-7 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"/>
        </div>
      )}

      {userId && !loading && stats && (
        <>
          <div className="flex items-center gap-3 px-1">
            <div className="w-9 h-9 rounded-full bg-blue-600/30 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold">{selectedUser?.name?.[0]}</div>
            <div>
              <p className="font-semibold text-white">{selectedUser?.name}</p>
              <p className="text-xs text-slate-500">{selectedUser?.email}</p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: BookMarked,    label: 'Active Borrows', value: stats.active,   color: 'bg-blue-500/20 text-blue-400' },
              { icon: AlertTriangle, label: 'Overdue',        value: stats.overdue,  color: 'bg-red-500/20 text-red-400' },
              { icon: CheckCircle,   label: 'Returned',       value: stats.returned, color: 'bg-emerald-500/20 text-emerald-400' },
              { icon: BookOpen,      label: 'Total Borrowed', value: stats.total,    color: 'bg-purple-500/20 text-purple-400' },
            ].map(({ icon: Icon, label, value, color }) => (
              <div key={label} className="stat-card">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}><Icon className="w-4 h-4"/></div>
                <p className="text-2xl font-bold text-white">{value ?? 0}</p>
                <p className="text-slate-400 text-sm">{label}</p>
              </div>
            ))}
          </div>

          {/* Quick actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link to={`/member/browse?userId=${userId}`} className="glass-card hover:border-blue-500/30 hover:-translate-y-1 transition-all duration-300 flex items-center gap-4 group">
              <div className="w-11 h-11 bg-blue-600/20 rounded-xl flex items-center justify-center group-hover:bg-blue-600/30 transition-colors"><BookOpen className="w-5 h-5 text-blue-400"/></div>
              <div className="flex-1"><h3 className="font-semibold text-white">Browse & Borrow</h3><p className="text-xs text-slate-400">Find and borrow books</p></div>
              <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-slate-400 transition-colors"/>
            </Link>
            <Link to={`/member/my-books?userId=${userId}`} className="glass-card hover:border-blue-500/30 hover:-translate-y-1 transition-all duration-300 flex items-center gap-4 group">
              <div className="w-11 h-11 bg-purple-600/20 rounded-xl flex items-center justify-center group-hover:bg-purple-600/30 transition-colors"><BookMarked className="w-5 h-5 text-purple-400"/></div>
              <div className="flex-1"><h3 className="font-semibold text-white">My Books</h3><p className="text-xs text-slate-400">View & return books</p></div>
              <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-slate-400 transition-colors"/>
            </Link>
          </div>

          {/* Recent activity */}
          {recent.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-white mb-4">Recent Activity</h2>
              <div className="space-y-3">
                {recent.map(b => (
                  <div key={b._id} className="glass rounded-xl p-4 flex items-center gap-4 hover:border-blue-500/10 transition-all">
                    {b.bookId?.coverImage
                      ? <img src={b.bookId.coverImage} alt="" className="w-10 h-14 object-cover rounded shrink-0"/>
                      : <div className="w-10 h-14 bg-slate-800 rounded flex items-center justify-center shrink-0"><BookOpen className="w-4 h-4 text-slate-600"/></div>}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white truncate">{b.bookId?.title}</p>
                      <p className="text-xs text-slate-400">{b.bookId?.author}</p>
                      <p className="text-xs text-slate-500 mt-1">Due: {fmt(b.dueDate)}</p>
                    </div>
                    <span className={`badge ${b.status==='returned'?'badge-green':b.status==='overdue'?'badge-red':'badge-blue'}`}>{b.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
