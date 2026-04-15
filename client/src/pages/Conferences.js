import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { conferenceService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const statusColors = { upcoming: 'badge-neutral', open: 'badge-success', reviewing: 'badge-warning', decided: 'badge-info', archived: 'badge-neutral' };

export default function Conferences() {
  const navigate = useNavigate();
  const { isChair } = useAuth();
  const [conferences, setConferences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', acronym: '', description: '', dates: { submissionDeadline: '', conferenceStart: '', conferenceEnd: '', notificationDate: '' }, venue: { city: '', country: '' } });

  useEffect(() => {
    conferenceService.getAll().then(({ data }) => setConferences(data.conferences)).catch(() => toast.error('Failed to load')).finally(() => setLoading(false));
  }, []);

  const handleCreate = async () => {
    if (!form.name || !form.acronym) return toast.error('Name and acronym required');
    try {
      const { data } = await conferenceService.create(form);
      setConferences(p => [data.conference, ...p]);
      setShowCreate(false);
      toast.success('Conference created!');
    } catch { toast.error('Failed to create conference'); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="animate-fade">
      <div className="flex-between" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.75rem', fontWeight: 800 }}>Conferences</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>{conferences.length} conference{conferences.length !== 1 ? 's' : ''}</p>
        </div>
        {isChair && <button className="btn btn-primary" onClick={() => setShowCreate(p => !p)}>+ New Conference</button>}
      </div>

      {showCreate && (
        <div className="card" style={{ marginBottom: '1.5rem', border: '1px solid rgba(79,70,229,0.25)' }}>
          <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1rem', marginBottom: '1.25rem' }}>Create Conference</h3>
          <div className="grid-2">
            <div className="form-group"><label className="form-label">Conference Name *</label><input className="form-control" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="International Conference on AI..." /></div>
            <div className="form-group"><label className="form-label">Acronym *</label><input className="form-control" value={form.acronym} onChange={e => setForm(p => ({ ...p, acronym: e.target.value.toUpperCase() }))} placeholder="ICAI 2025" /></div>
            <div className="form-group"><label className="form-label">City</label><input className="form-control" value={form.venue.city} onChange={e => setForm(p => ({ ...p, venue: { ...p.venue, city: e.target.value } }))} placeholder="San Francisco" /></div>
            <div className="form-group"><label className="form-label">Country</label><input className="form-control" value={form.venue.country} onChange={e => setForm(p => ({ ...p, venue: { ...p.venue, country: e.target.value } }))} placeholder="USA" /></div>
            <div className="form-group"><label className="form-label">Submission Deadline</label><input type="date" className="form-control" value={form.dates.submissionDeadline} onChange={e => setForm(p => ({ ...p, dates: { ...p.dates, submissionDeadline: e.target.value } }))} /></div>
            <div className="form-group"><label className="form-label">Conference Start</label><input type="date" className="form-control" value={form.dates.conferenceStart} onChange={e => setForm(p => ({ ...p, dates: { ...p.dates, conferenceStart: e.target.value } }))} /></div>
          </div>
          <div className="form-group"><label className="form-label">Description</label><textarea className="form-control" rows={3} value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Conference description..." /></div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="btn btn-primary" onClick={handleCreate}>Create Conference</button>
            <button className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
          </div>
        </div>
      )}

      {conferences.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '4rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏛️</div>
          <p style={{ color: 'var(--text-muted)' }}>No conferences available.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' }}>
          {conferences.map(c => (
            <div key={c._id} className="card" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column' }} onClick={() => navigate(`/conferences/${c._id}`)}>
              <div className="flex-between" style={{ marginBottom: '1rem' }}>
                <div style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary-light)' }}>{c.acronym}</div>
                <span className={`badge ${statusColors[c.status] || 'badge-neutral'}`}>{c.status}</span>
              </div>
              <h3 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.5rem', lineHeight: 1.4 }}>{c.name}</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', flex: 1, marginBottom: '1rem' }}>{c.description?.substring(0, 100)}...</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {c.dates?.submissionDeadline && <div>📅 Deadline: <strong style={{ color: 'var(--text-secondary)' }}>{new Date(c.dates.submissionDeadline).toLocaleDateString()}</strong></div>}
                {c.venue?.city && <div>📍 {c.venue.city}, {c.venue.country}</div>}
                {c.chairs?.[0] && <div>👤 Chair: {c.chairs[0]?.name}</div>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
