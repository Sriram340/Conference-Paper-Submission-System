import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { paperService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = ['', 'submitted', 'under_review', 'revision_required', 'accepted', 'rejected', 'withdrawn'];

export default function Papers() {
  const { isChair, user } = useAuth();
  const navigate = useNavigate();
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await paperService.getAll({ page, limit: 10, status, search: search || undefined });
      setPapers(data.papers);
      setTotalPages(data.pages);
      setTotal(data.total);
    } catch { toast.error('Failed to load papers'); } finally { setLoading(false); }
  }, [page, status, search]);

  useEffect(() => { load(); }, [load]);

  const statusConfig = {
    submitted: { label: 'Submitted', class: 'badge-info' },
    under_review: { label: 'Under Review', class: 'badge-warning' },
    revision_required: { label: 'Revision', class: 'badge-warning' },
    accepted: { label: 'Accepted', class: 'badge-success' },
    rejected: { label: 'Rejected', class: 'badge-danger' },
    draft: { label: 'Draft', class: 'badge-neutral' },
    withdrawn: { label: 'Withdrawn', class: 'badge-neutral' },
  };

  const decisionConfig = {
    accept: { label: 'Accept', color: '#10b981' },
    reject: { label: 'Reject', color: '#ef4444' },
    major_revision: { label: 'Major Rev.', color: '#f59e0b' },
    minor_revision: { label: 'Minor Rev.', color: '#f59e0b' },
    pending: { label: 'Pending', color: '#475569' },
  };

  return (
    <div className="animate-fade">
      {/* Header */}
      <div className="flex-between" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.75rem', fontWeight: 800 }}>Papers</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>{total} paper{total !== 1 ? 's' : ''} found</p>
        </div>
        {(user?.role === 'author' || user?.role === 'admin') && (
          <button className="btn btn-primary" onClick={() => navigate('/papers/submit')}>+ Submit Paper</button>
        )}
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1rem 1.25rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <input
            className="form-control"
            style={{ flex: '1 1 200px', maxWidth: 300 }}
            placeholder="🔍 Search papers..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
          <select className="form-control" style={{ flex: '0 0 auto', width: 160 }} value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s ? statusConfig[s]?.label || s : 'All Status'}</option>)}
          </select>
          <button className="btn btn-secondary" onClick={load}>Refresh</button>
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4rem', gap: '1rem' }}>
            <div className="spinner" /> <span style={{ color: 'var(--text-muted)' }}>Loading papers...</span>
          </div>
        ) : papers.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
            <p>No papers found. {user?.role === 'author' && 'Submit your first paper!'}</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Paper</th>
                  <th>ID</th>
                  {isChair && <th>Author</th>}
                  <th>Conference</th>
                  <th>Status</th>
                  {isChair && <th>Decision</th>}
                  <th>AI Score</th>
                  <th>Reviewers</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {papers.map(p => {
                  const sc = p.aiAnalysis?.overallScore;
                  return (
                    <tr key={p._id} style={{ cursor: 'pointer' }}>
                      <td style={{ maxWidth: 260 }} onClick={() => navigate(`/papers/${p._id}`)}>
                        <div className="truncate" style={{ fontWeight: 500, color: 'var(--text-primary)', fontSize: '0.875rem' }}>{p.title}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>{p.keywords?.slice(0, 2).join(', ')}</div>
                      </td>
                      <td onClick={() => navigate(`/papers/${p._id}`)}><code style={{ fontSize: '0.72rem', color: 'var(--primary-light)' }}>{p.submissionNumber}</code></td>
                      {isChair && <td onClick={() => navigate(`/papers/${p._id}`)}><span style={{ fontSize: '0.825rem' }}>{p.submittedBy?.name}</span></td>}
                      <td onClick={() => navigate(`/papers/${p._id}`)}>{p.conference?.acronym || '—'}</td>
                      <td onClick={() => navigate(`/papers/${p._id}`)}>
                        <span className={`badge ${statusConfig[p.status]?.class || 'badge-neutral'}`}>{statusConfig[p.status]?.label || p.status}</span>
                      </td>
                      {isChair && (
                        <td onClick={() => navigate(`/papers/${p._id}`)}>
                          <span style={{ fontSize: '0.78rem', fontWeight: 600, color: decisionConfig[p.decision]?.color || 'var(--text-muted)' }}>{decisionConfig[p.decision]?.label || 'Pending'}</span>
                        </td>
                      )}
                      <td onClick={() => navigate(`/papers/${p._id}`)}>
                        {sc ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <div className={`score-ring ${sc >= 7.5 ? 'high' : sc >= 5 ? 'mid' : 'low'}`} style={{ width: 36, height: 36, fontSize: '0.7rem' }}>{sc}</div>
                          </div>
                        ) : <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>—</span>}
                      </td>
                      <td onClick={() => navigate(`/papers/${p._id}`)}>
                        <span style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>{p.assignedReviewers?.length || 0}/3</span>
                      </td>
                      <td onClick={() => navigate(`/papers/${p._id}`)} style={{ fontSize: '0.8rem' }}>{new Date(p.createdAt).toLocaleDateString()}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/papers/${p._id}`)}>View</button>
                          {isChair && (user?.role === 'reviewer' || isChair) && (
                            <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/reviews/${p._id}`)}>Review</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', gap: '0.5rem', borderTop: '1px solid var(--border)' }}>
            <button className="btn btn-secondary btn-sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>← Prev</button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).slice(Math.max(0, page - 2), page + 3).map(p => (
              <button key={p} className={`btn btn-sm ${p === page ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setPage(p)} style={{ minWidth: 36, justifyContent: 'center' }}>{p}</button>
            ))}
            <button className="btn btn-secondary btn-sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>Next →</button>
          </div>
        )}
      </div>
    </div>
  );
}
