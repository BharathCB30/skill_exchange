import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Award, Zap, Star, Trophy, Flame, CheckCircle2, Download, Shield } from 'lucide-react';
import Navbar from '../../../shared/components/Navbar';
import Footer from '../../../shared/components/Footer';
import useAuthStore from '../../../stores/authStore';
import api from '../../../shared/api/axios';
import toast from 'react-hot-toast';

const LeaderboardPage = () => {
  const { user } = useAuthStore();
  const [topUsers, setTopUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users?limit=20');
      const sorted = (res.data.users || []).sort((a, b) => (b.xp || 0) - (a.xp || 0));
      setTopUsers(sorted);
    } catch {
      toast.error('Failed to load leaderboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      <Navbar />
      <div style={{ background: 'var(--bg-primary)', flex: 1, padding: '3rem 1.5rem' }}>
        <div className="container" style={{ maxWidth: 900 }}>

          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--gradient-cta)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
              <Trophy size={28} />
            </div>
            <h1 style={{ fontSize: '2.25rem', fontWeight: 900, marginBottom: '0.5rem', fontFamily: 'var(--font-display)' }}>
              Community Leaderboard & Badges
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
              Top mentors and skill exchangers ranked by XP and contributions
            </p>
          </div>

          {/* User Status Card */}
          <div className="card card-gradient" style={{ padding: '1.5rem', marginBottom: '2rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div className="avatar avatar-xl">
                {user?.avatar ? <img src={user.avatar} alt="" /> : user?.username?.[0]?.toUpperCase()}
              </div>
              <div>
                <p style={{ fontWeight: 800, fontSize: '1.125rem' }}>{user?.username}</p>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                  <span className="badge badge-primary">Level {user?.level || 1}</span>
                  <span className="badge badge-success">🔥 {user?.streak || 0} Day Streak</span>
                </div>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 600, uppercase: true }}>Total Experience</p>
              <p style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--primary)' }}>{user?.xp || 0} XP</p>
            </div>
          </div>

          {/* Leaderboard Table Card */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 800, marginBottom: '1.25rem' }}>Global XP Rankings</h3>

            {loading ? (
              <p style={{ textAlign: 'center', color: 'var(--text-tertiary)', padding: '2rem' }}>Loading leaderboard...</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {topUsers.map((u, i) => (
                  <div
                    key={u._id}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.875rem 1.25rem',
                      borderRadius: 'var(--radius-md)', background: u._id === user?.id ? 'var(--primary-surface)' : 'var(--bg-secondary)',
                      border: '1px solid var(--border-primary)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span style={{
                        width: 28, height: 28, borderRadius: '50%',
                        background: i === 0 ? '#f59e0b' : i === 1 ? '#94a3b8' : i === 2 ? '#b45309' : 'var(--bg-tertiary)',
                        color: i < 3 ? 'white' : 'var(--text-secondary)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.8125rem'
                      }}>
                        {i + 1}
                      </span>
                      <div className="avatar avatar-md">
                        {u.avatar ? <img src={u.avatar} alt="" /> : u.username?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p style={{ fontWeight: 700, fontSize: '0.9375rem' }}>{u.username}</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{u.title || 'Member'}</p>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span className="badge badge-primary">Lvl {u.level || 1}</span>
                      <span style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-primary)' }}>{u.xp || 0} XP</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
      <Footer />
    </div>
  );
};

export default LeaderboardPage;
