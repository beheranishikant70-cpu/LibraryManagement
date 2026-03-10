import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Edit2, Trash2, X, BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { booksAPI } from '../../utils/api';

const CATS = ['Fiction','Non-Fiction','Science','Technology','History','Biography','Children','Mystery','Romance','Fantasy','Self-Help','Other'];
const EMPTY = { title:'', author:'', isbn:'', category:'Fiction', description:'', totalCopies:1, coverImage:'', publisher:'', publishedYear:'', language:'English', pages:'' };

function BookModal({ book, onClose, onSave }) {
  const [form, setForm] = useState(book || EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      book?._id ? await booksAPI.update(book._id, form) : await booksAPI.create(form);
      onSave();
    } catch (err) { setError(err.response?.data?.message || 'Failed to save book'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="glass-card w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-white">{book ? 'Edit Book' : 'Add New Book'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors"><X className="w-5 h-5"/></button>
        </div>
        {error && <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 mb-4 text-red-400 text-sm">{error}</div>}
        <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="label">Title *</label>
            <input value={form.title} onChange={e => set('title', e.target.value)} className="input-field" required/>
          </div>
          <div>
            <label className="label">Author *</label>
            <input value={form.author} onChange={e => set('author', e.target.value)} className="input-field" required/>
          </div>
          <div>
            <label className="label">ISBN *</label>
            <input value={form.isbn} onChange={e => set('isbn', e.target.value)} className="input-field" required/>
          </div>
          <div>
            <label className="label">Category</label>
            <select value={form.category} onChange={e => set('category', e.target.value)} className="select-field">
              {CATS.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Total Copies</label>
            <input type="number" min="1" value={form.totalCopies} onChange={e => set('totalCopies', e.target.value)} className="input-field"/>
          </div>
          <div>
            <label className="label">Publisher</label>
            <input value={form.publisher} onChange={e => set('publisher', e.target.value)} className="input-field"/>
          </div>
          <div>
            <label className="label">Year</label>
            <input type="number" value={form.publishedYear} onChange={e => set('publishedYear', e.target.value)} className="input-field"/>
          </div>
          <div>
            <label className="label">Pages</label>
            <input type="number" value={form.pages} onChange={e => set('pages', e.target.value)} className="input-field"/>
          </div>
          <div>
            <label className="label">Language</label>
            <input value={form.language} onChange={e => set('language', e.target.value)} className="input-field"/>
          </div>
          <div className="sm:col-span-2">
            <label className="label">Cover Image URL</label>
            <input value={form.coverImage} onChange={e => set('coverImage', e.target.value)} className="input-field" placeholder="https://..."/>
          </div>
          <div className="sm:col-span-2">
            <label className="label">Description</label>
            <textarea value={form.description} onChange={e => set('description', e.target.value)} className="input-field h-24 resize-none"/>
          </div>
          <div className="sm:col-span-2 flex gap-3 justify-end pt-1">
            <button type="button" onClick={onClose} className="btn-secondary px-5">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary px-5 flex items-center gap-2">
              {loading && <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"/>}
              {book ? 'Update' : 'Add Book'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ManageBooks() {
  const [books, setBooks]   = useState([]);
  const [total, setTotal]   = useState(0);
  const [page, setPage]     = useState(1);
  const [search, setSearch] = useState('');
  const [cat, setCat]       = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal]   = useState(null);
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await booksAPI.getAll({ search, category: cat, page, limit: 15 });
      setBooks(data.books); setTotal(data.total);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [search, cat, page]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id) => {
    try { await booksAPI.delete(id); load(); } catch (e) { alert(e.response?.data?.message || 'Delete failed'); }
    setDeleting(null);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div><h1 className="page-title">Manage Books</h1><p className="page-sub">{total} books in catalog</p></div>
        <button onClick={() => setModal('new')} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4"/> Add Book</button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"/>
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} className="input-field pl-10" placeholder="Search by title, author, ISBN..."/>
        </div>
        <select value={cat} onChange={e => { setCat(e.target.value); setPage(1); }} className="select-field sm:w-44">
          <option value="">All Categories</option>
          {CATS.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      <div className="table-wrap">
        <table className="w-full">
          <thead><tr>{['Book','ISBN','Category','Copies','Status','Actions'].map(h => <th key={h} className="th">{h}</th>)}</tr></thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="td text-center py-12">
                <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"/>
              </td></tr>
            ) : books.length === 0 ? (
              <tr><td colSpan={6} className="td text-center py-12 text-slate-500">No books found</td></tr>
            ) : books.map(b => (
              <tr key={b._id} className="tr">
                <td className="td">
                  <div className="flex items-center gap-3">
                    {b.coverImage
                      ? <img src={b.coverImage} alt="" className="w-9 h-12 object-cover rounded shrink-0"/>
                      : <div className="w-9 h-12 bg-blue-600/20 rounded flex items-center justify-center shrink-0"><BookOpen className="w-4 h-4 text-blue-400"/></div>
                    }
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate max-w-[180px]">{b.title}</p>
                      <p className="text-xs text-slate-400">{b.author}</p>
                    </div>
                  </div>
                </td>
                <td className="td text-xs font-mono text-slate-400">{b.isbn}</td>
                <td className="td"><span className="badge badge-blue">{b.category}</span></td>
                <td className="td text-sm text-slate-300">{b.availableCopies}/{b.totalCopies}</td>
                <td className="td">
                  {b.availableCopies > 0
                    ? <span className="badge badge-green">Available</span>
                    : <span className="badge badge-red">Unavailable</span>}
                </td>
                <td className="td">
                  <div className="flex items-center gap-2">
                    <button onClick={() => setModal(b)} className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"><Edit2 className="w-3.5 h-3.5"/></button>
                    <button onClick={() => setDeleting(b)} className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"><Trash2 className="w-3.5 h-3.5"/></button>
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
              <button onClick={() => setPage(p=>p-1)} disabled={page===1} className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30 hover:bg-white/10 rounded-lg"><ChevronLeft className="w-4 h-4"/></button>
              <button onClick={() => setPage(p=>p+1)} disabled={page*15>=total} className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30 hover:bg-white/10 rounded-lg"><ChevronRight className="w-4 h-4"/></button>
            </div>
          </div>
        )}
      </div>

      {modal && <BookModal book={modal === 'new' ? null : modal} onClose={() => setModal(null)} onSave={() => { setModal(null); load(); }}/>}

      {deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
          <div className="glass-card max-w-sm w-full text-center">
            <Trash2 className="w-10 h-10 text-red-400 mx-auto mb-3"/>
            <h3 className="text-lg font-bold text-white mb-2">Delete Book?</h3>
            <p className="text-slate-400 text-sm mb-5">Remove <strong>"{deleting.title}"</strong> permanently?</p>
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
