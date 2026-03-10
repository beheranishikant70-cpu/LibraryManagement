import { useState, useEffect, useCallback } from 'react';
import { CheckCircle, Clock, AlertTriangle, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import { borrowAPI } from '../../utils/api';

const fmt = (d) => d ? new Date(d).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' }) : '—';

export default function BorrowRecords() {
  const [borrows, setBorrows] = useState([]);
  const [total, setTotal]     = useState(0);
  const [page, setPage]       = useState(1);
  const [status, setStatus]   = useState('');
  const [loading, setLoading] = useState(true);
  const [returning, setReturning] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await borrowAPI.getAll({ status, page, limit: 15 });
      setBorrows(data.borrows); setTotal(data.total);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [status, page]);

  useEffect(() => { load(); }, [load]);

  const handleReturn = async (id) => {
    setReturning(id);
    try { await borrowAPI.return(id); load(); } catch (e) { alert(e.response?.data?.message || 'Failed'); }
    setReturning(null);
  };

  const TABS = [{ v:'', l:'All' }, { v:'borrowed', l:'Borrowed' }, { v:'overdue', l:'Overdue' }, { v:'returned', l:'Returned' }];
  const STATUS_STYLE = { borrowed: 'badge-blue', returned: 'badge-green', overdue: 'badge-red' };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div><h1 className="page-title">Borrow Records</h1><p className="page-sub">{total} total records</p></div>
        <button onClick={load} className="btn-secondary flex items-center gap-2 text-sm py-2 px-4">
          <RefreshCw className="w-3.5 h-3.5"/> Refresh
        </button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {TABS.map(({ v, l }) => (
          <button key={v} onClick={() => { setStatus(v); setPage(1); }}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${status===v ? 'bg-blue-600 text-white' : 'glass text-slate-400 hover:text-white'}`}>
            {l}
          </button>
        ))}
      </div>

      <div className="table-wrap overflow-x-auto">
        <table className="w-full min-w-[780px]">
          <thead><tr>{['Member','Book','Issue Date','Due Date','Return Date','Status','Action'].map(h=><th key={h} className="th">{h}</th>)}</tr></thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="td text-center py-12">
                <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"/>
              </td></tr>
            ) : borrows.length === 0 ? (
              <tr><td colSpan={7} className="td text-center py-12 text-slate-500">No records found</td></tr>
            ) : borrows.map(b => (
              <tr key={b._id} className="tr">
                <td className="td">
                  <p className="text-sm font-medium text-white">{b.userId?.name || '—'}</p>
                  <p className="text-xs text-slate-500">{b.userId?.email}</p>
                </td>
                <td className="td">
                  <p className="text-sm font-medium text-white max-w-[150px] truncate">{b.bookId?.title || '—'}</p>
                  <p className="text-xs text-slate-500">{b.bookId?.author}</p>
                </td>
                <td className="td text-sm text-slate-400">{fmt(b.issueDate)}</td>
                <td className="td text-sm text-slate-400">{fmt(b.dueDate)}</td>
                <td className="td text-sm text-slate-400">{fmt(b.returnDate)}</td>
                <td className="td">
                  <span className={`badge ${STATUS_STYLE[b.status] || 'badge-blue'}`}>{b.status}</span>
                  {b.fine > 0 && <span className="badge badge-red ml-1">${b.fine} fine</span>}
                </td>
                <td className="td">
                  {b.status !== 'returned' && (
                    <button onClick={() => handleReturn(b._id)} disabled={returning===b._id}
                      className="flex items-center gap-1.5 text-xs bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-400 border border-emerald-500/30 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50">
                      {returning===b._id
                        ? <div className="w-3 h-3 border border-emerald-400 border-t-transparent rounded-full animate-spin"/>
                        : <CheckCircle className="w-3 h-3"/>}
                      Return
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {total > 15 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-700/50">
            <span className="text-sm text-slate-400">{(page-1)*15+1}–{Math.min(page*15,total)} of {total}</span>
            <div className="flex gap-2">
              <button onClick={()=>setPage(p=>p-1)} disabled={page===1} className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30 hover:bg-white/10 rounded-lg"><ChevronLeft className="w-4 h-4"/></button>
              <button onClick={()=>setPage(p=>p+1)} disabled={page*15>=total} className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30 hover:bg-white/10 rounded-lg"><ChevronRight className="w-4 h-4"/></button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
