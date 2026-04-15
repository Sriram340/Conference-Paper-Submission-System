import React, { useState, useEffect } from 'react';
import { analyticsService } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, CartesianGrid, RadarChart, Radar, PolarGrid, PolarAngleAxis } from 'recharts';
import toast from 'react-hot-toast';

const COLORS = ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsService.getDashboard().then(({ data: d }) => setData(d)).catch(() => toast.error('Failed to load analytics')).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!data) return null;

  const { stats, charts } = data;
  const statusDist = charts.statusDistribution?.map(d => ({ name: d._id?.replace('_', ' '), value: d.count })) || [];
  const subOverTime = charts.submissionsOverTime?.map(d => ({ name: `${d._id.year}-${String(d._id.month).padStart(2, '0')}`, papers: d.count })) || [];
  const topKeywords = charts.topKeywords?.slice(0, 8).map(k => ({ name: k._id, count: k.count })) || [];
  const scoreRadar = charts.avgScores ? [
    { subject: 'Originality', A: charts.avgScores.avgOriginality || 0 },
    { subject: 'Technical', A: charts.avgScores.avgTechnical || 0 },
    { subject: 'Presentation', A: charts.avgScores.avgPresentation || 0 },
    { subject: 'Overall', A: charts.avgScores.avgOverall || 0 },
  ] : [];

  return (
    <div className="animate-fade">
      <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.75rem', fontWeight: 800, marginBottom: '2rem' }}>Analytics Dashboard</h1>

      {/* Summary */}
      <div className="grid-4" style={{ marginBottom: '2rem' }}>
        {[
          { label: 'Total Papers', value: stats.totalPapers, icon: '📄', accent: '#4f46e5' },
          { label: 'Accepted', value: stats.acceptedPapers, icon: '✅', accent: '#10b981' },
          { label: 'Acceptance Rate', value: `${stats.acceptanceRate}%`, icon: '📈', accent: '#06b6d4' },
          { label: 'Total Reviews', value: stats.totalReviews, icon: '🔍', accent: '#f59e0b' },
        ].map(s => (
          <div key={s.label} className="stat-card" style={{ borderTopColor: s.accent }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1rem', marginBottom: '1.25rem' }}>Submissions Over Time</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={subOverTime}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: 'rgba(12,16,28,0.98)', border: '1px solid var(--border)', borderRadius: 8 }} />
              <Bar dataKey="papers" fill="#4f46e5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1rem', marginBottom: '1.25rem' }}>Submission Status</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={statusDist} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}>
                {statusDist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: 'rgba(12,16,28,0.98)', border: '1px solid var(--border)', borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
            {statusDist.map((d, i) => <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.72rem', color: 'var(--text-muted)' }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: COLORS[i % COLORS.length], display: 'inline-block' }} />{d.name}: {d.value}</div>)}
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1rem', marginBottom: '1.25rem' }}>Top Keywords</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={topKeywords} layout="vertical">
              <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
              <YAxis dataKey="name" type="category" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} width={120} />
              <Tooltip contentStyle={{ background: 'rgba(12,16,28,0.98)', border: '1px solid var(--border)', borderRadius: 8 }} />
              <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                {topKeywords.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {scoreRadar.length > 0 && (
          <div className="card">
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1rem', marginBottom: '1.25rem' }}>Average Review Scores</h3>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={scoreRadar}>
                <PolarGrid stroke="rgba(255,255,255,0.08)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                <Radar dataKey="A" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.2} />
                <Tooltip contentStyle={{ background: 'rgba(12,16,28,0.98)', border: '1px solid var(--border)', borderRadius: 8 }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Reviewer leaderboard */}
      {charts.reviewerActivity?.length > 0 && (
        <div className="card">
          <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1rem', marginBottom: '1.25rem' }}>Top Reviewers</h3>
          {charts.reviewerActivity.map((r, i) => (
            <div key={i} className="flex-between" style={{ padding: '0.75rem 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: `${COLORS[i]}22`, border: `2px solid ${COLORS[i]}55`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 700, color: COLORS[i] }}>{i + 1}</div>
                <span style={{ fontWeight: 500, fontSize: '0.875rem' }}>{r.name}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div className="progress" style={{ width: 80 }}><div className="progress-bar" style={{ width: `${(r.count / charts.reviewerActivity[0]?.count) * 100}%` }} /></div>
                <span style={{ fontSize: '0.825rem', fontWeight: 600 }}>{r.count} reviews</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
