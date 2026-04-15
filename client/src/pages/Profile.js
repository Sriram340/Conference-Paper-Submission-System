// Profile.js
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/api';
import api from '../services/api';
import toast from 'react-hot-toast';

const EXPERTISE_TAGS = ['Machine Learning', 'Deep Learning', 'NLP', 'Computer Vision', 'Reinforcement Learning', 'Data Science', 'Robotics', 'Cybersecurity', 'Distributed Systems', 'Bioinformatics', 'Quantum Computing', 'HCI'];
const roleColors = { admin: '#ef4444', chair: '#f59e0b', reviewer: '#06b6d4', author: '#10b981' };

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', institution: user?.institution || '', country: user?.country || '', bio: user?.bio || '', expertise: user?.expertise || [] });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  const toggleExpertise = (tag) => setForm(p => ({ ...p, expertise: p.expertise.includes(tag) ? p.expertise.filter(x => x !== tag) : [...p.expertise, tag] }));

  const handleSave = async () => {
    setLoading(true);
    try {
      const { data } = await userService.updateProfile(form);
      updateUser(data.user);
      toast.success('Profile updated!');
    } catch { toast.error('Update failed'); } finally { setLoading(false); }
  };

  const handlePasswordChange = async () => {
    if (pwForm.newPassword !== pwForm.confirmPassword) return toast.error('Passwords do not match');
    if (pwForm.newPassword.length < 6) return toast.error('Password must be at least 6 characters');
    setPwLoading(true);
    try {
      await api.put('/auth/change-password', { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password changed!');
    } catch (err) { toast.error(err.message || 'Failed'); } finally { setPwLoading(false); }
  };

  const tabs = ['profile', 'security', 'stats'];

  return (
    <div className="animate-fade" style={{ maxWidth: 760, margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.75rem', fontWeight: 800 }}>My Profile</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>Manage your account information</p>
      </div>

      {/* Profile header */}
      <div className="card" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ width: 72, height: 72, borderRadius: '50%', background: `${roleColors[user?.role] || '#4f46e5'}20`, border: `3px solid ${roleColors[user?.role] || '#4f46e5'}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.75rem', fontWeight: 700, color: roleColors[user?.role] || '#818cf8', flexShrink: 0 }}>
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <div style={{ flex: 1 }}>
          <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.25rem', fontWeight: 700 }}>{user?.name}</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{user?.email}</p>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
            <span style={{ padding: '0.2rem 0.75rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600, textTransform: 'capitalize', background: `${roleColors[user?.role]}20`, color: roleColors[user?.role], border: `1px solid ${roleColors[user?.role]}30` }}>{user?.role}</span>
            {user?.institution && <span className="badge badge-neutral">{user.institution}</span>}
            {user?.country && <span className="badge badge-neutral">📍 {user.country}</span>}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', textAlign: 'center' }}>
          {[['Papers', user?.stats?.papersSubmitted || 0], ['Accepted', user?.stats?.papersAccepted || 0], ['Reviews', user?.stats?.reviewsCompleted || 0]].map(([label, val]) => (
            <div key={label}>
              <div style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.5rem', fontWeight: 700 }}>{val}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.5rem', background: 'rgba(255,255,255,0.03)', padding: '0.25rem', borderRadius: '10px', border: '1px solid var(--border)' }}>
        {tabs.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{ flex: 1, padding: '0.5rem', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 500, fontSize: '0.875rem', textTransform: 'capitalize', background: activeTab === tab ? 'rgba(79,70,229,0.2)' : 'transparent', color: activeTab === tab ? 'var(--primary-light)' : 'var(--text-muted)', transition: 'all 0.15s' }}>{tab}</button>
        ))}
      </div>

      {activeTab === 'profile' && (
        <div className="card">
          <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1rem', marginBottom: '1.25rem' }}>Personal Information</h3>
          <div className="grid-2">
            <div className="form-group"><label className="form-label">Full Name</label><input className="form-control" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} /></div>
            <div className="form-group"><label className="form-label">Institution</label><input className="form-control" value={form.institution} onChange={e => setForm(p => ({ ...p, institution: e.target.value }))} placeholder="University / Organization" /></div>
            <div className="form-group"><label className="form-label">Country</label><input className="form-control" value={form.country} onChange={e => setForm(p => ({ ...p, country: e.target.value }))} /></div>
          </div>
          <div className="form-group">
            <label className="form-label">Bio</label>
            <textarea className="form-control" rows={4} value={form.bio} onChange={e => setForm(p => ({ ...p, bio: e.target.value }))} placeholder="Brief professional bio..." maxLength={500} />
          </div>
          <div className="form-group">
            <label className="form-label">Research Expertise</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.5rem' }}>
              {EXPERTISE_TAGS.map(tag => (
                <button key={tag} type="button" onClick={() => toggleExpertise(tag)} style={{ padding: '0.3rem 0.75rem', borderRadius: '20px', border: `1px solid ${form.expertise.includes(tag) ? 'rgba(79,70,229,0.5)' : 'var(--border)'}`, background: form.expertise.includes(tag) ? 'rgba(79,70,229,0.15)' : 'transparent', color: form.expertise.includes(tag) ? 'var(--primary-light)' : 'var(--text-muted)', fontSize: '0.78rem', cursor: 'pointer', transition: 'all 0.15s' }}>
                  {form.expertise.includes(tag) ? '✓ ' : ''}{tag}
                </button>
              ))}
            </div>
          </div>
          <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
            {loading ? <><div className="spinner" style={{ width: 16, height: 16 }} /> Saving...</> : '💾 Save Changes'}
          </button>
        </div>
      )}

      {activeTab === 'security' && (
        <div className="card">
          <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1rem', marginBottom: '1.25rem' }}>Change Password</h3>
          <div className="form-group"><label className="form-label">Current Password</label><input className="form-control" type="password" value={pwForm.currentPassword} onChange={e => setPwForm(p => ({ ...p, currentPassword: e.target.value }))} /></div>
          <div className="form-group"><label className="form-label">New Password</label><input className="form-control" type="password" value={pwForm.newPassword} onChange={e => setPwForm(p => ({ ...p, newPassword: e.target.value }))} placeholder="Min. 6 characters" /></div>
          <div className="form-group"><label className="form-label">Confirm New Password</label><input className="form-control" type="password" value={pwForm.confirmPassword} onChange={e => setPwForm(p => ({ ...p, confirmPassword: e.target.value }))} /></div>
          <button className="btn btn-primary" onClick={handlePasswordChange} disabled={pwLoading}>
            {pwLoading ? <><div className="spinner" style={{ width: 16, height: 16 }} /> Updating...</> : '🔐 Update Password'}
          </button>
        </div>
      )}

      {activeTab === 'stats' && (
        <div>
          <div className="grid-3" style={{ marginBottom: '1.5rem' }}>
            {[
              { label: 'Papers Submitted', value: user?.stats?.papersSubmitted || 0, icon: '📤', color: '#4f46e5' },
              { label: 'Papers Accepted', value: user?.stats?.papersAccepted || 0, icon: '✅', color: '#10b981' },
              { label: 'Reviews Done', value: user?.stats?.reviewsCompleted || 0, icon: '🔍', color: '#06b6d4' },
            ].map(s => (
              <div key={s.label} className="stat-card" style={{ borderTopColor: s.color }}>
                <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{s.icon}</div>
                <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
          <div className="card">
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1rem', marginBottom: '1rem' }}>Account Details</h3>
            {[['Email', user?.email], ['Role', user?.role], ['Member since', new Date(user?.createdAt).toLocaleDateString()], ['Last login', user?.lastLogin ? new Date(user?.lastLogin).toLocaleString() : 'N/A'], ['Account status', user?.isActive ? '✅ Active' : '❌ Inactive']].map(([label, val]) => (
              <div key={label} className="flex-between" style={{ padding: '0.6rem 0', borderBottom: '1px solid rgba(255,255,255,0.04)', fontSize: '0.875rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>{label}</span>
                <span style={{ textTransform: 'capitalize' }}>{val}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
