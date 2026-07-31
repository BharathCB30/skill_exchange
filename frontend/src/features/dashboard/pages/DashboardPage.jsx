import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, BookOpen, GraduationCap, Repeat, Clock, CheckCircle2,
  Calendar, ArrowRight, Award, Zap, Star, UserCheck, Play, Plus, MessageCircle
} from 'lucide-react';
import Navbar from '../../../shared/components/Navbar';
import Sidebar from '../../../shared/components/Sidebar';
import Footer from '../../../shared/components/Footer';
import useAuthStore from '../../../stores/authStore';
import api from '../../../shared/api/axios';
import toast from 'react-hot-toast';

const DashboardPage = () => {
  const [searchParams] = useSearchParams();
  const currentTab = searchParams.get('tab') || 'overview';
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [stats, setStats] = useState(null);
  const [swaps, setSwaps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [currentTab]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, swapsRes] = await Promise.all([
        api.get('/swaps/stats/dashboard'),
        api.get('/swaps/my-requests'),
      ]);
      setStats(statsRes.data);
      setSwaps(swapsRes.data || []);
    } catch {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (swapId, status) => {
    try {
      await api.put(`/swaps/status/${swapId}`, { status });
      toast.success(`Swap request ${status}`);
      fetchDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const pendingIncoming = swaps.filter(s => s.receiver?._id === user?.id && s.status === 'pending');
  const pendingOutgoing = swaps.filter(s => s.sender?._id === user?.id && s.status === 'pending');
  const activeSwaps = swaps.filter(s => ['accepted', 'scheduled', 'in_progress'].includes(s.status));
  const completedSwaps = swaps.filter(s => s.status === 'completed');

  return (
    <div className="page-wrapper">
      <Navbar />
      <div style={{ display: 'flex', minHeight: 'calc(100vh - var(--navbar-height))', background: 'var(--bg-primary)' }}>
        <Sidebar currentTab={currentTab} />

        <main style={{ flex: 1, padding: '2rem 1.5rem', overflowX: 'hidden' }}>
          <div className="container" style={{ maxWidth: 1100 }}>

            {/* Welcome Banner */}
            <motion.div
              initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              className="card-gradient"
              style={{
                padding: '2rem', marginBottom: '2rem', borderRadius: 'var(--radius-xl)',
                position: 'relative', overflow: 'hidden',
                display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <span className="badge badge-primary">⚡ Level {user?.level || 1} Member</span>
                  <span className="badge badge-success">🔥 {user?.streak || 0} Day Streak</span>
                </div>
                <h1 style={{ fontSize: '1.75rem', fontWeight: 900, marginBottom: '0.5rem', fontFamily: 'var(--font-display)' }}>
                  Welcome back, {user?.username}! 👋
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', maxWidth: 500 }}>
                  Ready for your next skill exchange? You have {pendingIncoming.length} new request{pendingIncoming.length !== 1 ? 's' : ''} waiting.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button onClick={() => navigate('/explore')} className="btn btn-gradient btn-pill">
                  <Plus size={16} /> Find a Mentor
                </button>
              </div>
            </motion.div>

            {/* Quick Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
              {[
                { title: 'Total Swaps', value: stats?.totalSwaps || 0, icon: Repeat, color: '#6366f1' },
                { title: 'Pending Requests', value: stats?.pending || 0, icon: Clock, color: '#f59e0b' },
                { title: 'Active Sessions', value: stats?.accepted || 0, icon: BookOpen, color: '#ec4899' },
                { title: 'Completed Sessions', value: stats?.completed || 0, icon: CheckCircle2, color: '#10b981' },
              ].map((s) => (
                <div key={s.title} className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: 'var(--radius-md)',
                    background: `${s.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}>
                    <s.icon size={22} color={s.color} />
                  </div>
                  <div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{s.title}</p>
                    <p style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>{s.value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Main Content Sections depending on tab */}
            {currentTab === 'overview' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>

                {/* Pending Incoming Requests */}
                <div className="card" style={{ padding: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                    <h2 style={{ fontSize: '1.125rem', fontWeight: 800 }}>Incoming Requests</h2>
                    <span className="badge badge-warning">{pendingIncoming.length} New</span>
                  </div>

                  {pendingIncoming.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-tertiary)' }}>
                      <Clock size={32} style={{ margin: '0 auto 0.5rem', opacity: 0.4 }} />
                      <p style={{ fontSize: '0.875rem' }}>No incoming requests right now.</p>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {pendingIncoming.map(r => (
                        <div key={r._id} style={{
                          padding: '1rem', borderRadius: 'var(--radius-md)',
                          background: 'var(--bg-secondary)', border: '1px solid var(--border-primary)',
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                            <div className="avatar avatar-md">
                              {r.sender?.avatar ? <img src={r.sender.avatar} alt="" /> : r.sender?.username?.[0]?.toUpperCase()}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <p style={{ fontWeight: 700, fontSize: '0.9375rem' }}>{r.sender?.username}</p>
                              <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                                Wants: <strong style={{ color: 'var(--primary)' }}>{r.skillWanted}</strong> • Offers: <strong>{r.skillOffered}</strong>
                              </p>
                            </div>
                          </div>
                          {r.message && <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '0.75rem', fontStyle: 'italic' }}>"{r.message}"</p>}
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button onClick={() => handleUpdateStatus(r._id, 'accepted')} className="btn btn-primary btn-sm" style={{ flex: 1 }}>Accept</button>
                            <button onClick={() => handleUpdateStatus(r._id, 'declined')} className="btn btn-secondary btn-sm" style={{ flex: 1 }}>Decline</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Active Sessions */}
                <div className="card" style={{ padding: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                    <h2 style={{ fontSize: '1.125rem', fontWeight: 800 }}>Active & Scheduled Swaps</h2>
                    <span className="badge badge-primary">{activeSwaps.length} Active</span>
                  </div>

                  {activeSwaps.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-tertiary)' }}>
                      <BookOpen size={32} style={{ margin: '0 auto 0.5rem', opacity: 0.4 }} />
                      <p style={{ fontSize: '0.875rem' }}>No active swaps yet.</p>
                      <button onClick={() => navigate('/explore')} className="btn btn-ghost btn-sm" style={{ marginTop: '0.5rem', color: 'var(--primary)' }}>Explore Mentors</button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {activeSwaps.map(s => {
                        const partner = s.sender?._id === user?.id ? s.receiver : s.sender;
                        return (
                          <div key={s._id} style={{
                            padding: '1rem', borderRadius: 'var(--radius-md)',
                            background: 'var(--bg-secondary)', border: '1px solid var(--border-primary)',
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                              <span className="badge badge-success" style={{ textTransform: 'capitalize' }}>{s.status}</span>
                              {s.meetingLink && (
                                <a href={s.meetingLink} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm" style={{ gap: '0.375rem' }}>
                                  <Play size={14} /> Join Meeting
                                </a>
                              )}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                              <div className="avatar avatar-md">
                                {partner?.avatar ? <img src={partner.avatar} alt="" /> : partner?.username?.[0]?.toUpperCase()}
                              </div>
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <p style={{ fontWeight: 700, fontSize: '0.9375rem' }}>{partner?.username}</p>
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                                  {s.skillOffered} ↔ {s.skillWanted}
                                </p>
                              </div>
                              <button onClick={() => navigate('/chat')} className="btn btn-ghost btn-icon">
                                <MessageCircle size={18} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

              </div>
            )}

            {(currentTab === 'swaps' || currentTab === 'learning' || currentTab === 'teaching') && (
              <div className="card" style={{ padding: '1.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem', textTransform: 'capitalize' }}>{currentTab} Swaps</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {swaps.length === 0 ? (
                    <p style={{ color: 'var(--text-tertiary)', textAlign: 'center', padding: '2rem' }}>No swaps found for this view.</p>
                  ) : (
                    swaps.map(s => {
                      const isSender = s.sender?._id === user?.id;
                      const partner = isSender ? s.receiver : s.sender;
                      return (
                        <div key={s._id} style={{
                          padding: '1rem', borderRadius: 'var(--radius-md)',
                          background: 'var(--bg-secondary)', border: '1px solid var(--border-primary)',
                          display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
                            <div className="avatar avatar-md">
                              {partner?.avatar ? <img src={partner.avatar} alt="" /> : partner?.username?.[0]?.toUpperCase()}
                            </div>
                            <div>
                              <p style={{ fontWeight: 700, fontSize: '0.9375rem' }}>{partner?.username}</p>
                              <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                                Offered: <strong>{s.skillOffered}</strong> • Wanted: <strong>{s.skillWanted}</strong>
                              </p>
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <span className={`badge ${s.status === 'accepted' ? 'badge-success' : s.status === 'pending' ? 'badge-warning' : 'badge-primary'}`}>
                              {s.status}
                            </span>
                            <button onClick={() => navigate('/chat')} className="btn btn-secondary btn-sm">Chat</button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default DashboardPage;
