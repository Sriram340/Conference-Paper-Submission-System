import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { paperService, userService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function PaperDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isChair } = useAuth();
  const [paper, setPaper] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewers, setReviewers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReviewers, setSelectedReviewers] = useState([]);
  const [showAssign, setShowAssign] = useState(false);
  const [dueDate, setDueDate] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await paperService.getById(id);
        setPaper(data.paper);
        setReviews(data.reviews || []);
        setSelectedReviewers(data.paper.assignedReviewers?.map(r => r._id) || []);
        if (isChair) {
          const { data: rd } = await userService.getReviewers();
          setReviewers(rd.reviewers);
        }
      } catch { toast.error('Paper not found'); navigate('/papers'); }
      finally { setLoading(false); }
    };
    load();
  }, [id, isChair, navigate]);

  const handleAssignReviewers = async () => {
    if (!selectedReviewers.length) return toast.error('Select at least one reviewer');
    if (!dueDate) return toast.error('Set a review due date');
    try {
      await paperService.assignReviewers(id, { reviewerIds: selectedReviewers, dueDate });
      toast.success('Reviewers assigned!');
      setShowAssign(false);
      const { data } = await paperService.getById(id);
      setPaper(data.paper);
    } catch { toast.error('Failed to assign reviewers'); }
  };

  const handleDecision = async (decision) => {
    const statusMap = { accept: 'under_review', reject: 'under_review', major_revision: 'revision_required', minor_revision: 'revision_required' };
    try {
      await paperService.updateStatus(id, { status: statusMap[decision] || 'under_review', decision });
      toast.success('Decision updated');
      const { data } = await paperService.getById(id);
      setPaper(data.paper);
    } catch { toast.error('Failed to update decision'); }
  };

  const refreshAI = async () => {
    setAiLoading(true);
    try {
      const { data } = await paperService.getAIAnalysis(id);
      setPaper(p => ({ ...p, aiAnalysis: data.analysis }));
      toast.success('AI analysis refreshed');
    } catch { toast.error('AI analysis failed'); } finally { setAiLoading(false); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!paper) return null;

  const ai = paper.aiAnalysis;
  const scoreColor = (s) => s >= 8 ? '#10b981' : s >= 6 ? '#f59e0b' : '#ef4444';

  return (
    <div className="animate-fade" style={{ maxWidth: 960, margin: '0 auto' }}>
      {/* Back */}
      <button className="btn btn-secondary btn-sm" onClick={() => navigate('/papers')} style={{ marginBottom: '1.5rem' }}>← Back to Papers</button>

      {/* Header Card */}
      <div className="card" style={{ marginBottom: '1.5rem', background: 'linear-gradient(135deg, rgba(79,70,229,0.08), rgba(6,182,212,0.04))' }}>
        <div className="flex-between" style={{ marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <code style={{ fontSize: '0.75rem', color: 'var(--primary-light)', background: 'rgba(79,70,229,0.1)', padding: '0.25rem 0.6rem', borderRadius: '6px' }}>{paper.submissionNumber}</code>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <span className={`badge ${paper.status === 'accepted' ? 'badge-success' : paper.status === 'rejected' ? 'badge-danger' : paper.status === 'under_review' ? 'badge-warning' : 'badge-info'}`}>{paper.status?.replace('_', ' ')}</span>
              {paper.track && <span className="badge badge-neutral">{paper.track}</span>}
              {paper.isBlindReview && <span className="badge badge-primary">Double Blind</span>}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {paper.submittedBy?._id === user?._id && paper.status === 'submitted' && (
              <button className="btn btn-danger btn-sm" onClick={async () => { await paperService.withdraw(id); navigate('/papers'); }}>Withdraw</button>
            )}
            {(isChair || paper.assignedReviewers?.some(r => r._id === user?._id)) && (
              <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/reviews/${id}`)}>Write Review</button>
            )}
            {isChair && (
              <button className="btn btn-primary btn-sm" onClick={() => setShowAssign(p => !p)}>👥 Assign Reviewers</button>
            )}
          </div>
        </div>

        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.4rem', fontWeight: 700, lineHeight: 1.3, marginBottom: '1rem' }}>{paper.title}</h1>

        {/* Authors */}
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          {paper.authors?.map((a, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.3rem 0.75rem', background: 'rgba(255,255,255,0.04)', borderRadius: '20px', border: '1px solid var(--border)', fontSize: '0.8rem' }}>
              <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'rgba(79,70,229,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 700, color: 'var(--primary-light)' }}>{a.name?.charAt(0)}</div>
              <span>{a.name}</span>
              {a.isCorresponding && <span style={{ color: 'var(--primary-light)', fontSize: '0.7rem' }}>✉</span>}
              <span style={{ color: 'var(--text-muted)' }}>{a.institution}</span>
            </div>
          ))}
        </div>

        {/* Keywords */}
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {paper.keywords?.map(k => <span key={k} style={{ padding: '0.2rem 0.6rem', borderRadius: '12px', background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.2)', fontSize: '0.75rem', color: '#06b6d4' }}>{k}</span>)}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1.5rem' }}>
        {/* Main content */}
        <div>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1rem', marginBottom: '1rem' }}>Abstract</h3>
            <p style={{ lineHeight: 1.8, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{paper.abstract}</p>
          </div>

          {/* Decision panel (chair only) */}
          {isChair && (
            <div className="card" style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1rem', marginBottom: '1rem' }}>Editorial Decision</h3>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {[
                  { val: 'accept', label: '✅ Accept', cls: 'btn-success' },
                  { val: 'minor_revision', label: '📝 Minor Revision', cls: 'btn-secondary' },
                  { val: 'major_revision', label: '🔄 Major Revision', cls: 'btn-secondary' },
                  { val: 'reject', label: '❌ Reject', cls: 'btn-danger' },
                ].map(d => (
                  <button key={d.val} className={`btn ${d.cls} btn-sm`} style={{ opacity: paper.decision === d.val ? 1 : 0.7, fontWeight: paper.decision === d.val ? 700 : 400 }} onClick={() => handleDecision(d.val)}>{d.label}</button>
                ))}
              </div>
              {paper.decision && paper.decision !== 'pending' && (
                <div style={{ marginTop: '1rem', padding: '0.75rem 1rem', background: 'rgba(79,70,229,0.06)', borderRadius: '10px', border: '1px solid rgba(79,70,229,0.15)', fontSize: '0.875rem' }}>
                  Current decision: <strong style={{ color: 'var(--primary-light)', textTransform: 'capitalize' }}>{paper.decision.replace('_', ' ')}</strong>
                </div>
              )}
            </div>
          )}

          {/* Reviewer assign panel */}
          {isChair && showAssign && (
            <div className="card" style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1rem', marginBottom: '1rem' }}>Assign Reviewers</h3>
              <div style={{ marginBottom: '1rem' }}>
                <label className="form-label">Review Due Date</label>
                <input type="date" className="form-control" value={dueDate} onChange={e => setDueDate(e.target.value)} />
              </div>
              <div style={{ maxHeight: 240, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {reviewers.map(r => (
                  <label key={r._id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.6rem 0.75rem', borderRadius: '8px', background: selectedReviewers.includes(r._id) ? 'rgba(79,70,229,0.08)' : 'rgba(255,255,255,0.02)', border: `1px solid ${selectedReviewers.includes(r._id) ? 'rgba(79,70,229,0.25)' : 'var(--border)'}`, cursor: 'pointer' }}>
                    <input type="checkbox" checked={selectedReviewers.includes(r._id)} onChange={e => setSelectedReviewers(prev => e.target.checked ? [...prev, r._id] : prev.filter(x => x !== r._id))} />
                    <div>
                      <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{r.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{r.institution} · {r.expertise?.join(', ')}</div>
                    </div>
                  </label>
                ))}
              </div>
              <button className="btn btn-primary" onClick={handleAssignReviewers} style={{ marginTop: '1rem' }}>Assign Selected ({selectedReviewers.length})</button>
            </div>
          )}

          {/* Reviews */}
          <div className="card">
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1rem', marginBottom: '1.25rem' }}>Reviews ({reviews.length})</h3>
            {reviews.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No reviews submitted yet.</p>
            ) : reviews.map((r, i) => (
              <div key={r._id} style={{ padding: '1.25rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--border)', marginBottom: '1rem' }}>
                <div className="flex-between" style={{ marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(79,70,229,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.75rem', color: 'var(--primary-light)' }}>R{i + 1}</div>
                    <div>
                      <div style={{ fontSize: '0.825rem', fontWeight: 600 }}>{paper.isBlindReview && user?.role !== 'chair' ? 'Anonymous Reviewer' : r.reviewer?.name}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Confidence: {r.confidence}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <span className={`badge ${r.recommendation?.includes('accept') ? 'badge-success' : r.recommendation?.includes('reject') ? 'badge-danger' : 'badge-warning'}`}>{r.recommendation?.replace('_', ' ')}</span>
                  </div>
                </div>

                {/* Scores */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginBottom: '1rem' }}>
                  {[['Originality', r.scores?.originality], ['Technical', r.scores?.technicalQuality], ['Presentation', r.scores?.presentation], ['Relevance', r.scores?.relevance], ['Significance', r.scores?.significance], ['Overall', r.scores?.overall]].map(([label, val]) => val && (
                    <div key={label} style={{ textAlign: 'center', padding: '0.5rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
                      <div style={{ fontSize: '1rem', fontWeight: 700, color: scoreColor(val) }}>{val}/10</div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{label}</div>
                    </div>
                  ))}
                </div>

                {r.summaryReview && (
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.4rem' }}>Summary</div>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>{r.summaryReview}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar */}
        <div>
          {/* File info */}
          <div className="card" style={{ marginBottom: '1rem' }}>
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '0.9rem', marginBottom: '1rem' }}>Paper File</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
              <div className="flex-between"><span>File</span><span style={{ color: 'var(--text-primary)' }}>📄 {paper.fileName || 'paper.pdf'}</span></div>
              <div className="flex-between"><span>Size</span><span>{paper.fileSize ? `${(paper.fileSize / 1024).toFixed(0)} KB` : '—'}</span></div>
              <div className="flex-between"><span>Version</span><span>v{paper.version}</span></div>
              <div className="flex-between"><span>Views</span><span>{paper.viewCount}</span></div>
              <div className="flex-between"><span>Downloads</span><span>{paper.downloadCount}</span></div>
            </div>
            <a href={paper.fileUrl} target="_blank" rel="noreferrer" className="btn btn-secondary w-full" style={{ justifyContent: 'center', marginTop: '1rem', fontSize: '0.825rem' }}>
              ⬇ Download PDF
            </a>
          </div>

          {/* AI Analysis */}
          <div className="card">
            <div className="flex-between" style={{ marginBottom: '1rem' }}>
              <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '0.9rem' }}>🤖 AI Analysis</h3>
              <button className="btn btn-secondary btn-sm" onClick={refreshAI} disabled={aiLoading} style={{ fontSize: '0.72rem' }}>
                {aiLoading ? <div className="spinner" style={{ width: 14, height: 14 }} /> : '↻ Refresh'}
              </button>
            </div>

            {ai ? (
              <>
                {/* Overall score */}
                <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
                  <div className={`score-ring ${ai.overallScore >= 7.5 ? 'high' : ai.overallScore >= 5 ? 'mid' : 'low'}`} style={{ width: 72, height: 72, fontSize: '1.25rem', margin: '0 auto' }}>
                    {ai.overallScore}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>Overall Score</div>
                </div>

                {/* Score bars */}
                {[['Novelty', ai.noveltyScore], ['Clarity', ai.clarityScore], ['Methodology', ai.methodologyScore]].map(([label, val]) => (
                  <div key={label} style={{ marginBottom: '0.75rem' }}>
                    <div className="flex-between" style={{ marginBottom: '0.3rem' }}>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{label}</span>
                      <span style={{ fontSize: '0.78rem', fontWeight: 600, color: scoreColor(val) }}>{val}/10</span>
                    </div>
                    <div className="progress"><div className="progress-bar" style={{ width: `${val * 10}%`, background: `linear-gradient(90deg, ${scoreColor(val)}, ${scoreColor(val)}88)` }} /></div>
                  </div>
                ))}

                {/* Plagiarism */}
                <div style={{ padding: '0.6rem 0.75rem', borderRadius: '8px', background: ai.plagiarismScore < 15 ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)', border: `1px solid ${ai.plagiarismScore < 15 ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}`, marginTop: '1rem', fontSize: '0.8rem' }}>
                  <span style={{ color: ai.plagiarismScore < 15 ? 'var(--success)' : 'var(--danger)' }}>
                    {ai.plagiarismScore < 15 ? '✅' : '⚠️'} Plagiarism: {ai.plagiarismScore}% similarity
                  </span>
                </div>

                {/* Summary */}
                {ai.summary && (
                  <div style={{ marginTop: '1rem', fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.6, padding: '0.75rem', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', borderLeft: '2px solid var(--primary)' }}>
                    {ai.summary}
                  </div>
                )}

                {/* Strengths */}
                {ai.strengths?.length > 0 && (
                  <div style={{ marginTop: '1rem' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--success)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.4rem' }}>✅ Strengths</div>
                    {ai.strengths.map((s, i) => <div key={i} style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', padding: '0.2rem 0', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>• {s}</div>)}
                  </div>
                )}

                {/* Weaknesses */}
                {ai.weaknesses?.length > 0 && (
                  <div style={{ marginTop: '1rem' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--warning)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.4rem' }}>⚠️ Weaknesses</div>
                    {ai.weaknesses.map((w, i) => <div key={i} style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', padding: '0.2rem 0', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>• {w}</div>)}
                  </div>
                )}
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                <div style={{ marginBottom: '0.5rem' }}>🤖</div>
                <p>AI analysis pending</p>
                <button className="btn btn-primary btn-sm" onClick={refreshAI} style={{ marginTop: '0.75rem' }}>Run Analysis</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
