import { Outlet, Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { BookOpen, LayoutDashboard, Search, BookMarked, Menu, X, ChevronRight, Library, ShieldCheck } from 'lucide-react';

const NAV = [
  { to: '/member',            label: 'Dashboard',   icon: LayoutDashboard, end: true },
  { to: '/member/browse',     label: 'Browse Books', icon: Search },
  { to: '/member/my-books',   label: 'My Books',     icon: BookMarked },
];

export default function MemberLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  const isActive = (to, end) => end ? pathname === to : pathname.startsWith(to);

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-white/10">
        <Link to="/member" className="flex items-center gap-2.5 font-bold text-lg">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shrink-0">
            <Library className="w-4 h-4 text-white" />
          </div>
          <span className="text-gradient">LibraryOS</span>
        </Link>
        <p className="text-xs text-slate-500 mt-1 ml-10">Member Portal</p>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <Link key={to} to={to} onClick={() => setOpen(false)}
            className={`sidebar-link ${isActive(to, end) ? 'active' : ''}`}>
            <Icon className="w-4 h-4 shrink-0" />
            {label}
            {isActive(to, end) && <ChevronRight className="w-3 h-3 ml-auto" />}
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10">
        <Link to="/admin" className="sidebar-link text-purple-400 hover:bg-purple-500/10">
          <ShieldCheck className="w-4 h-4" /> Switch to Admin View
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <aside className="hidden lg:flex w-64 glass border-r border-white/10 flex-col fixed inset-y-0 left-0 z-30">
        <SidebarContent />
      </aside>

      {open && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <aside className="relative w-72 glass border-r border-white/10 flex flex-col">
            <button onClick={() => setOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        <header className="lg:hidden glass border-b border-white/10 px-4 py-3 flex items-center gap-3">
          <button onClick={() => setOpen(true)} className="text-slate-400 hover:text-white">
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-semibold text-white">LibraryOS</span>
        </header>
        <main className="flex-1 p-5 lg:p-8 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
