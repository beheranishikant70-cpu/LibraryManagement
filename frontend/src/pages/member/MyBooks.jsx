import { useState, useEffect, useCallback } from 'react';
import { BookOpen, Clock, CheckCircle, AlertTriangle, RotateCcw, ChevronLeft, ChevronRight, User } from 'lucide-react';
import { usersAPI, borrowAPI } from '../../utils/api';
import { useSearchParams } from 'react-router-dom';

const fmt = (d) => d ? new Date(d).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' }) : '—';
const daysLeft = (d) => Math.ceil((new Date(d) - new Date()) / (1000 * 60 * 60 * 24));

export default function MyBooks() {
  const [searchParams] = useSearchParams();
  const [users, setUsers]   = useState([]);
  const [userId, setUserId] = useState(searchParams.get('userId') || '');
  const [borrows, setBorrows] = useState([]);
  const [total, setTotal]   = useState(0);
  const [page, setPage]     = useState(1);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [returning, setReturning] = useState(null);
  const [msg, setMsg]       = useState('');

  useEffect(() => {
    usersAPI.getAll({ limit: 100, role: 'member' }).then(r => setUsers(r.data.users)).catch(console.error);
  }, []);

  const load = useCallback(async () => {
    if (!userId) { setBorrows([]); setTotal(0); return; }
    setLoading(true);
    try {
      const { data } = await borrowAPI.getAll({ userId, status, page, limit: 10 });
      setBorrows(data.borrows); setTotal(data.total);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [userId, status, page]);

  useEffect(() => { load(); }, [load]);

  const handleReturn = async (id) => {
    setReturning(id);
    try {
      await borrowAPI.return(id);
      setMsg('✅ Book returned successfully!');
      load();
    } catch (e) { setMsg('❌ ' + (e.response?.data?.message || 'Return failed')); }
    setTimeout(() => setMsg(''), 3000);
    setReturning(null);
  };

  const TABS = [{ v:'', l:'All' }, { v:'borrowed', l:'Borrowed' }, { v:'overdue', l:'Overdue' }, { v:'returned', l:'Returned' }];

  return (
    <div className="space-y-6 animate-fade-in">
      <div><h1 className="page-title">My Books</h1><p className="page-sub">View and return borrowed books.</p></div>

      {msg && (
        <div className={`rounded-xl p-3 text-sm border ${msg.startsWith('✅') ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-red-500/10 border-red-500/30 text-red-400'}`}>{msg}</div>
      )}

      {/* Member selector */}
      <div className="glass rounded-xl p-4 flex items-center gap-3">
        <User className="w-4 h-4 text-slate-400 shrink-0"/>
        <select value={userId} onChange={e => { setUserId(e.target.value); setPage(1); }} className="bg-transparent flex-1 text-sm text-white focus:outline-none">
          <option value="" className="bg-slate-900">— Select a member —</option>
          {users.map(u => <option key={u._id} value={u._id} className="bg-slate-900">{u.name} ({u.email})</option>)}
        </select>
      </div>

      {!userId ? (
        <div className="glass-card text-center py-16">
          <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-3"/>
          <p className="text-slate-400">Select a member above to view their books.</p>
        </div>
      ) : (
        <>
          <div className="flex gap-2 flex-wrap">
            {TABS.map(({ v, l }) => (
              <button key={v} onClick={() => { setStatus(v); setPage(1); }}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${status===v ? 'bg-blue-600 text-white' : 'glass text-slate-400 hover:text-white'}`}>
                {l}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="space-y-3">{[...Array(3)].map((_,i) => <div key={i} className="glass rounded-2xl h-24 animate-pulse"/>)}</div>
          ) : borrows.length === 0 ? (
            <div className="glass-card text-center py-14">
              <BookOpen className="w-10 h-10 text-slate-600 mx-auto mb-3"/>
              <p className="text-slate-400">No books found for this filter.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {borrows.map(b => {
                const dl = b.status !== 'returned' ? daysLeft(b.dueDate) : null;
                return (
                  <div key={b._id} className={`glass rounded-2xl p-4 flex items-center gap-4 transition-all hover:border-blue-500/10 ${b.status==='overdue'?'border-red-500/20':''}`}>
                    {b.bookId?.coverImage
                      ? <img src={b.bookId.coverImage} alt="" className="w-11 h-15 object-cover rounded shrink-0"/>
                      : <div className="w-11 h-15 bg-slate-800 rounded flex items-center justify-center shrink-0"><BookOpen className="w-4 h-4 text-slate-600"/></div>}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-white text-sm truncate">{b.bookId?.title}</h3>
                      <p className="text-slate-400 text-xs">{b.bookId?.author}</p>
                      <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-slate-500">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3"/> Borrowed: {fmt(b.issueDate)}</span>
                        <span className={`flex items-center gap-1 ${dl !== null && dl < 0 ? 'text-red-400' : dl !== null && dl <= 3 ? 'text-amber-400' : ''}`}>
                          <AlertTriangle className="w-3 h-3"/> Due: {fmt(b.dueDate)}
                          {dl !== null && <span className="ml-0.5">({dl < 0 ? `${Math.abs(dl)}d overdue` : `${dl}d left`})</span>}
                        </span>
                        {b.returnDate && <span><CheckCircle className="w-3 h-3 inline mr-1 text-emerald-400"/>Returned: {fmt(b.returnDate)}</span>}
                        {b.fine > 0 && <span className="text-red-400 font-semibold">Fine: ${b.fine}</span>}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <span className={`badge ${b.status==='returned'?'badge-green':b.status==='overdue'?'badge-red':'badge-blue'}`}>{b.status}</span>
                      {b.status !== 'returned' && (
                        <button onClick={() => handleReturn(b._id)} disabled={returning===b._id}
                          className="flex items-center gap-1.5 text-xs bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-400 border border-emerald-500/30 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50">
                          {returning===b._id ? <div className="w-3 h-3 border border-emerald-400 border-t-transparent rounded-full animate-spin"/> : <RotateCcw className="w-3 h-3"/>}
                          Return
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {total > 10 && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">{total} total records</span>
              <div className="flex gap-2">
                <button onClick={()=>setPage(p=>p-1)} disabled={page===1} className="p-2 glass rounded-xl text-slate-400 hover:text-white disabled:opacity-30"><ChevronLeft className="w-4 h-4"/></button>
                <button onClick={()=>setPage(p=>p+1)} disabled={page*10>=total} className="p-2 glass rounded-xl text-slate-400 hover:text-white disabled:opacity-30"><ChevronRight className="w-4 h-4"/></button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
