import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { paperService, conferenceService } from '../services/api';
import toast from 'react-hot-toast';

const EXPERTISE_TAGS = ['Machine Learning', 'Deep Learning', 'NLP', 'Computer Vision', 'Reinforcement Learning', 'Data Science', 'Robotics', 'Cybersecurity', 'Distributed Systems', 'Bioinformatics', 'Quantum Computing'];

export default function SubmitPaper() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [conferences, setConferences] = useState([]);
  const [file, setFile] = useState(null);
  const [keywords, setKeywords] = useState([]);
  const [kwInput, setKwInput] = useState('');
  const [authors, setAuthors] = useState([{ name: '', email: '', institution: '', isCorresponding: true, order: 1 }]);
  const [form, setForm] = useState({ title: '', abstract: '', conferenceId: '', track: '', isBlindReview: true });

  useEffect(() => {
    conferenceService.getAll().then(({ data }) => setConferences(data.conferences.filter(c => c.status === 'open')));
  }, []);

  const onDrop = useCallback(accepted => {
    if (accepted[0]) setFile(accepted[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'application/pdf': ['.pdf'] }, maxFiles: 1, maxSize: 20 * 1024 * 1024,
  });

  const addKeyword = () => {
    const k = kwInput.trim();
    if (k && !keywords.includes(k)) { setKeywords(p => [...p, k]); setKwInput(''); }
  };

  const removeKeyword = (k) => setKeywords(p => p.filter(x => x !== k));

  const addAuthor = () => setAuthors(p => [...p, { name: '', email: '', institution: '', isCorresponding: false, order: p.length + 1 }]);
  const removeAuthor = (i) => setAuthors(p => p.filter((_, idx) => idx !== i));
  const updateAuthor = (i, field, val) => setAuthors(p => p.map((a, idx) => idx === i ? { ...a, [field]: val } : a));

  const validate = () => {
    if (step === 1) {
      if (!form.title.trim()) return 'Title is required';
      if (!form.abstract.trim() || form.abstract.length < 100) return 'Abstract must be at least 100 characters';
      if (!form.conferenceId) return 'Select a conference';
    }
    if (step === 2) {
      if (authors.some(a => !a.name || !a.email)) return 'All authors need name and email';
      if (!authors.some(a => a.isCorresponding)) return 'Mark one author as corresponding';
    }
    if (step === 3) {
      if (!file) return 'Upload your paper PDF';
      if (keywords.length < 3) return 'Add at least 3 keywords';
    }
    return null;
  };

  const nextStep = () => {
    const err = validate();
    if (err) return toast.error(err);
    setStep(p => p + 1);
  };

  const handleSubmit = async () => {
    const err = validate();
    if (err) return toast.error(err);
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('paper', file);
      fd.append('title', form.title);
      fd.append('abstract', form.abstract);
      fd.append('conferenceId', form.conferenceId);
      fd.append('track', form.track);
      fd.append('isBlindReview', form.isBlindReview);
      fd.append('keywords', JSON.stringify(keywords));
      fd.append('authors', JSON.stringify(authors));
      const { data } = await paperService.submit(fd);
      toast.success('Paper submitted successfully!');
      navigate(`/papers/${data.paper._id}`);
    } catch (err) {
      toast.error(err.message || 'Submission failed');
    } finally { setLoading(false); }
  };

  const selConf = conferences.find(c => c._id === form.conferenceId);

  const steps = ['Paper Details', 'Authors', 'Files & Keywords'];

  return (
    <div className="animate-fade" style={{ maxWidth: 760, margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <button className="btn btn-secondary btn-sm" onClick={() => navigate('/papers')} style={{ marginBottom: '1rem' }}>← Back</button>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.75rem', fontWeight: 800 }}>Submit Paper</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>Submit your research paper for peer review</p>
      </div>

      {/* Step indicator */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem', gap: '0.5rem' }}>
        {steps.map((s, i) => (
          <React.Fragment key={i}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: i < steps.length - 1 ? 'none' : 1 }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700, background: step > i + 1 ? 'var(--success)' : step === i + 1 ? 'linear-gradient(135deg, #4f46e5, #6366f1)' : 'rgba(255,255,255,0.06)', color: step >= i + 1 ? 'white' : 'var(--text-muted)', flexShrink: 0, transition: 'all 0.3s' }}>
                {step > i + 1 ? '✓' : i + 1}
              </div>
              <span style={{ fontSize: '0.8rem', fontWeight: step === i + 1 ? 600 : 400, color: step === i + 1 ? 'var(--text-primary)' : 'var(--text-muted)', whiteSpace: 'nowrap' }}>{s}</span>
            </div>
            {i < steps.length - 1 && <div style={{ flex: 1, height: 2, background: step > i + 1 ? 'var(--success)' : 'var(--border)', borderRadius: 1, transition: 'all 0.3s' }} />}
          </React.Fragment>
        ))}
      </div>

      <div className="card">
        {/* Step 1: Paper Details */}
        {step === 1 && (
          <div>
            <div className="form-group">
              <label className="form-label">Paper Title *</label>
              <input className="form-control" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Enter full paper title..." style={{ fontSize: '1rem' }} />
            </div>

            <div className="form-group">
              <label className="form-label">Abstract * <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>({form.abstract.length} / 2000 chars)</span></label>
              <textarea className="form-control" rows={7} value={form.abstract} onChange={e => setForm(p => ({ ...p, abstract: e.target.value }))} placeholder="Write your abstract here (minimum 100 characters)..." maxLength={2000} style={{ lineHeight: 1.7 }} />
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Conference *</label>
                <select className="form-control" value={form.conferenceId} onChange={e => setForm(p => ({ ...p, conferenceId: e.target.value, track: '' }))}>
                  <option value="">Select conference...</option>
                  {conferences.map(c => <option key={c._id} value={c._id}>{c.acronym} — {c.name}</option>)}
                </select>
                {conferences.length === 0 && <p style={{ fontSize: '0.78rem', color: 'var(--warning)', marginTop: '0.4rem' }}>No open conferences available.</p>}
              </div>

              {selConf?.tracks?.length > 0 && (
                <div className="form-group">
                  <label className="form-label">Track</label>
                  <select className="form-control" value={form.track} onChange={e => setForm(p => ({ ...p, track: e.target.value }))}>
                    <option value="">Select track...</option>
                    {selConf.tracks.map(t => <option key={t.name} value={t.name}>{t.name}</option>)}
                  </select>
                </div>
              )}
            </div>

            {selConf && (
              <div style={{ padding: '0.75rem 1rem', background: 'rgba(6,182,212,0.06)', borderRadius: '10px', border: '1px solid rgba(6,182,212,0.2)', marginBottom: '1rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                📅 Submission deadline: <strong style={{ color: '#06b6d4' }}>{new Date(selConf.dates?.submissionDeadline).toLocaleDateString()}</strong> &nbsp;|&nbsp;
                📍 {selConf.venue?.city}, {selConf.venue?.country} &nbsp;|&nbsp;
                Max pages: {selConf.settings?.maxPaperLength}
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <input type="checkbox" id="blind" checked={form.isBlindReview} onChange={e => setForm(p => ({ ...p, isBlindReview: e.target.checked }))} />
              <label htmlFor="blind" style={{ fontSize: '0.875rem', cursor: 'pointer', color: 'var(--text-secondary)' }}>Double-blind review (author names hidden from reviewers)</label>
            </div>
          </div>
        )}

        {/* Step 2: Authors */}
        {step === 2 && (
          <div>
            <div style={{ marginBottom: '1rem' }}>
              <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1rem', marginBottom: '0.25rem' }}>Authors</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Add all contributing authors in order.</p>
            </div>

            {authors.map((author, i) => (
              <div key={i} style={{ padding: '1rem', borderRadius: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', marginBottom: '0.75rem' }}>
                <div className="flex-between" style={{ marginBottom: '0.75rem' }}>
                  <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--primary-light)' }}>Author {i + 1}</span>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <label style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', fontSize: '0.78rem', cursor: 'pointer', color: 'var(--text-muted)' }}>
                      <input type="checkbox" checked={author.isCorresponding} onChange={e => { const updated = authors.map((a, idx) => ({ ...a, isCorresponding: idx === i ? e.target.checked : false })); setAuthors(updated); }} />
                      Corresponding
                    </label>
                    {i > 0 && <button className="btn btn-danger btn-sm" onClick={() => removeAuthor(i)}>Remove</button>}
                  </div>
                </div>
                <div className="grid-3">
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <input className="form-control" placeholder="Full name *" value={author.name} onChange={e => updateAuthor(i, 'name', e.target.value)} />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <input className="form-control" type="email" placeholder="Email *" value={author.email} onChange={e => updateAuthor(i, 'email', e.target.value)} />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <input className="form-control" placeholder="Institution" value={author.institution} onChange={e => updateAuthor(i, 'institution', e.target.value)} />
                  </div>
                </div>
              </div>
            ))}
            <button className="btn btn-secondary" onClick={addAuthor} style={{ width: '100%', justifyContent: 'center', borderStyle: 'dashed' }}>+ Add Author</button>
          </div>
        )}

        {/* Step 3: Files & Keywords */}
        {step === 3 && (
          <div>
            {/* File upload */}
            <div className="form-group">
              <label className="form-label">Paper PDF * (max 20MB)</label>
              <div {...getRootProps()} style={{
                padding: '2.5rem', border: `2px dashed ${isDragActive ? 'var(--primary)' : 'var(--border)'}`, borderRadius: '12px',
                background: isDragActive ? 'rgba(79,70,229,0.06)' : 'rgba(255,255,255,0.02)', textAlign: 'center', cursor: 'pointer',
                transition: 'all 0.2s',
              }}>
                <input {...getInputProps()} />
                {file ? (
                  <div>
                    <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>📄</div>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{file.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{(file.size / 1024).toFixed(0)} KB</div>
                    <button className="btn btn-secondary btn-sm" style={{ marginTop: '0.75rem' }} onClick={e => { e.stopPropagation(); setFile(null); }}>Remove</button>
                  </div>
                ) : (
                  <div>
                    <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>{isDragActive ? '📂' : '⬆️'}</div>
                    <div style={{ fontWeight: 500, marginBottom: '0.25rem' }}>{isDragActive ? 'Drop your PDF here' : 'Drag & drop your PDF'}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>or click to browse · PDF only · max 20MB</div>
                  </div>
                )}
              </div>
            </div>

            {/* Keywords */}
            <div className="form-group">
              <label className="form-label">Keywords * (min 3)</label>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <input className="form-control" value={kwInput} onChange={e => setKwInput(e.target.value)} placeholder="Type keyword..." onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addKeyword(); } }} />
                <button className="btn btn-secondary" onClick={addKeyword} style={{ flexShrink: 0 }}>Add</button>
              </div>

              {/* Suggestions */}
              <div style={{ marginBottom: '0.75rem' }}>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>Suggestions:</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                  {EXPERTISE_TAGS.filter(t => !keywords.includes(t)).slice(0, 8).map(t => (
                    <button key={t} className="btn btn-secondary btn-sm" onClick={() => setKeywords(p => [...p, t])} style={{ fontSize: '0.72rem', padding: '0.2rem 0.6rem' }}>+ {t}</button>
                  ))}
                </div>
              </div>

              {/* Added keywords */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {keywords.map(k => (
                  <span key={k} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', padding: '0.25rem 0.6rem', borderRadius: '20px', background: 'rgba(79,70,229,0.15)', border: '1px solid rgba(79,70,229,0.3)', fontSize: '0.8rem', color: 'var(--primary-light)' }}>
                    {k}
                    <button onClick={() => removeKeyword(k)} style={{ background: 'none', border: 'none', color: 'currentColor', cursor: 'pointer', fontSize: '0.85rem', lineHeight: 1, padding: 0 }}>×</button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Navigation buttons */}
        <div className="flex-between" style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)' }}>
          <button className="btn btn-secondary" onClick={() => step > 1 ? setStep(p => p - 1) : navigate('/papers')} >
            ← {step > 1 ? 'Back' : 'Cancel'}
          </button>
          {step < 3 ? (
            <button className="btn btn-primary" onClick={nextStep}>Continue →</button>
          ) : (
            <button className="btn btn-primary" onClick={handleSubmit} disabled={loading} style={{ minWidth: 160, justifyContent: 'center' }}>
              {loading ? <><div className="spinner" style={{ width: 18, height: 18 }} /> Submitting...</> : '🚀 Submit Paper'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
