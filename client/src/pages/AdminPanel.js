// AdminPanel.js
import React, { useState, useEffect } from 'react';
import { userService } from '../services/api';
import toast from 'react-hot-toast';

const ROLES = ['author', 'reviewer', 'chair', 'admin'];
const roleColors = { admin: '#ef4444', chair: '#f59e0b', reviewer: '#06b6d4', author: '#10b981' };

export default function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [total, setTotal] = useState(0);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await userService.getAll({ search: search || undefined, role: roleFilter || undefined });
      setUsers(data.users);
      setTotal(data.total);
    } catch { toast.error('Failed to load users'); } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [search, roleFilter]);

  const handleRoleChange = async (userId, newRole) => {
    try {
      await userService.updateRole(userId, newRole);
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, role: newRole } : u));
      toast.success('Role updated');
    } catch { toast.error('Failed to update role'); }
  };

  return (
    <div className="animate-fade">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.75rem', fontWeight: 800 }}>Admin Panel</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>Manage users, roles, and system settings</p>
      </div>

      {/* Stats */}
      <div className="grid-4" style={{ marginBottom: '2rem' }}>
        {ROLES.map(role => {
          const count = users.filter(u => u.role === role).length;
          return (
            <div key={role} className="stat-card" style={{ borderTopColor: roleColors[role] }}>
              <div className="stat-value" style={{ color: roleColors[role] }}>{count}</div>
              <div className="stat-label" style={{ textTransform: 'capitalize' }}>{role}s</div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: '1.5rem', padding: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <input className="form-control" style={{ flex: '1 1 200px', maxWidth: 300 }} placeholder="🔍 Search users..." value={search} onChange={e => setSearch(e.target.value)} />
          <select className="form-control" style={{ width: 160 }} value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
            <option value="">All Roles</option>
            {ROLES.map(r => <option key={r} value={r} style={{ textTransform: 'capitalize' }}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
          </select>
          <button className="btn btn-secondary" onClick={load}>Refresh</button>
        </div>
      </div>

      {/* Users table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border)' }}>
          <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 600 }}>Users ({total})</span>
        </div>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem', gap: '1rem' }}>
            <div className="spinner" /><span style={{ color: 'var(--text-muted)' }}>Loading...</span>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Institution</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: `${roleColors[u.role]}20`, border: `2px solid ${roleColors[u.role]}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, color: roleColors[u.role], flexShrink: 0 }}>{u.name?.charAt(0)}</div>
                        <span style={{ fontWeight: 500, fontSize: '0.875rem', color: 'var(--text-primary)' }}>{u.name}</span>
                      </div>
                    </td>
                    <td style={{ fontSize: '0.825rem' }}>{u.email}</td>
                    <td style={{ fontSize: '0.825rem', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.institution || '—'}</td>
                    <td>
                      <select
                        value={u.role}
                        onChange={e => handleRoleChange(u._id, e.target.value)}
                        style={{ background: `${roleColors[u.role]}18`, border: `1px solid ${roleColors[u.role]}40`, borderRadius: '8px', color: roleColors[u.role], padding: '0.3rem 0.6rem', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', textTransform: 'capitalize' }}
                      >
                        {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </td>
                    <td style={{ fontSize: '0.8rem' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.75rem', color: u.isActive ? 'var(--success)' : 'var(--danger)' }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: u.isActive ? 'var(--success)' : 'var(--danger)' }} />
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        {u.expertise?.length > 0 && (
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={u.expertise.join(', ')}>
                            🎯 {u.expertise.slice(0, 2).join(', ')}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* System Info */}
      <div className="card" style={{ marginTop: '1.5rem' }}>
        <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '1rem', marginBottom: '1rem' }}>System Information</h3>
        <div className="grid-2">
          {[['Platform', 'ACPSRS+ v1.0.0'], ['Tech Stack', 'MERN (MongoDB, Express, React, Node)'], ['AI Engine', 'Intelligent Review Assistant'], ['Auth', 'JWT + bcrypt'], ['File Upload', 'Multer (PDF, max 20MB)'], ['Real-time', 'Server-Sent Events ready']].map(([label, val]) => (
            <div key={label} className="flex-between" style={{ padding: '0.5rem 0', borderBottom: '1px solid rgba(255,255,255,0.04)', fontSize: '0.85rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>{label}</span>
              <span style={{ color: 'var(--primary-light)', fontWeight: 500 }}>{val}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
