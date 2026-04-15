import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

function GridCanvas() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animId, t = 0;
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize(); window.addEventListener('resize', resize);
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const s = 60;
      for (let c = 0; c <= Math.ceil(canvas.width / s) + 1; c++) {
        const x = c * s - (t * 0.2 % s);
        ctx.strokeStyle = `rgba(99,102,241,${0.04 + 0.05 * Math.abs(Math.sin(c * 0.5 + t * 0.003))})`;
        ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
      }
      for (let r = 0; r <= Math.ceil(canvas.height / s) + 1; r++) {
        const y = r * s - (t * 0.1 % s);
        ctx.strokeStyle = `rgba(79,70,229,${0.03 + 0.04 * Math.abs(Math.sin(r * 0.7 + t * 0.004))})`;
        ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
      }
      t++; animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={canvasRef} style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }} />;
}

const ROLES = [
  { value: 'author', label: 'Author', desc: 'Submit papers to conferences' },
  { value: 'reviewer', label: 'Reviewer', desc: 'Review submitted papers' },
];

const EXPERTISE = ['Machine Learning', 'Deep Learning', 'NLP', 'Computer Vision', 'Reinforcement Learning', 'Data Science', 'Robotics', 'Cybersecurity', 'Distributed Systems', 'Bioinformatics', 'Quantum Computing', 'HCI'];

export default function Register() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', role: 'author', institution: '', country: '', expertise: [] });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  const toggleExpertise = (tag) => setForm(p => ({ ...p, expertise: p.expertise.includes(tag) ? p.expertise.filter(x => x !== tag) : [...p.expertise, tag] }));

  const nextStep = () => {
    if (step === 1) {
      if (!form.name || !form.email || !form.password) return toast.error('Fill all required fields');
      if (form.password !== form.confirmPassword) return toast.error('Passwords do not match');
      if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    }
    setStep(p => p + 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.institution) return toast.error('Institution is required');
    setLoading(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password, role: form.role, institution: form.institution, country: form.country, expertise: form.expertise });
      toast.success('Account created successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(ellipse at 80% 30%, rgba(6,182,212,0.07) 0%, transparent 60%), radial-gradient(ellipse at 20% 70%, rgba(79,70,229,0.07) 0%, transparent 60%), #080b14', position: 'relative', overflow: 'hidden', padding: '2rem 1rem' }}>
      <GridCanvas />
      <div className="animate-fade" style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: '500px', background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px', padding: '2.5rem', boxShadow: '0 25px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08)' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 48, height: 48, borderRadius: '14px', background: 'linear-gradient(135deg, #4f46e5, #06b6d4)', boxShadow: '0 0 24px rgba(79,70,229,0.35)', marginBottom: '1rem' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>
          </div>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.4rem', fontWeight: 800, background: 'linear-gradient(135deg, #f1f5f9, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Create Account</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>Join the PAPERHUB research community</p>
        </div>

        {/* Step indicator */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
          {[1, 2].map(s => (
            <React.Fragment key={s}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 600, background: step >= s ? 'linear-gradient(135deg, #4f46e5, #6366f1)' : 'rgba(255,255,255,0.06)', color: step >= s ? 'white' : 'var(--text-muted)', border: step === s ? '2px solid rgba(79,70,229,0.5)' : 'none', boxShadow: step === s ? '0 0 16px rgba(79,70,229,0.3)' : 'none', transition: 'all 0.3s' }}>{s}</div>
              {s < 2 && <div style={{ width: 48, height: 2, background: step > s ? 'linear-gradient(90deg, #4f46e5, #6366f1)' : 'rgba(255,255,255,0.08)', borderRadius: 1, transition: 'all 0.3s' }} />}
            </React.Fragment>
          ))}
        </div>

        {step === 1 && (
          <div>
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1rem', marginBottom: '1.25rem', color: 'var(--text-secondary)' }}>Account Details</h3>
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-control" name="name" value={form.name} onChange={handleChange} placeholder="Dr. Jane Smith" />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <input className="form-control" type="email" name="email" value={form.email} onChange={handleChange} placeholder="jane@university.edu" />
            </div>
            <div className="form-group">
              <label className="form-label">Password *</label>
              <input className="form-control" type="password" name="password" value={form.password} onChange={handleChange} placeholder="Min. 6 characters" />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password *</label>
              <input className="form-control" type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} placeholder="Repeat password" />
            </div>
            <div className="form-group">
              <label className="form-label">Role</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                {ROLES.map(r => (
                  <button key={r.value} type="button" onClick={() => setForm(p => ({ ...p, role: r.value }))} style={{ padding: '0.75rem', borderRadius: '10px', border: `1px solid ${form.role === r.value ? 'rgba(79,70,229,0.5)' : 'var(--border)'}`, background: form.role === r.value ? 'rgba(79,70,229,0.1)' : 'rgba(255,255,255,0.03)', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem', color: form.role === r.value ? 'var(--primary-light)' : 'var(--text-primary)' }}>{r.label}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{r.desc}</div>
                  </button>
                ))}
              </div>
            </div>
            <button type="button" className="btn btn-primary w-full" onClick={nextStep} style={{ justifyContent: 'center', padding: '0.85rem' }}>Continue →</button>
          </div>
        )}

        {step === 2 && (
          <form onSubmit={handleSubmit}>
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1rem', marginBottom: '1.25rem', color: 'var(--text-secondary)' }}>Professional Profile</h3>
            <div className="form-group">
              <label className="form-label">Institution / Organization *</label>
              <input className="form-control" name="institution" value={form.institution} onChange={handleChange} placeholder="MIT, Stanford, Google Research..." />
            </div>
            <div className="form-group">
              <label className="form-label">Country</label>
              <input className="form-control" name="country" value={form.country} onChange={handleChange} placeholder="United States" />
            </div>
            <div className="form-group">
              <label className="form-label">Research Expertise (select all that apply)</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.5rem' }}>
                {EXPERTISE.map(tag => (
                  <button key={tag} type="button" onClick={() => toggleExpertise(tag)} style={{ padding: '0.3rem 0.75rem', borderRadius: '20px', border: `1px solid ${form.expertise.includes(tag) ? 'rgba(79,70,229,0.5)' : 'var(--border)'}`, background: form.expertise.includes(tag) ? 'rgba(79,70,229,0.15)' : 'transparent', color: form.expertise.includes(tag) ? 'var(--primary-light)' : 'var(--text-muted)', fontSize: '0.78rem', cursor: 'pointer', transition: 'all 0.15s' }}>
                    {form.expertise.includes(tag) ? '✓ ' : ''}{tag}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setStep(1)} style={{ flex: '0 0 auto' }}>← Back</button>
              <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 1, justifyContent: 'center', padding: '0.85rem' }}>
                {loading ? <><div className="spinner" style={{ width: 18, height: 18 }} /> Creating account...</> : 'Create Account'}
              </button>
            </div>
          </form>
        )}

        <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '1.5rem' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--primary-light)', fontWeight: 500 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
