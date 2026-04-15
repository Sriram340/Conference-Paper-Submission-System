// Reviews.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { reviewService } from '../services/api';
import toast from 'react-hot-toast';

export default function Reviews() {
  const navigate = useNavigate();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reviewService.getAll().then(({ data }) => setReviews(data.reviews)).catch(() => toast.error('Failed to load')).finally(() => setLoading(false));
  }, []);

  const recColor = { strong_accept: '#10b981', accept: '#10b981', weak_accept: '#84cc16', borderline: '#f59e0b', weak_reject: '#f97316', reject: '#ef4444', strong_reject: '#ef4444' };
  const statusClass = { assigned: 'badge-info', in_progress: 'badge-warning', submitted: 'badge-success' };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="animate-fade">
      <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.75rem', fontWeight: 800, marginBottom: '2rem' }}>My Reviews</h1>
      {reviews.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '4rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📋</div>
          <p style={{ color: 'var(--text-muted)' }}>No reviews assigned yet.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {reviews.map(r => (
            <div key={r._id} className="card" style={{ cursor: 'pointer' }} onClick={() => navigate(`/reviews/${r.paper?._id}`)}>
              <div className="flex-between" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '0.25rem' }}>{r.paper?.title}</div>
                  <code style={{ fontSize: '0.72rem', color: 'var(--primary-light)' }}>{r.paper?.submissionNumber}</code>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <span className={`badge ${statusClass[r.status] || 'badge-neutral'}`}>{r.status?.replace('_', ' ')}</span>
                  {r.recommendation && <span style={{ fontSize: '0.78rem', fontWeight: 600, color: recColor[r.recommendation] || 'var(--text-muted)' }}>{r.recommendation?.replace('_', ' ')}</span>}
                  {r.dueDate && <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Due: {new Date(r.dueDate).toLocaleDateString()}</span>}
                  <button className="btn btn-primary btn-sm" onClick={e => { e.stopPropagation(); navigate(`/reviews/${r.paper?._id}`); }}>
                    {r.status === 'submitted' ? 'View Review' : 'Write Review'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
