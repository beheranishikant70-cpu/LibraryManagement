import { useState, useEffect } from 'react';
import { BookOpen, Users, BookMarked, AlertTriangle, TrendingUp } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { analyticsAPI } from '../../utils/api';

const COLORS = ['#3b82f6','#8b5cf6','#06b6d4','#10b981','#f59e0b','#ef4444','#ec4899','#84cc16'];

const Tip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-xl p-3 text-xs border border-white/10 shadow-xl">
      <p className="text-slate-300 font-semibold mb-1">{label}</p>
      {payload.map(p => <p key={p.name} style={{ color: p.color }}>{p.name}: <strong>{p.value}</strong></p>)}
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="stat-card flex items-center gap-4">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
      <Icon className="w-5 h-5" />
    </div>
    <div>
      <p className="text-slate-400 text-sm">{label}</p>
      <p className="text-2xl font-bold text-white">{value ?? <span className="text-slate-600 text-lg">—</span>}</p>
    </div>
  </div>
);

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsAPI.dashboard()
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const s = data?.stats || {};

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="page-title">Dashboard</h1>
        <p className="page-sub">Library overview and activity summary.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={BookOpen}      label="Total Books"    value={s.totalBooks}    color="bg-blue-500/20 text-blue-400" />
        <StatCard icon={Users}         label="Total Members"  value={s.totalUsers}    color="bg-purple-500/20 text-purple-400" />
        <StatCard icon={BookMarked}    label="Borrowed Now"   value={s.borrowedBooks} color="bg-cyan-500/20 text-cyan-400" />
        <StatCard icon={AlertTriangle} label="Overdue"        value={s.overdueBooks}  color="bg-red-500/20 text-red-400" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card">
          <h3 className="font-semibold text-white mb-1">Monthly Activity</h3>
          <p className="text-slate-400 text-xs mb-5">Borrows & returns — last 6 months</p>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={data?.monthlyActivity || []}>
              <defs>
                <linearGradient id="gB" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="gR" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#06b6d4" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="month" tick={{ fill:'#64748b', fontSize:12 }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fill:'#64748b', fontSize:12 }} axisLine={false} tickLine={false}/>
              <Tooltip content={<Tip />} />
              <Area type="monotone" dataKey="borrows" name="Borrows" stroke="#3b82f6" fill="url(#gB)" strokeWidth={2}/>
              <Area type="monotone" dataKey="returns" name="Returns" stroke="#06b6d4" fill="url(#gR)" strokeWidth={2}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card">
          <h3 className="font-semibold text-white mb-4">By Category</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={data?.categoryStats || []} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={40} paddingAngle={3}>
                {(data?.categoryStats || []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]}/>)}
              </Pie>
              <Tooltip content={<Tip />}/>
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize:'11px', color:'#94a3b8' }}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top books */}
      {data?.topBooks?.length > 0 && (
        <div className="glass-card">
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-400"/> Most Borrowed Books
          </h3>
          <div className="space-y-3">
            {data.topBooks.map((book, i) => (
              <div key={i} className="flex items-center gap-4 p-3 bg-slate-800/40 rounded-xl">
                <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 ${i === 0 ? 'bg-yellow-500/20 text-yellow-400' : i === 1 ? 'bg-slate-400/20 text-slate-300' : 'bg-orange-500/20 text-orange-400'}`}>{i+1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{book.title}</p>
                  <p className="text-xs text-slate-400">{book.author}</p>
                </div>
                <span className="badge badge-blue">{book.count} borrows</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
