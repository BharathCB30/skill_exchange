import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, MapPin, Mail, Award, Star, CheckCircle2, MessageCircle,
  Repeat, ArrowRight, X, Shield, Globe
} from 'lucide-react';
import Navbar from '../../../shared/components/Navbar';
import Footer from '../../../shared/components/Footer';
import useAuthStore from '../../../stores/authStore';
import api from '../../../shared/api/axios';
import toast from 'react-hot-toast';

const PublicProfilePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser, isAuthenticated } = useAuthStore();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);

  // Swap Modal state
  const [swapModalOpen, setSwapModalOpen] = useState(false);
  const [skillOffered, setSkillOffered] = useState('');
  const [skillWanted, setSkillWanted] = useState('');
  const [message, setMessage] = useState('');
  const [sendingSwap, setSendingSwap] = useState(false);

  useEffect(() => {
    fetchUserProfile();
  }, [id]);

  const fetchUserProfile = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/users/${id}`);
      setUser(res.data);
      if (res.data.skillsOffered?.length > 0) {
        setSkillWanted(res.data.skillsOffered[0]);
      }
      if (currentUser?.skillsOffered?.length > 0) {
        setSkillOffered(currentUser.skillsOffered[0]);
      }
    } catch {
      toast.error('User not found');
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    if (!isAuthenticated) {
      toast.error('Please log in to follow mentors');
      return navigate('/login');
    }
    try {
      const res = await api.post(`/users/${id}/follow`);
      setIsFollowing(res.data.isFollowing);
      toast.success(res.data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const handleOpenSwapModal = () => {
    if (!isAuthenticated) {
      toast.error('Please log in to send a swap request');
      return navigate('/login');
    }
    if (currentUser?.id === id) {
      return toast.error('Cannot request a swap with yourself');
    }
    setSwapModalOpen(true);
  };

  const handleSendSwap = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) return navigate('/login');
    if (!skillOffered.trim() || !skillWanted.trim()) {
      return toast.error('Please specify both the skill offered and skill wanted');
    }

    setSendingSwap(true);
    try {
      const res = await api.post('/swaps/request', {
        receiverId: id,
        skillOffered: skillOffered.trim(),
        skillWanted: skillWanted.trim(),
        message: message.trim(),
      });
      toast.success(res.data?.message || 'Swap request sent successfully!');
      setSwapModalOpen(false);
      setMessage('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send request');
    } finally {
      setSendingSwap(false);
    }
  };

  if (loading) {
    return (
      <div className="page-wrapper">
        <Navbar />
        <div style={{ padding: '5rem 0', textAlign: 'center', flex: 1 }}>
          <div style={{ width: 48, height: 48, border: '3px solid var(--border-primary)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 1rem' }} />
          <p style={{ color: 'var(--text-tertiary)' }}>Loading profile...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="page-wrapper">
      <Navbar />
      <div style={{ background: 'var(--bg-primary)', flex: 1, padding: '2rem 1.5rem' }}>
        <div className="container" style={{ maxWidth: 900 }}>

          {/* Profile Banner & Header */}
          <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: '2rem' }}>
            <div style={{ height: 180, background: 'var(--gradient-hero)', position: 'relative' }}>
              <div style={{ position: 'absolute', inset: 0, backgroundImage: 'var(--gradient-mesh)', opacity: 0.5 }} />
            </div>

            <div style={{ padding: '0 2rem 2rem', position: 'relative', marginTop: -50 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1.5rem', marginBottom: '1.5rem' }}>
                <div className="avatar avatar-2xl" style={{ border: '4px solid var(--bg-elevated)', boxShadow: 'var(--shadow-md)' }}>
                  {user.avatar ? <img src={user.avatar} alt={user.username} /> : user.username?.[0]?.toUpperCase()}
                </div>

                {currentUser?.id !== id && (
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button onClick={handleFollow} className={`btn ${isFollowing ? 'btn-secondary' : 'btn-ghost'}`}>
                      {isFollowing ? 'Following' : 'Follow'}
                    </button>
                    <button onClick={handleOpenSwapModal} className="btn btn-gradient">
                      <Repeat size={16} /> Request Swap
                    </button>
                  </div>
                )}
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                  <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>{user.username}</h1>
                  {user.isVerified && <CheckCircle2 size={18} color="var(--primary)" />}
                </div>
                <p style={{ fontSize: '1rem', color: 'var(--text-secondary)', fontWeight: 500, marginBottom: '0.75rem' }}>
                  {user.title || 'Member'}
                </p>
                {user.bio && <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', lineHeight: 1.6, maxWidth: 650, marginBottom: '1rem' }}>{user.bio}</p>}

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', color: 'var(--text-tertiary)', fontSize: '0.8125rem' }}>
                  {user.location && <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}><MapPin size={14} />{user.location}</div>}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}><Award size={14} />Level {user.level || 1} ({user.xp || 0} XP)</div>
                  {user.rating?.average > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Star size={14} fill="#f59e0b" color="#f59e0b" />
                      <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{user.rating.average.toFixed(1)}</span> ({user.rating.count} reviews)
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Skills Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem' }}>
            <div className="card" style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 800, marginBottom: '1rem' }}>Skills Can Teach</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {user.skillsOffered?.map(s => (
                  <span key={s} className="badge badge-primary" style={{ padding: '0.5rem 0.875rem', fontSize: '0.8125rem' }}>{s}</span>
                ))}
                {!user.skillsOffered?.length && <p style={{ color: 'var(--text-tertiary)', fontSize: '0.875rem' }}>None listed.</p>}
              </div>
            </div>

            <div className="card" style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 800, marginBottom: '1rem' }}>Skills Wants to Learn</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {user.skillsWanted?.map(s => (
                  <span key={s} className="badge badge-info" style={{ padding: '0.5rem 0.875rem', fontSize: '0.8125rem' }}>{s}</span>
                ))}
                {!user.skillsWanted?.length && <p style={{ color: 'var(--text-tertiary)', fontSize: '0.875rem' }}>None listed.</p>}
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Swap Request Modal */}
      <AnimatePresence>
        {swapModalOpen && (
          <div className="overlay" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1.5rem' }}>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              style={{
                width: '100%', maxWidth: 480, background: 'var(--bg-elevated)',
                border: '1px solid var(--border-primary)', borderRadius: 'var(--radius-xl)',
                padding: '2rem', boxShadow: 'var(--shadow-xl)', position: 'relative'
              }}
            >
              <button onClick={() => setSwapModalOpen(false)} style={{ position: 'absolute', top: 20, right: 20, background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }}>
                <X size={20} />
              </button>

              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem', fontFamily: 'var(--font-display)' }}>
                Request Skill Swap
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
                Exchange skills with <strong>{user.username}</strong>
              </p>

              <form onSubmit={handleSendSwap} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div className="input-group">
                  <label className="input-label">Skill You Want to Learn (from {user.username})</label>
                  {user.skillsOffered?.length > 0 ? (
                    <select className="input" value={skillWanted} onChange={e => setSkillWanted(e.target.value)}>
                      {user.skillsOffered.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  ) : (
                    <input
                      type="text" className="input" placeholder="e.g. Python, React..."
                      value={skillWanted} onChange={e => setSkillWanted(e.target.value)}
                    />
                  )}
                </div>

                <div className="input-group">
                  <label className="input-label">Skill You Offer (to {user.username})</label>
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

export default PublicProfilePage;
