import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { analyticsService, paperService } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid } from 'recharts';

const COLORS = ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

const StatCard = ({ icon, label, value, sub, accent }) => (
  <div className="stat-card" style={{ borderTopColor: accent }}>
    <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{icon}</div>
    <div className="stat-value">{value}</div>
    <div className="stat-label">{label}</div>
    {sub && <div className="stat-change up">{sub}</div>}
  </div>
);

export default function Dashboard() {
  const { user, isChair } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState(null);
  const [recentPapers, setRecentPapers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        if (isChair) {
          const { data } = await analyticsService.getDashboard();
          setStats(data.stats);
          setCharts(data.charts);
        }
        const { data: pd } = await paperService.getAll({ limit: 5, page: 1 });
        setRecentPapers(pd.papers);
      } catch { /* silent */ } finally { setLoading(false); }
    };
    load();
  }, [isChair]);

  const statusColor = { submitted: '#06b6d4', under_review: '#f59e0b', accepted: '#10b981', rejected: '#ef4444', draft: '#475569' };
  const getStatusBadge = (s) => {
    const labels = { submitted: 'Submitted', under_review: 'Under Review', accepted: 'Accepted', rejected: 'Rejected', draft: 'Draft', revision_required: 'Revision', withdrawn: 'Withdrawn' };
    const colors = { submitted: 'badge-info', under_review: 'badge-warning', accepted: 'badge-success', rejected: 'badge-danger', draft: 'badge-neutral' };
    return <span className={`badge ${colors[s] || 'badge-neutral'}`}>{labels[s] || s}</span>;
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /><span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Loading dashboard...</span></div>;

  const subOverTime = charts?.submissionsOverTime?.map(d => ({
    name: `${d._id.year}-${String(d._id.month).padStart(2, '0')}`,
    papers: d.count,
  })) || [];

  const statusDist = charts?.statusDistribution?.map(d => ({ name: d._id, value: d.count })) || [];

  return (
    <div className="animate-fade">
      {/* Welcome */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.75rem', fontWeight: 800 }}>
          Welcome back, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stats Grid */}
      {isChair && stats && (
        <div className="grid-4" style={{ marginBottom: '2rem' }}>
          <StatCard icon="📄" label="Total Papers" value={stats.totalPapers} accent="var(--primary)" />
          <StatCard icon="✅" label="Accepted" value={stats.acceptedPapers} accent="var(--success)" />
          <StatCard icon="🔍" label="Under Review" value={stats.underReview} accent="var(--warning)" />
          <StatCard icon="📈" label="Acceptance Rate" value={`${stats.acceptanceRate}%`} accent="var(--secondary)" />
        </div>
      )}

      {/* Charts - Chair/Admin only */}
      {isChair && charts && (
        <div className="grid-2" style={{ marginBottom: '2rem' }}>
          <div className="card">
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1rem', marginBottom: '1.25rem' }}>Submissions Over Time</h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={subOverTime}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: 'rgba(12,16,28,0.98)', border: '1px solid var(--border)', borderRadius: 8 }} />
                <Line type="monotone" dataKey="papers" stroke="#4f46e5" strokeWidth={2} dot={{ fill: '#4f46e5', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1rem', marginBottom: '1.25rem' }}>Status Distribution</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={statusDist} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={{ stroke: 'var(--text-muted)' }}>
                  {statusDist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'rgba(12,16,28,0.98)', border: '1px solid var(--border)', borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Author stats cards */}
      {user?.role === 'author' && (
        <div className="grid-3" style={{ marginBottom: '2rem' }}>
          <StatCard icon="📤" label="Papers Submitted" value={user?.stats?.papersSubmitted || 0} accent="#4f46e5" />
          <StatCard icon="🏆" label="Papers Accepted" value={user?.stats?.papersAccepted || 0} accent="#10b981" />
          <StatCard icon="⭐" label="Reviews Done" value={user?.stats?.reviewsCompleted || 0} accent="#06b6d4" />
        </div>
      )}

      {/* Quick actions */}
      <div style={{ marginBottom: '2rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        {(user?.role === 'author' || user?.role === 'admin') && (
          <button className="btn btn-primary" onClick={() => navigate('/papers/submit')}>📤 Submit Paper</button>
        )}
        <button className="btn btn-secondary" onClick={() => navigate('/papers')}>📄 View Papers</button>
        {(user?.role === 'reviewer' || user?.role === 'chair' || user?.role === 'admin') && (
          <button className="btn btn-secondary" onClick={() => navigate('/reviews')}>🔍 My Reviews</button>
        )}
        <button className="btn btn-secondary" onClick={() => navigate('/conferences')}>🏛️ Conferences</button>
      </div>

      {/* Recent papers table */}
      <div className="card">
        <div className="flex-between" style={{ marginBottom: '1.25rem' }}>
          <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1rem' }}>Recent Papers</h3>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/papers')}>View All →</button>
        </div>

        {recentPapers.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>📭</div>
            <p>No papers yet.</p>
            {(user?.role === 'author' || user?.role === 'admin') && (
              <button className="btn btn-primary btn-sm" style={{ marginTop: '1rem' }} onClick={() => navigate('/papers/submit')}>Submit your first paper</button>
            )}
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>ID</th>
                  <th>Conference</th>
                  <th>Status</th>
                  <th>AI Score</th>
                  <th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {recentPapers.map(p => (
                  <tr key={p._id} onClick={() => navigate(`/papers/${p._id}`)} style={{ cursor: 'pointer' }}>
                    <td style={{ color: 'var(--text-primary)', maxWidth: 280 }}>
                      <div className="truncate" style={{ fontWeight: 500 }}>{p.title}</div>
                      {p.aiAnalysis?.overallScore && (
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>AI analyzed</div>
                      )}
                    </td>
                    <td><code style={{ fontSize: '0.75rem', color: 'var(--primary-light)' }}>{p.submissionNumber}</code></td>
                    <td>{p.conference?.acronym || '—'}</td>
                    <td>{getStatusBadge(p.status)}</td>
                    <td>
                      {p.aiAnalysis?.overallScore ? (
                        <div className={`score-ring ${p.aiAnalysis.overallScore >= 7.5 ? 'high' : p.aiAnalysis.overallScore >= 5 ? 'mid' : 'low'}`} style={{ width: 40, height: 40, fontSize: '0.75rem' }}>
                          {p.aiAnalysis.overallScore}
                        </div>
                      ) : <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Pending</span>}
                    </td>
                    <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Top keywords chart (chair only) */}
      {isChair && charts?.topKeywords?.length > 0 && (
        <div className="card" style={{ marginTop: '1.5rem' }}>
          <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1rem', marginBottom: '1.25rem' }}>Top Research Keywords</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={charts.topKeywords.map(k => ({ name: k._id, count: k.count }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} angle={-30} textAnchor="end" height={50} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: 'rgba(12,16,28,0.98)', border: '1px solid var(--border)', borderRadius: 8 }} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {charts.topKeywords.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
