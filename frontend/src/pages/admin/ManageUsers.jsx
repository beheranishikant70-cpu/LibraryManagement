import { useState, useEffect, useCallback } from 'react';
import { Search, Trash2, Plus, ShieldCheck, ShieldOff, ChevronLeft, ChevronRight, X, UserPlus } from 'lucide-react';
import { usersAPI } from '../../utils/api';

function AddUserModal({ onClose, onSave }) {
  const [form, setForm] = useState({ name:'', email:'', role:'member', phone:'', address:'' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try { await usersAPI.create(form); onSave(); }
    catch (err) { setError(err.response?.data?.message || 'Failed to add user'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="glass-card w-full max-w-md">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-white">Add New Member</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X className="w-5 h-5"/></button>
        </div>
        {error && <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 mb-4 text-red-400 text-sm">{error}</div>}
        <form onSubmit={submit} className="space-y-4">
          <div><label className="label">Full Name *</label><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="input-field" required/></div>
          <div><label className="label">Email *</label><input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} className="input-field" required/></div>
          <div><label className="label">Role</label>
            <select value={form.role} onChange={e=>setForm({...form,role:e.target.value})} className="select-field">
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div><label className="label">Phone</label><input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} className="input-field"/></div>
          <div><label className="label">Address</label><input value={form.address} onChange={e=>setForm({...form,address:e.target.value})} className="input-field"/></div>
          <div className="flex gap-3 justify-end pt-1">
            <button type="button" onClick={onClose} className="btn-secondary px-5">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary px-5 flex items-center gap-2">
              {loading && <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"/>}
              Add Member
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ManageUsers() {
  const [users, setUsers]   = useState([]);
  const [total, setTotal]   = useState(0);
  const [page, setPage]     = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await usersAPI.getAll({ search, page, limit: 15 });
      setUsers(data.users); setTotal(data.total);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [search, page]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id) => {
    try { await usersAPI.delete(id); load(); } catch (e) { alert(e.response?.data?.message || 'Delete failed'); }
    setDeleting(null);
  };

  const handleToggle = async (id) => {
    try { await usersAPI.toggleStatus(id); load(); } catch (e) { alert('Failed'); }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div><h1 className="page-title">Manage Users</h1><p className="page-sub">{total} registered members</p></div>
        <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2"><UserPlus className="w-4 h-4"/> Add Member</button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"/>
        <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} className="input-field pl-10" placeholder="Search by name or email..."/>
      </div>

      <div className="table-wrap overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead><tr>{['Member','Email','Role','Borrows','Status','Actions'].map(h=><th key={h} className="th">{h}</th>)}</tr></thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="td text-center py-12">
                <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"/>
              </td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={6} className="td text-center py-12 text-slate-500">No users found</td></tr>
            ) : users.map(u => (
              <tr key={u._id} className="tr">
                <td className="td">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-600/20 border border-blue-500/20 flex items-center justify-center text-blue-400 font-bold text-sm shrink-0">{u.name?.[0]?.toUpperCase()}</div>
                    <span className="text-sm font-medium text-white">{u.name}</span>
                  </div>
                </td>
                <td className="td text-sm text-slate-400">{u.email}</td>
                <td className="td"><span className={u.role==='admin' ? 'badge badge-blue' : 'badge badge-green'}>{u.role}</span></td>
                <td className="td text-sm text-slate-300">{u.borrowCount||0} <span className="text-slate-500 text-xs">({u.activeBorrows||0} active)</span></td>
                <td className="td">{u.isActive ? <span className="badge badge-green">Active</span> : <span className="badge badge-red">Inactive</span>}</td>
                <td className="td">
                  <div className="flex items-center gap-2">
                    <button onClick={() => handleToggle(u._id)} title={u.isActive?'Deactivate':'Activate'}
                      className={`p-1.5 rounded-lg transition-colors ${u.isActive?'text-slate-400 hover:text-amber-400 hover:bg-amber-500/10':'text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10'}`}>
                      {u.isActive ? <ShieldOff className="w-3.5 h-3.5"/> : <ShieldCheck className="w-3.5 h-3.5"/>}
                    </button>
                    <button onClick={() => setDeleting(u)} className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
                      <Trash2 className="w-3.5 h-3.5"/>
                    </button>
                  </div>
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

      {showAdd && <AddUserModal onClose={() => setShowAdd(false)} onSave={() => { setShowAdd(false); load(); }}/>}

      {deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
          <div className="glass-card max-w-sm w-full text-center">
            <Trash2 className="w-10 h-10 text-red-400 mx-auto mb-3"/>
            <h3 className="text-lg font-bold text-white mb-2">Delete User?</h3>
            <p className="text-slate-400 text-sm mb-5">Remove <strong>{deleting.name}</strong> from the system?</p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setDeleting(null)} className="btn-secondary px-5">Cancel</button>
              <button onClick={() => handleDelete(deleting._id)} className="btn-danger px-5 py-2.5">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
