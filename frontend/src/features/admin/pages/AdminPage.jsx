import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, Users, Repeat, Award, CheckCircle2, Ban, Search, BarChart2 } from 'lucide-react';
import Navbar from '../../../shared/components/Navbar';
import Footer from '../../../shared/components/Footer';
import api from '../../../shared/api/axios';
import toast from 'react-hot-toast';

const AdminPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [popularSkills, setPopularSkills] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, usersRes] = await Promise.all([
        api.get('/admin/analytics'),
        api.get('/admin/users'),
      ]);
      setAnalytics(analyticsRes.data.analytics);
      setPopularSkills(analyticsRes.data.popularSkills || []);
      setUsers(usersRes.data.users || []);
    } catch {
      toast.error('Failed to load admin panel data');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleBan = async (userId) => {
    try {
      const res = await api.put(`/admin/users/${userId}/ban`);
      setUsers(users.map(u => u._id === userId ? { ...u, isBanned: res.data.isBanned } : u));
      toast.success(res.data.message);
    } catch {
      toast.error('Action failed');
    }
  };

  const handleToggleVerify = async (userId) => {
    try {
      const res = await api.put(`/admin/users/${userId}/verify`);
      setUsers(users.map(u => u._id === userId ? { ...u, isVerified: res.data.isVerified } : u));
      toast.success(res.data.message);
    } catch {
      toast.error('Action failed');
    }
  };

  const filteredUsers = users.filter(u =>
    u.username?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-wrapper">
      <Navbar />
      <div style={{ background: 'var(--bg-primary)', flex: 1, padding: '3rem 1.5rem' }}>
        <div className="container" style={{ maxWidth: 1100 }}>

          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
            <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: 'var(--error-light)', color: 'var(--error)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Shield size={22} />
            </div>
            <div>
              <h1 style={{ fontSize: '1.75rem', fontWeight: 900, fontFamily: 'var(--font-display)' }}>Admin Dashboard & Control Center</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Platform analytics, user moderation, mentor verification</p>
            </div>
          </div>

          {/* Analytics Overview Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
            {[
              { title: 'Total Users', val: analytics?.totalUsers || 0, color: '#6366f1' },
              { title: 'Total Swaps', val: analytics?.totalSwaps || 0, color: '#ec4899' },
              { title: 'Completed Sessions', val: analytics?.completedSwaps || 0, color: '#10b981' },
              { title: 'Total Reviews', val: analytics?.totalReviews || 0, color: '#f59e0b' },
              { title: 'Premium Users', val: analytics?.premiumUsers || 0, color: '#8b5cf6' },
              { title: 'Banned Accounts', val: analytics?.bannedUsers || 0, color: '#ef4444' },
            ].map(s => (
              <div key={s.title} className="card" style={{ padding: '1.25rem' }}>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 600, uppercase: true }}>{s.title}</p>
                <p style={{ fontSize: '1.5rem', fontWeight: 900, color: s.color, marginTop: 4 }}>{s.val}</p>
              </div>
            ))}
          </div>

          {/* User Moderation Table Card */}
          <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 800 }}>User Management ({filteredUsers.length})</h3>
              <div style={{ position: 'relative', minWidth: 240 }}>
                <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
                <input
                  type="text" className="input" placeholder="Search user..."
                  value={search} onChange={e => setSearch(e.target.value)}
                  style={{ paddingLeft: 36, height: 36, fontSize: '0.8125rem' }}
                />
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-primary)', color: 'var(--text-tertiary)', textAlign: 'left' }}>
                    <th style={{ padding: '0.75rem' }}>User</th>
                    <th style={{ padding: '0.75rem' }}>Role</th>
                    <th style={{ padding: '0.75rem' }}>Status</th>
                    <th style={{ padding: '0.75rem' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(u => (
                    <tr key={u._id} style={{ borderBottom: '1px solid var(--border-secondary)' }}>
                      <td style={{ padding: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div className="avatar avatar-sm">
                          {u.avatar ? <img src={u.avatar} alt="" /> : u.username?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <p style={{ fontWeight: 700 }}>{u.username}</p>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{u.email}</p>
                        </div>
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        <span className="badge badge-primary">{u.role}</span>
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        {u.isBanned ? <span className="badge badge-error">Banned</span> : <span className="badge badge-success">Active</span>}
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button onClick={() => handleToggleVerify(u._id)} className="btn btn-ghost btn-sm">
                            <CheckCircle2 size={14} color={u.isVerified ? 'var(--primary)' : 'var(--text-tertiary)'} /> Verify
                          </button>
                          <button onClick={() => handleToggleBan(u._id)} className="btn btn-danger btn-sm">
                            <Ban size={14} /> {u.isBanned ? 'Unban' : 'Ban'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>
      <Footer />
    </div>
  );
};

export default AdminPage;
