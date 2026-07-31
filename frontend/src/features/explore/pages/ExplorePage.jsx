import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Star, MapPin, Repeat, ArrowRight, X, Users, BookOpen } from 'lucide-react';
import Navbar from '../../../shared/components/Navbar';
import Footer from '../../../shared/components/Footer';
import useAuthStore from '../../../stores/authStore';
import api from '../../../shared/api/axios';
import toast from 'react-hot-toast';

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };

const ExplorePage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState({ experience: '', skill: '' });
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user: currentUser, isAuthenticated } = useAuthStore();

  // Swap Request Modal State
  const [selectedUser, setSelectedUser] = useState(null);
  const [skillOffered, setSkillOffered] = useState('');
  const [skillWanted, setSkillWanted] = useState('');
  const [message, setMessage] = useState('');
  const [sendingSwap, setSendingSwap] = useState(false);

  useEffect(() => {
    const urlSearch = searchParams.get('search') || searchParams.get('skill') || '';
    if (urlSearch) setSearchQuery(urlSearch);
    fetchUsers(urlSearch);
  }, [searchParams]);

  const fetchUsers = async (search = '') => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (filters.experience) params.experience = filters.experience;
      if (filters.skill) params.skill = filters.skill;
      const res = await api.get('/users', { params });
      setUsers(res.data.users || res.data || []);
    } catch {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchUsers(searchQuery);
  };

  const handleOpenSwapModal = (targetUser, e) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.error('Please log in to request a skill swap');
      return navigate('/login');
    }
    if (currentUser?.id === targetUser._id) {
      return toast.error('Cannot request a swap with yourself');
    }
    setSelectedUser(targetUser);
    setSkillWanted(targetUser.skillsOffered?.[0] || '');
    setSkillOffered(currentUser?.skillsOffered?.[0] || '');
  };

  const handleSendSwap = async (e) => {
    e.preventDefault();
    if (!selectedUser) return;
    if (!skillOffered.trim() || !skillWanted.trim()) {
      return toast.error('Please specify both the skill offered and skill wanted');
    }

    setSendingSwap(true);
    try {
      const res = await api.post('/swaps/request', {
        receiverId: selectedUser._id,
        skillOffered: skillOffered.trim(),
        skillWanted: skillWanted.trim(),
        message: message.trim(),
      });
      toast.success(res.data?.message || 'Swap request sent successfully!');
      setSelectedUser(null);
      setMessage('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send request');
    } finally {
      setSendingSwap(false);
    }
  };

  const SkeletonCard = () => (
    <div className="card" style={{ padding: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
        <div className="skeleton skeleton-avatar" />
        <div style={{ flex: 1 }}><div className="skeleton skeleton-text" style={{ width: '60%' }} /><div className="skeleton skeleton-text" style={{ width: '40%' }} /></div>
      </div>
      <div className="skeleton skeleton-text" /><div className="skeleton skeleton-text" style={{ width: '80%' }} />
    </div>
  );

  return (
    <div className="page-wrapper">
      <Navbar />
      <div style={{ background: 'var(--bg-primary)', flex: 1 }}>
        {/* Search Header */}
        <div style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-primary)', padding: '2rem 0' }}>
          <div className="container">
            <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem', fontFamily: 'var(--font-display)' }}>
              Explore Skills & Mentors
            </h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              Find the perfect learning partner from our community
            </p>
            <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.75rem', maxWidth: 640 }}>
              <div style={{ flex: 1, position: 'relative' }}>
                <Search size={18} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
                <input
                  type="text" className="input" placeholder="Search skills, mentors..."
                  value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                  style={{ paddingLeft: 42 }}
                />
              </div>
              <button type="submit" className="btn btn-primary">Search</button>
              <button type="button" onClick={() => setFilterOpen(!filterOpen)} className="btn btn-secondary">
                <Filter size={16} /> Filters
              </button>
            </form>

            {/* Filters */}
            {filterOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                style={{ marginTop: '1rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}
              >
                <select
                  className="input" style={{ width: 'auto', minWidth: 160 }}
                  value={filters.experience}
                  onChange={e => setFilters(f => ({ ...f, experience: e.target.value }))}
                >
                  <option value="">All Levels</option>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                  <option value="expert">Expert</option>
                </select>
                <button onClick={() => fetchUsers(searchQuery)} className="btn btn-primary btn-sm">Apply</button>
                <button onClick={() => { setFilters({ experience: '', skill: '' }); fetchUsers(''); }} className="btn btn-ghost btn-sm">Clear</button>
              </motion.div>
            )}
          </div>
        </div>

        {/* Results */}
        <div className="container" style={{ padding: '2rem 1.5rem' }}>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)', marginBottom: '1.5rem' }}>
            {loading ? 'Loading...' : `${users.length} mentor${users.length !== 1 ? 's' : ''} found`}
          </p>

          {loading ? (
            <div className="grid-auto-fill">{Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}</div>
          ) : users.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '5rem 2rem' }}>
              <Users size={48} style={{ color: 'var(--text-tertiary)', margin: '0 auto 1rem', opacity: 0.3 }} />
              <h3 style={{ fontWeight: 700, marginBottom: '0.5rem' }}>No mentors found</h3>
              <p style={{ color: 'var(--text-secondary)' }}>Try adjusting your search or filters</p>
            </div>
          ) : (
            <div className="grid-auto-fill">
              {users.map((u, i) => (
                <motion.div
                  key={u._id}
                  initial="hidden" animate="visible" variants={fadeUp}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => navigate(`/user/${u._id}`)}
                  className="card card-hover"
                  style={{ cursor: 'pointer', padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', marginBottom: '1rem' }}>
                      <div className="avatar avatar-lg" style={{ fontSize: '1.125rem' }}>
                        {u.avatar ? <img src={u.avatar} alt={u.username} /> : u.username?.[0]?.toUpperCase()}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <h3 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.125rem' }}>{u.username}</h3>
                        <p style={{ fontSize: '0.8125rem', color: 'var(--text-tertiary)' }}>{u.title || 'Member'}</p>
                      </div>
                      {u.rating?.average > 0 && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <Star size={14} fill="#f59e0b" color="#f59e0b" />
                          <span style={{ fontSize: '0.8125rem', fontWeight: 700 }}>{u.rating.average.toFixed(1)}</span>
                        </div>
                      )}
                    </div>

                    {u.bio && (
                      <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '1rem', lineHeight: 1.6, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {u.bio}
                      </p>
                    )}

                    {u.skillsOffered?.length > 0 && (
                      <div style={{ marginBottom: '0.5rem' }}>
                        <p style={{ fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.375rem' }}>Teaches</p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
                          {u.skillsOffered.slice(0, 4).map(s => (
                            <span key={s} className="badge badge-primary" style={{ fontSize: '0.6875rem' }}>{s}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div style={{ marginTop: '1.25rem', paddingTop: '0.875rem', borderTop: '1px solid var(--border-primary)' }}>
                    {currentUser?.id !== u._id && (
                      <button
                        onClick={(e) => handleOpenSwapModal(u, e)}
                        className="btn btn-gradient btn-sm"
                        style={{ width: '100%' }}
                      >
                        <Repeat size={14} /> Request Swap
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Swap Request Modal */}
      <AnimatePresence>
        {selectedUser && (
          <div className="overlay" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1.5rem' }}>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              style={{
                width: '100%', maxWidth: 480, background: 'var(--bg-elevated)',
                border: '1px solid var(--border-primary)', borderRadius: 'var(--radius-xl)',
                padding: '2rem', boxShadow: 'var(--shadow-xl)', position: 'relative'
              }}
            >
              <button onClick={() => setSelectedUser(null)} style={{ position: 'absolute', top: 20, right: 20, background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }}>
                <X size={20} />
              </button>

              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem', fontFamily: 'var(--font-display)' }}>
                Request Skill Swap
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
                Exchange skills with <strong>{selectedUser.username}</strong>
              </p>

              <form onSubmit={handleSendSwap} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div className="input-group">
                  <label className="input-label">Skill You Want to Learn (from {selectedUser.username})</label>
                  {selectedUser.skillsOffered?.length > 0 ? (
                    <select className="input" value={skillWanted} onChange={e => setSkillWanted(e.target.value)}>
                      {selectedUser.skillsOffered.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  ) : (
                    <input
                      type="text" className="input" placeholder="e.g. Python, React..."
                      value={skillWanted} onChange={e => setSkillWanted(e.target.value)}
                    />
                  )}
                </div>

                <div className="input-group">
                  <label className="input-label">Skill You Offer (to {selectedUser.username})</label>
                  {currentUser?.skillsOffered?.length > 0 ? (
                    <select className="input" value={skillOffered} onChange={e => setSkillOffered(e.target.value)}>
                      {currentUser.skillsOffered.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  ) : (
                    <input
                      type="text" className="input" placeholder="e.g. React, UI Design..."
                      value={skillOffered} onChange={e => setSkillOffered(e.target.value)}
                    />
                  )}
                </div>

                <div className="input-group">
                  <label className="input-label">Intro Message (Optional)</label>
                  <textarea
                    className="input" rows={3} placeholder="Hi! I'd love to swap React knowledge for Python..."
                    value={message} onChange={e => setMessage(e.target.value)}
                  />
                </div>

                <button type="submit" disabled={sendingSwap} className="btn btn-gradient btn-lg" style={{ marginTop: '0.5rem' }}>
                  {sendingSwap ? 'Sending...' : 'Send Swap Request'} <ArrowRight size={16} />
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
};

export default ExplorePage;
