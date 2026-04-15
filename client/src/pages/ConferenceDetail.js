// ConferenceDetail.js
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { conferenceService } from '../services/api';
import toast from 'react-hot-toast';

export default function ConferenceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [conf, setConf] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    conferenceService.getById(id).then(({ data }) => setConf(data.conference)).catch(() => { toast.error('Not found'); navigate('/conferences'); }).finally(() => setLoading(false));
  }, [id, navigate]);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!conf) return null;

  return (
    <div className="animate-fade" style={{ maxWidth: 900, margin: '0 auto' }}>
      <button className="btn btn-secondary btn-sm" onClick={() => navigate('/conferences')} style={{ marginBottom: '1.5rem' }}>← Back</button>
      <div className="card" style={{ background: 'linear-gradient(135deg, rgba(79,70,229,0.08), rgba(6,182,212,0.04))', marginBottom: '1.5rem' }}>
        <div className="flex-between" style={{ marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <span style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary-light)' }}>{conf.acronym}</span>
          <span className={`badge ${conf.status === 'open' ? 'badge-success' : 'badge-neutral'}`}>{conf.status}</span>
        </div>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.35rem', fontWeight: 700, marginBottom: '0.75rem' }}>{conf.name}</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.7 }}>{conf.description}</p>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '0.95rem', marginBottom: '1rem' }}>Important Dates</h3>
          {[['Submission Deadline', conf.dates?.submissionDeadline], ['Review Deadline', conf.dates?.reviewDeadline], ['Notification', conf.dates?.notificationDate], ['Camera Ready', conf.dates?.cameraReadyDeadline], ['Conference Start', conf.dates?.conferenceStart], ['Conference End', conf.dates?.conferenceEnd]].filter(([, d]) => d).map(([label, date]) => (
            <div key={label} className="flex-between" style={{ padding: '0.5rem 0', borderBottom: '1px solid rgba(255,255,255,0.04)', fontSize: '0.85rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>{label}</span>
              <strong style={{ color: 'var(--text-primary)' }}>{new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</strong>
            </div>
          ))}
        </div>
        <div>
          <div className="card" style={{ marginBottom: '1rem' }}>
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '0.95rem', marginBottom: '1rem' }}>Settings</h3>
            {[['Max Pages', conf.settings?.maxPaperLength], ['Reviews per Paper', conf.settings?.reviewsPerPaper], ['Anonymous Review', conf.settings?.anonymousReview ? 'Yes' : 'No'], ['AI Review Assist', conf.settings?.aiReviewAssist ? 'Yes' : 'No']].map(([label, val]) => (
              <div key={label} className="flex-between" style={{ padding: '0.4rem 0', fontSize: '0.85rem', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <span style={{ color: 'var(--text-muted)' }}>{label}</span>
                <strong>{val}</strong>
              </div>
            ))}
          </div>
          <div className="card">
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '0.95rem', marginBottom: '1rem' }}>Venue</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>📍 {conf.venue?.city}, {conf.venue?.country}</p>
            {conf.website && <a href={conf.website} target="_blank" rel="noreferrer" className="btn btn-secondary w-full" style={{ marginTop: '1rem', justifyContent: 'center', fontSize: '0.825rem' }}>🌐 Visit Website</a>}
          </div>
        </div>
      </div>

      {conf.tracks?.length > 0 && (
        <div className="card" style={{ marginTop: '1.5rem' }}>
          <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '0.95rem', marginBottom: '1rem' }}>Tracks</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem' }}>
            {conf.tracks.map(t => (
              <div key={t.name} style={{ padding: '0.75rem', borderRadius: '10px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}>
                <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.25rem' }}>{t.name}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{t.description}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {conf.topics?.length > 0 && (
        <div className="card" style={{ marginTop: '1.5rem' }}>
          <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '0.95rem', marginBottom: '1rem' }}>Topics of Interest</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {conf.topics.map(t => <span key={t} style={{ padding: '0.3rem 0.75rem', borderRadius: '20px', background: 'rgba(79,70,229,0.1)', border: '1px solid rgba(79,70,229,0.2)', fontSize: '0.8rem', color: 'var(--primary-light)' }}>{t}</span>)}
          </div>
        </div>
      )}

      <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.75rem' }}>
        <button className="btn btn-primary" onClick={() => navigate('/papers/submit')}>📤 Submit Paper</button>
        <button className="btn btn-secondary" onClick={() => navigate('/papers')}>View Papers</button>
      </div>
    </div>
  );
}
