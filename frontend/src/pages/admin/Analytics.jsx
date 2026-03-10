import { useState, useEffect } from 'react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { analyticsAPI } from '../../utils/api';
import { TrendingUp, BookOpen, Users, AlertTriangle, BookMarked } from 'lucide-react';

const COLORS = ['#3b82f6','#8b5cf6','#06b6d4','#10b981','#f59e0b','#ef4444','#ec4899','#84cc16'];

const Tip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-xl p-3 text-xs border border-white/10">
      <p className="text-slate-300 font-semibold mb-1">{label}</p>
      {payload.map(p => <p key={p.name} style={{ color: p.color }}>{p.name}: <strong>{p.value}</strong></p>)}
    </div>
  );
};

export default function Analytics() {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsAPI.dashboard().then(r => setData(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"/>
    </div>
  );

  const s = data?.stats || {};

  return (
    <div className="space-y-8 animate-fade-in">
      <div><h1 className="page-title">Analytics</h1><p className="page-sub">Library usage insights and statistics.</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: BookOpen,      label: 'Total Books',    value: s.totalBooks,    color: 'bg-blue-500/20 text-blue-400' },
          { icon: Users,         label: 'Members',        value: s.totalUsers,    color: 'bg-purple-500/20 text-purple-400' },
          { icon: BookMarked,    label: 'Active Borrows', value: s.borrowedBooks, color: 'bg-cyan-500/20 text-cyan-400' },
          { icon: AlertTriangle, label: 'Overdue',        value: s.overdueBooks,  color: 'bg-red-500/20 text-red-400' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="glass-card flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${color}`}><Icon className="w-4 h-4"/></div>
            <div><p className="text-slate-400 text-xs">{label}</p><p className="text-xl font-bold text-white">{value ?? 0}</p></div>
          </div>
        ))}
      </div>

      <div className="glass-card">
        <h3 className="font-semibold text-white mb-1 flex items-center gap-2"><TrendingUp className="w-4 h-4 text-blue-400"/> Borrowing Trends</h3>
        <p className="text-slate-400 text-xs mb-5">Monthly borrows & returns — last 6 months</p>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={data?.monthlyActivity || []}>
            <defs>
              <linearGradient id="gB" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/><stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="gR" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/><stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b"/>
            <XAxis dataKey="month" tick={{ fill:'#64748b', fontSize:12 }} axisLine={false} tickLine={false}/>
            <YAxis tick={{ fill:'#64748b', fontSize:12 }} axisLine={false} tickLine={false}/>
            <Tooltip content={<Tip/>}/>
            <Area type="monotone" dataKey="borrows" name="Borrows" stroke="#3b82f6" fill="url(#gB)" strokeWidth={2}/>
            <Area type="monotone" dataKey="returns" name="Returns" stroke="#06b6d4" fill="url(#gR)" strokeWidth={2}/>
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card">
          <h3 className="font-semibold text-white mb-4">Category Distribution</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={data?.categoryStats || []} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={95} innerRadius={45} paddingAngle={3}>
                {(data?.categoryStats || []).map((_,i) => <Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
              </Pie>
              <Tooltip content={<Tip/>}/>
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize:'11px', color:'#94a3b8' }}/>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card">
          <h3 className="font-semibold text-white mb-4">Top Borrowed Books</h3>
          {data?.topBooks?.length > 0 ? (
            <div className="space-y-3">
              {data.topBooks.map((book, i) => (
                <div key={i} className="flex items-center gap-3 p-2.5 bg-slate-800/40 rounded-xl">
                  <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 ${i===0?'bg-yellow-500/20 text-yellow-400':i===1?'bg-slate-400/20 text-slate-300':'bg-orange-500/20 text-orange-400'}`}>{i+1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{book.title}</p>
                    <p className="text-xs text-slate-400">{book.author}</p>
                  </div>
                  <span className="badge badge-blue">{book.count}</span>
                </div>
              ))}
            </div>
          ) : <p className="text-slate-500 text-sm text-center py-8">No borrow data yet</p>}
        </div>
      </div>
    </div>
  );
}
