import { useState, useEffect, useCallback } from 'react';
import { Search, BookOpen, ChevronLeft, ChevronRight, X, User, Tag } from 'lucide-react';
import { booksAPI, borrowAPI, usersAPI } from '../../utils/api';
import { useSearchParams } from 'react-router-dom';

const CATS = ['Fiction','Non-Fiction','Science','Technology','History','Biography','Children','Mystery','Romance','Fantasy','Self-Help','Other'];

function BookCard({ book, userId, onBorrow, borrowing }) {
  const available = book.availableCopies > 0;
  return (
    <div className="glass rounded-2xl overflow-hidden hover:border-blue-500/20 hover:-translate-y-1 transition-all duration-300 group flex flex-col">
      <div className="h-44 bg-slate-800/60 relative overflow-hidden">
        {book.coverImage
          ? <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/>
          : <div className="w-full h-full flex items-center justify-center"><BookOpen className="w-10 h-10 text-slate-600"/></div>}
        <div className="absolute top-2 right-2">
          <span className={`badge ${available ? 'badge-green' : 'badge-red'}`}>{available ? `${book.availableCopies} left` : 'Out'}</span>
        </div>
      </div>
      <div className="p-4 flex flex-col flex-1">
        <span className="badge badge-blue text-xs mb-2 self-start">{book.category}</span>
        <h3 className="font-bold text-white text-sm line-clamp-2 mb-1 leading-snug">{book.title}</h3>
        <p className="text-slate-400 text-xs mb-3 flex items-center gap-1"><User className="w-3 h-3"/>{book.author}</p>
        <div className="mt-auto">
          {userId ? (
            <button onClick={() => onBorrow(book._id)} disabled={!available || borrowing === book._id}
              className="w-full btn-primary text-sm py-2 flex items-center justify-center gap-2">
              {borrowing === book._id && <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"/>}
              {available ? 'Borrow' : 'Unavailable'}
            </button>
          ) : (
            <p className="text-xs text-slate-500 text-center">Select a member to borrow</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BrowseBooks() {
  const [searchParams] = useSearchParams();
  const [books, setBooks]   = useState([]);
  const [total, setTotal]   = useState(0);
  const [page, setPage]     = useState(1);
  const [search, setSearch] = useState('');
  const [cat, setCat]       = useState('');
  const [loading, setLoading] = useState(true);
  const [borrowing, setBorrowing] = useState(null);
  const [msg, setMsg]       = useState({ text:'', type:'' });
  const [users, setUsers]   = useState([]);
  const [userId, setUserId] = useState(searchParams.get('userId') || '');

  useEffect(() => {
    usersAPI.getAll({ limit: 100, role: 'member' }).then(r => setUsers(r.data.users)).catch(console.error);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await booksAPI.getAll({ search, category: cat, page, limit: 12 });
      setBooks(data.books); setTotal(data.total);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [search, cat, page]);

  useEffect(() => { load(); }, [load]);

  const showMsg = (text, type) => { setMsg({ text, type }); setTimeout(() => setMsg({ text:'', type:'' }), 4000); };

  const handleBorrow = async (bookId) => {
    if (!userId) return showMsg('Please select a member first', 'error');
    setBorrowing(bookId);
    try { await borrowAPI.borrow({ userId, bookId }); showMsg('Book borrowed successfully!', 'success'); load(); }
    catch (e) { showMsg(e.response?.data?.message || 'Failed to borrow', 'error'); }
    setBorrowing(null);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div><h1 className="page-title">Browse Books</h1><p className="page-sub">{total} books in catalog</p></div>

      {msg.text && (
        <div className={`rounded-xl p-3 text-sm border flex items-center justify-between ${msg.type==='success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-red-500/10 border-red-500/30 text-red-400'}`}>
          {msg.text}
          <button onClick={() => setMsg({ text:'', type:'' })}><X className="w-4 h-4"/></button>
        </div>
      )}

      {/* Member selector */}
      <div className="glass rounded-xl p-4 flex items-center gap-3">
        <User className="w-4 h-4 text-slate-400 shrink-0"/>
        <select value={userId} onChange={e => setUserId(e.target.value)} className="bg-transparent flex-1 text-sm text-white focus:outline-none">
          <option value="" className="bg-slate-900">— Select member to borrow —</option>
          {users.map(u => <option key={u._id} value={u._id} className="bg-slate-900">{u.name} ({u.email})</option>)}
        </select>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"/>
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} className="input-field pl-10" placeholder="Search books..."/>
        </div>
        <select value={cat} onChange={e => { setCat(e.target.value); setPage(1); }} className="select-field sm:w-44">
          <option value="">All Categories</option>
          {CATS.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_,i) => <div key={i} className="glass rounded-2xl h-72 animate-pulse"/>)}
        </div>
      ) : books.length === 0 ? (
        <div className="glass-card text-center py-16">
          <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-3"/>
          <p className="text-slate-400">No books found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {books.map(book => <BookCard key={book._id} book={book} userId={userId} onBorrow={handleBorrow} borrowing={borrowing}/>)}
        </div>
      )}

      {total > 12 && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-400">{(page-1)*12+1}–{Math.min(page*12,total)} of {total}</span>
          <div className="flex gap-2">
            <button onClick={()=>setPage(p=>p-1)} disabled={page===1} className="p-2 glass rounded-xl text-slate-400 hover:text-white disabled:opacity-30"><ChevronLeft className="w-4 h-4"/></button>
            <button onClick={()=>setPage(p=>p+1)} disabled={page*12>=total} className="p-2 glass rounded-xl text-slate-400 hover:text-white disabled:opacity-30"><ChevronRight className="w-4 h-4"/></button>
          </div>
        </div>
      )}
    </div>
  );
}
