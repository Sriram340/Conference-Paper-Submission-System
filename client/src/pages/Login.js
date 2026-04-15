import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

/* ─── Animated Grid Canvas ─── */
function GridCanvas() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animId;
    let t = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const { width: w, height: h } = canvas;
      ctx.clearRect(0, 0, w, h);

      const cellSize = 60;
      const cols = Math.ceil(w / cellSize) + 1;
      const rows = Math.ceil(h / cellSize) + 1;
      const offsetX = (t * 0.3) % cellSize;
      const offsetY = (t * 0.15) % cellSize;

      ctx.strokeStyle = 'rgba(79,70,229,0.12)';
      ctx.lineWidth = 0.5;

      // Vertical lines
      for (let c = 0; c <= cols; c++) {
        const x = c * cellSize - offsetX;
        const alpha = 0.04 + 0.08 * Math.abs(Math.sin((c / cols) * Math.PI + t * 0.002));
        ctx.strokeStyle = `rgba(79,70,229,${alpha})`;
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      // Horizontal lines
      for (let r = 0; r <= rows; r++) {
        const y = r * cellSize - offsetY;
        const alpha = 0.04 + 0.06 * Math.abs(Math.sin((r / rows) * Math.PI + t * 0.003));
        ctx.strokeStyle = `rgba(99,102,241,${alpha})`;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      // Glowing intersection dots
      for (let c = 0; c <= cols; c += 3) {
        for (let r = 0; r <= rows; r += 3) {
          const x = c * cellSize - offsetX;
          const y = r * cellSize - offsetY;
          const pulse = 0.3 + 0.7 * Math.abs(Math.sin(t * 0.02 + c * 0.5 + r * 0.7));
          ctx.beginPath();
          ctx.arc(x, y, 1.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(129,140,248,${pulse * 0.6})`;
          ctx.fill();
        }
      }

      // Floating orbs
      const orbs = [
        { x: w * 0.15, y: h * 0.3, r: 200, color: '79,70,229' },
        { x: w * 0.85, y: h * 0.7, r: 250, color: '6,182,212' },
        { x: w * 0.5, y: h * 0.1, r: 150, color: '139,92,246' },
      ];
      orbs.forEach(orb => {
        const dx = Math.sin(t * 0.008 + orb.x) * 30;
        const dy = Math.cos(t * 0.006 + orb.y) * 20;
        const grad = ctx.createRadialGradient(orb.x + dx, orb.y + dy, 0, orb.x + dx, orb.y + dy, orb.r);
        grad.addColorStop(0, `rgba(${orb.color},0.12)`);
        grad.addColorStop(1, `rgba(${orb.color},0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(orb.x + dx, orb.y + dy, orb.r, 0, Math.PI * 2);
        ctx.fill();
      });

      t++;
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize); };
  }, []);

  return <canvas ref={canvasRef} style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }} />;
}

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return toast.error('Please fill all fields');
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message || 'Login failed');
    } finally { setLoading(false); }
  };

  const demoLogin = async (email, password) => {
    setForm({ email, password });
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Logged in as demo user');
      navigate('/dashboard');
    } catch (err) {
      toast.error('Demo login failed - run seeder first');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(ellipse at 20% 50%, rgba(79,70,229,0.08) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(6,182,212,0.06) 0%, transparent 60%), #080b14', position: 'relative', overflow: 'hidden' }}>
      <GridCanvas />

      {/* Card */}
      <div className="animate-fade" style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: '440px', margin: '2rem', background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '24px', padding: '2.5rem', boxShadow: '0 25px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(79,70,229,0.1), inset 0 1px 0 rgba(255,255,255,0.08)' }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 56, height: 56, borderRadius: '16px', background: 'linear-gradient(135deg, #4f46e5, #6366f1)', boxShadow: '0 0 30px rgba(79,70,229,0.4)', marginBottom: '1rem' }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
            </svg>
          </div>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.5rem', fontWeight: 800, background: 'linear-gradient(135deg, #f1f5f9, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>PAPERHUB</h1>
          <p style={{ color: 'rgba(148,163,184,0.8)', fontSize: '0.8rem', marginTop: '0.25rem', letterSpacing: '0.05em' }}>CONFERENCE SUBMISSION SYSTEM</p>
        </div>

        <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.25rem' }}>Welcome back</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>Sign in to your account to continue</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-control" type="email" name="email" value={form.email} onChange={handleChange} placeholder="you@institution.edu" autoComplete="email" />
          </div>
          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <label className="form-label" style={{ margin: 0 }}>Password</label>
              <Link to="/forgot-password" style={{ fontSize: '0.8rem', color: 'var(--primary-light)' }}>Forgot password?</Link>
            </div>
            <div style={{ position: 'relative' }}>
              <input className="form-control" type={showPass ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange} placeholder="••••••••" style={{ paddingRight: '2.5rem' }} />
              <button type="button" onClick={() => setShowPass(p => !p)} style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.9rem' }}>
                {showPass ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-full" disabled={loading} style={{ justifyContent: 'center', padding: '0.85rem', fontSize: '0.95rem', borderRadius: '10px', marginTop: '0.5rem' }}>
            {loading ? <><div className="spinner" style={{ width: 18, height: 18 }} /> Signing in...</> : 'Sign In'}
          </button>
        </form>

        <div className="divider" style={{ margin: '1.5rem 0' }} />

        {/* Demo accounts */}
        <div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Quick Demo Access</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            {[
              { label: 'Admin', email: 'admin@acpsrs.com', pass: 'Admin@123', color: '#ef4444' },
              { label: 'Chair', email: 'chair@acpsrs.com', pass: 'Chair@123', color: '#f59e0b' },
              { label: 'Reviewer', email: 'reviewer1@acpsrs.com', pass: 'Review@123', color: '#06b6d4' },
              { label: 'Author', email: 'author@acpsrs.com', pass: 'Author@123', color: '#10b981' },
            ].map(d => (
              <button key={d.label} onClick={() => demoLogin(d.email, d.pass)} className="btn btn-secondary btn-sm" style={{ justifyContent: 'center', borderColor: `${d.color}30` }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: d.color, flexShrink: 0 }} />
                {d.label}
              </button>
            ))}
          </div>
        </div>

        <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '1.5rem' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: 'var(--primary-light)', fontWeight: 500 }}>Create one</Link>
        </p>
      </div>
    </div>
  );
}
