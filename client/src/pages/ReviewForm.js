import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { paperService, reviewService } from '../services/api';
import toast from 'react-hot-toast';

const ScoreSlider = ({ label, desc, value, onChange }) => (
  <div style={{ marginBottom: '1.25rem' }}>
    <div className="flex-between" style={{ marginBottom: '0.4rem' }}>
      <div>
        <span style={{ fontWeight: 500, fontSize: '0.875rem' }}>{label}</span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>{desc}</span>
      </div>
      <div style={{ fontWeight: 700, fontSize: '1.1rem', color: value >= 7 ? 'var(--success)' : value >= 5 ? 'var(--warning)' : 'var(--danger)', minWidth: 32, textAlign: 'right' }}>{value || '—'}</div>
    </div>
    <input type="range" min={1} max={10} value={value || 5} onChange={e => onChange(parseInt(e.target.value))} style={{ width: '100%', accentColor: 'var(--primary)' }} />
    <div className="flex-between" style={{ marginTop: '0.25rem' }}>
      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>1 - Poor</span>
      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>10 - Excellent</span>
    </div>
  </div>
);

export default function ReviewForm() {
  const { paperId } = useParams();
  const navigate = useNavigate();
  const [paper, setPaper] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [form, setForm] = useState({
    scores: { originality: 7, technicalQuality: 7, presentation: 7, relevance: 7, significance: 7, overall: 7 },
    confidence: 'medium',
    recommendation: '',
    summaryReview: '',
    detailedComments: '',
    confidentialComments: '',
    strengthsAndWeaknesses: { strengths: [''], weaknesses: [''], questions: [''] },
  });

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await paperService.getById(paperId);
        setPaper(data.paper);
      } catch { toast.error('Paper not found'); navigate('/papers'); }
      finally { setLoading(false); }
    };
    load();
  }, [paperId, navigate]);

  const updateScore = (key, val) => setForm(p => ({ ...p, scores: { ...p.scores, [key]: val } }));

  const updateList = (field, i, val) => setForm(p => ({
    ...p,
    strengthsAndWeaknesses: {
      ...p.strengthsAndWeaknesses,
      [field]: p.strengthsAndWeaknesses[field].map((x, idx) => idx === i ? val : x),
    },
  }));

  const addListItem = (field) => setForm(p => ({ ...p, strengthsAndWeaknesses: { ...p.strengthsAndWeaknesses, [field]: [...p.strengthsAndWeaknesses[field], ''] } }));
  const removeListItem = (field, i) => setForm(p => ({ ...p, strengthsAndWeaknesses: { ...p.strengthsAndWeaknesses, [field]: p.strengthsAndWeaknesses[field].filter((_, idx) => idx !== i) } }));

  const loadAISuggestions = async () => {
    setAiLoading(true);
    try {
      const { data } = await reviewService.getAISuggestions(paperId);
      setAiSuggestions(data.suggestions);
      toast.success('AI suggestions loaded');
    } catch { toast.error('Failed to load suggestions'); } finally { setAiLoading(false); }
  };

  const handleSubmit = async () => {
    if (!form.recommendation) return toast.error('Please select a recommendation');
    if (!form.summaryReview.trim()) return toast.error('Summary review is required');
    setSubmitting(true);
    try {
      await reviewService.submit(paperId, form);
      toast.success('Review submitted successfully!');
      navigate(`/papers/${paperId}`);
    } catch { toast.error('Failed to submit review'); } finally { setSubmitting(false); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  const avgScore = Object.values(form.scores).reduce((a, b) => a + b, 0) / 6;

  return (
    <div className="animate-fade" style={{ maxWidth: 900, margin: '0 auto' }}>
      <button className="btn btn-secondary btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: '1.5rem' }}>← Back</button>
      <div className="flex-between" style={{ marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.75rem', fontWeight: 800 }}>Write Review</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>{paper?.submissionNumber}</p>
        </div>
        <button className="btn btn-secondary" onClick={loadAISuggestions} disabled={aiLoading}>
          {aiLoading ? <><div className="spinner" style={{ width: 16, height: 16 }} /> Loading...</> : '🤖 Get AI Suggestions'}
        </button>
      </div>

      {/* Paper summary */}
      <div className="card" style={{ marginBottom: '1.5rem', background: 'linear-gradient(135deg, rgba(79,70,229,0.06), transparent)' }}>
        <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.1rem', marginBottom: '0.5rem' }}>{paper?.title}</h2>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>{paper?.abstract?.substring(0, 300)}...</p>
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
          {paper?.keywords?.map(k => <span key={k} style={{ padding: '0.2rem 0.6rem', borderRadius: '12px', background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.15)', fontSize: '0.72rem', color: '#06b6d4' }}>{k}</span>)}
        </div>
      </div>

      {/* AI Suggestions */}
      {aiSuggestions && (
        <div className="card" style={{ marginBottom: '1.5rem', border: '1px solid rgba(79,70,229,0.25)', background: 'rgba(79,70,229,0.04)' }}>
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem' }}>
            <span style={{ fontSize: '1.25rem' }}>🤖</span>
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1rem' }}>AI Review Assistant</h3>
          </div>
          <div className="grid-2">
            <div>
              <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.4rem' }}>Suggested Questions</p>
              {aiSuggestions.suggestedQuestions?.map((q, i) => (
                <div key={i} style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', padding: '0.4rem 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>• {q}</div>
              ))}
            </div>
            <div>
              <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.4rem' }}>Potential Weaknesses to Check</p>
              {aiSuggestions.potentialWeaknesses?.map((w, i) => (
                <div key={i} style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', padding: '0.4rem 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>• {w}</div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '1.5rem' }}>
        <div>
          {/* Scores */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1rem', marginBottom: '1.25rem' }}>Evaluation Scores</h3>
            <ScoreSlider label="Originality" desc="Novelty of contribution" value={form.scores.originality} onChange={v => updateScore('originality', v)} />
            <ScoreSlider label="Technical Quality" desc="Correctness of methods" value={form.scores.technicalQuality} onChange={v => updateScore('technicalQuality', v)} />
            <ScoreSlider label="Presentation" desc="Clarity of writing" value={form.scores.presentation} onChange={v => updateScore('presentation', v)} />
            <ScoreSlider label="Relevance" desc="Fit to conference scope" value={form.scores.relevance} onChange={v => updateScore('relevance', v)} />
            <ScoreSlider label="Significance" desc="Impact on the field" value={form.scores.significance} onChange={v => updateScore('significance', v)} />
            <ScoreSlider label="Overall" desc="Overall quality" value={form.scores.overall} onChange={v => updateScore('overall', v)} />
          </div>

          {/* Text reviews */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1rem', marginBottom: '1.25rem' }}>Review Comments</h3>
            <div className="form-group">
              <label className="form-label">Summary Review *</label>
              <textarea className="form-control" rows={5} value={form.summaryReview} onChange={e => setForm(p => ({ ...p, summaryReview: e.target.value }))} placeholder="Provide a comprehensive summary of your review..." />
            </div>
            <div className="form-group">
              <label className="form-label">Detailed Comments</label>
              <textarea className="form-control" rows={5} value={form.detailedComments} onChange={e => setForm(p => ({ ...p, detailedComments: e.target.value }))} placeholder="Section-by-section detailed feedback..." />
            </div>
            <div className="form-group">
              <label className="form-label">Confidential Comments (for chairs only)</label>
              <textarea className="form-control" rows={3} value={form.confidentialComments} onChange={e => setForm(p => ({ ...p, confidentialComments: e.target.value }))} placeholder="Comments only visible to program chairs..." />
            </div>
          </div>

          {/* Strengths & Weaknesses */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1rem', marginBottom: '1.25rem' }}>Strengths & Weaknesses</h3>
            {[['strengths', '✅ Strengths', '#10b981'], ['weaknesses', '⚠️ Weaknesses', '#f59e0b'], ['questions', '❓ Questions for Authors', '#06b6d4']].map(([field, label, color]) => (
              <div key={field} style={{ marginBottom: '1.25rem' }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 600, color, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>{label}</div>
                {form.strengthsAndWeaknesses[field].map((item, i) => (
                  <div key={i} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.4rem' }}>
                    <input className="form-control" value={item} onChange={e => updateList(field, i, e.target.value)} placeholder={`Add ${field.slice(0, -1)}...`} style={{ flex: 1 }} />
                    {i > 0 && <button className="btn btn-secondary btn-sm" onClick={() => removeListItem(field, i)} style={{ flexShrink: 0 }}>✕</button>}
                  </div>
                ))}
                <button className="btn btn-secondary btn-sm" onClick={() => addListItem(field)}>+ Add</button>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar: Final Decision */}
        <div style={{ position: 'sticky', top: 80, height: 'fit-content' }}>
          <div className="card" style={{ marginBottom: '1rem' }}>
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '0.9rem', marginBottom: '1rem' }}>Average Score</h3>
            <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
              <div className={`score-ring ${avgScore >= 7.5 ? 'high' : avgScore >= 5 ? 'mid' : 'low'}`} style={{ margin: '0 auto', width: 68, height: 68, fontSize: '1.1rem' }}>{avgScore.toFixed(1)}</div>
            </div>
          </div>

          <div className="card" style={{ marginBottom: '1rem' }}>
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '0.9rem', marginBottom: '1rem' }}>Confidence Level</h3>
            {['expert', 'high', 'medium', 'low'].map(c => (
              <label key={c} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.5rem', borderRadius: '8px', cursor: 'pointer', background: form.confidence === c ? 'rgba(79,70,229,0.1)' : 'transparent', border: `1px solid ${form.confidence === c ? 'rgba(79,70,229,0.3)' : 'transparent'}`, marginBottom: '0.35rem', transition: 'all 0.15s' }}>
                <input type="radio" name="confidence" value={c} checked={form.confidence === c} onChange={() => setForm(p => ({ ...p, confidence: c }))} />
                <span style={{ textTransform: 'capitalize', fontSize: '0.875rem' }}>{c}</span>
              </label>
            ))}
          </div>

          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '0.9rem', marginBottom: '1rem' }}>Recommendation *</h3>
            {[
              { val: 'strong_accept', label: '🌟 Strong Accept', color: '#10b981' },
              { val: 'accept', label: '✅ Accept', color: '#10b981' },
              { val: 'weak_accept', label: '👍 Weak Accept', color: '#84cc16' },
              { val: 'borderline', label: '🔄 Borderline', color: '#f59e0b' },
              { val: 'weak_reject', label: '👎 Weak Reject', color: '#f97316' },
              { val: 'reject', label: '❌ Reject', color: '#ef4444' },
              { val: 'strong_reject', label: '🚫 Strong Reject', color: '#ef4444' },
            ].map(r => (
              <button key={r.val} onClick={() => setForm(p => ({ ...p, recommendation: r.val }))} style={{ width: '100%', textAlign: 'left', padding: '0.5rem 0.75rem', borderRadius: '8px', border: `1px solid ${form.recommendation === r.val ? r.color + '50' : 'var(--border)'}`, background: form.recommendation === r.val ? r.color + '18' : 'transparent', color: form.recommendation === r.val ? r.color : 'var(--text-secondary)', cursor: 'pointer', marginBottom: '0.35rem', fontSize: '0.825rem', fontWeight: form.recommendation === r.val ? 600 : 400, transition: 'all 0.15s' }}>
                {r.label}
              </button>
            ))}
          </div>

          <button className="btn btn-primary w-full" onClick={handleSubmit} disabled={submitting} style={{ justifyContent: 'center', padding: '0.85rem' }}>
            {submitting ? <><div className="spinner" style={{ width: 18, height: 18 }} /> Submitting...</> : '📤 Submit Review'}
          </button>
        </div>
      </div>
    </div>
  );
}
