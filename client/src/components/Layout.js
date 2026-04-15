import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: '⬛', roles: ['all'] },
  { path: '/papers', label: 'Papers', icon: '📄', roles: ['all'] },
  { path: '/reviews', label: 'Reviews', icon: '🔍', roles: ['reviewer', 'chair', 'admin'] },
  { path: '/conferences', label: 'Conferences', icon: '🏛️', roles: ['all'] },
  { path: '/analytics', label: 'Analytics', icon: '📊', roles: ['chair', 'admin'] },
  { path: '/admin', label: 'Admin Panel', icon: '⚙️', roles: ['admin'] },
];

const roleColors = { admin: '#ef4444', chair: '#f59e0b', reviewer: '#06b6d4', author: '#10b981' };

export default function Layout() {
  const { user, logout, notifications, unreadCount, markNotificationRead, markAllRead, isChair } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showNotifs, setShowNotifs] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => { logout(); toast.success('Logged out'); navigate('/login'); };

  const visibleNav = navItems.filter(item =>
    item.roles.includes('all') || item.roles.includes(user?.role)
  );

  const getStatusBadge = (type) => {
    const map = { paper_submitted: '📩', paper_accepted: '✅', paper_rejected: '❌', review_assigned: '📋', review_submitted: '✔️', system: '🔔' };
    return map[type] || '🔔';
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-dark)' }}>
      {/* Sidebar */}
      <aside style={{
        width: sidebarOpen ? 240 : 72,
        minHeight: '100vh',
        background: 'rgba(255,255,255,0.025)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.3s cubic-bezier(0.4,0,0.2,1)',
        position: 'sticky',
        top: 0,
        height: '100vh',
        overflow: 'hidden',
        flexShrink: 0,
        zIndex: 10,
      }}>
        {/* Logo */}
        <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ width: 36, height: 36, borderRadius: '10px', background: 'linear-gradient(135deg, #4f46e5, #6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 0 16px rgba(79,70,229,0.3)' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/></svg>
          </div>
          {sidebarOpen && (
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '0.95rem', background: 'linear-gradient(135deg, #f1f5f9, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', whiteSpace: 'nowrap' }}>PAPERHUB</div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', marginTop: '1px' }}>Research Platform</div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: '1rem 0.75rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          {visibleNav.map(item => (
            <NavLink key={item.path} to={item.path} style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: '0.75rem',
              padding: sidebarOpen ? '0.65rem 0.75rem' : '0.65rem',
              borderRadius: '10px', fontSize: '0.875rem', fontWeight: 500,
              color: isActive ? 'var(--primary-light)' : 'var(--text-muted)',
              background: isActive ? 'rgba(79,70,229,0.12)' : 'transparent',
              border: isActive ? '1px solid rgba(79,70,229,0.2)' : '1px solid transparent',
              transition: 'all 0.15s', textDecoration: 'none', justifyContent: sidebarOpen ? 'flex-start' : 'center',
            })}>
              <span style={{ fontSize: '1rem', flexShrink: 0 }}>{item.icon}</span>
              {sidebarOpen && <span style={{ whiteSpace: 'nowrap' }}>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Submit paper CTA */}
        {sidebarOpen && (user?.role === 'author' || user?.role === 'admin') && (
          <div style={{ padding: '0.75rem' }}>
            <button className="btn btn-primary w-full" onClick={() => navigate('/papers/submit')} style={{ justifyContent: 'center', fontSize: '0.8rem' }}>
              + Submit Paper
            </button>
          </div>
        )}

        {/* User profile */}
        <div style={{ padding: '0.75rem', borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem', borderRadius: '10px', cursor: 'pointer' }} onClick={() => navigate('/profile')}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: `${roleColors[user?.role] || '#4f46e5'}20`, border: `2px solid ${roleColors[user?.role] || '#4f46e5'}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, color: roleColors[user?.role] || '#818cf8', flexShrink: 0 }}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            {sidebarOpen && (
              <div style={{ overflow: 'hidden', flex: 1 }}>
                <div style={{ fontSize: '0.825rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
                <div style={{ fontSize: '0.7rem', color: roleColors[user?.role], textTransform: 'capitalize' }}>{user?.role}</div>
              </div>
            )}
          </div>
          {sidebarOpen && (
            <button className="btn btn-secondary w-full btn-sm" onClick={handleLogout} style={{ justifyContent: 'center', marginTop: '0.5rem', fontSize: '0.78rem' }}>
              Sign Out
            </button>
          )}
        </div>
      </aside>

      {/* Main content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Topbar */}
        <header style={{ height: 60, background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', padding: '0 1.5rem', gap: '1rem', position: 'sticky', top: 0, zIndex: 5, backdropFilter: 'blur(8px)' }}>
          <button onClick={() => setSidebarOpen(p => !p)} style={{ background: 'none', border: '1px solid var(--border)', borderRadius: '8px', padding: '0.4rem 0.6rem', cursor: 'pointer', color: 'var(--text-muted)' }}>
            {sidebarOpen ? '◀' : '▶'}
          </button>
          <div style={{ flex: 1 }} />

          {/* Notifications */}
          <div style={{ position: 'relative' }}>
            <button onClick={() => setShowNotifs(p => !p)} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)', borderRadius: '8px', padding: '0.4rem 0.75rem', cursor: 'pointer', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
              🔔
              {unreadCount > 0 && <span style={{ background: 'var(--danger)', color: 'white', borderRadius: '10px', padding: '0 6px', fontSize: '0.7rem', fontWeight: 700, minWidth: 18, textAlign: 'center' }}>{unreadCount}</span>}
            </button>

            {showNotifs && (
              <div style={{ position: 'absolute', right: 0, top: 'calc(100% + 8px)', width: 340, background: 'rgba(12,16,28,0.98)', border: '1px solid var(--border)', borderRadius: '16px', padding: '1rem', boxShadow: '0 20px 60px rgba(0,0,0,0.6)', backdropFilter: 'blur(20px)', zIndex: 100 }}>
                <div className="flex-between" style={{ marginBottom: '0.75rem' }}>
                  <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Notifications</span>
                  {unreadCount > 0 && <button onClick={() => { markAllRead(); setShowNotifs(false); }} style={{ background: 'none', border: 'none', color: 'var(--primary-light)', cursor: 'pointer', fontSize: '0.78rem' }}>Mark all read</button>}
                </div>
                <div style={{ maxHeight: 320, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {notifications.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>No notifications yet</div>
                  ) : notifications.slice(0, 10).map(n => (
                    <div key={n._id} onClick={() => markNotificationRead(n._id)} style={{ padding: '0.75rem', borderRadius: '10px', background: n.isRead ? 'transparent' : 'rgba(79,70,229,0.06)', border: `1px solid ${n.isRead ? 'transparent' : 'rgba(79,70,229,0.15)'}`, cursor: 'pointer', transition: 'all 0.15s' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                        <span>{getStatusBadge(n.type)}</span>
                        <div>
                          <div style={{ fontSize: '0.825rem', fontWeight: n.isRead ? 400 : 600, color: n.isRead ? 'var(--text-muted)' : 'var(--text-primary)' }}>{n.title}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{n.message.substring(0, 80)}...</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <NavLink to="/profile" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none', padding: '0.3rem 0.75rem', borderRadius: '8px', border: '1px solid var(--border)', background: 'rgba(255,255,255,0.03)' }}>
            <div style={{ width: 24, height: 24, borderRadius: '50%', background: `${roleColors[user?.role]}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 700, color: roleColors[user?.role] }}>
              {user?.name?.charAt(0)}
            </div>
            <span style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>{user?.name?.split(' ')[0]}</span>
          </NavLink>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, padding: '2rem', overflowY: 'auto' }} onClick={() => showNotifs && setShowNotifs(false)}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
