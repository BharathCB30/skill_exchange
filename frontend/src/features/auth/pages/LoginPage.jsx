import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, Zap, ArrowRight, Globe, Code } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuthStore from '../../../stores/authStore';
import api, { API_URL } from '../../../shared/api/axios';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) return toast.error('Please fill all fields');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      setAuth(res.data.user, res.data.token, res.data.refreshToken);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = (provider) => {
    window.location.href = `${API_URL}/api/auth/${provider}`;
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      background: 'var(--gradient-hero)', position: 'relative', overflow: 'hidden',
    }}>
      {/* Background effects */}
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'var(--gradient-mesh)', opacity: 0.5 }} />
      <div className="animate-blob" style={{
        position: 'absolute', top: '20%', left: '5%',
        width: 350, height: 350, borderRadius: '50%',
        background: 'rgba(99, 102, 241, 0.08)', filter: 'blur(80px)',
      }} />
      <div className="animate-blob delay-500" style={{
        position: 'absolute', bottom: '10%', right: '10%',
        width: 300, height: 300, borderRadius: '50%',
        background: 'rgba(236, 72, 153, 0.06)', filter: 'blur(80px)',
      }} />

      {/* Left side — branding (desktop only) */}
      <div style={{
        flex: 1, display: 'none', alignItems: 'center', justifyContent: 'center',
        position: 'relative', zIndex: 1,
      }} className="hidden lg:flex">
        <div style={{ textAlign: 'center', maxWidth: 420 }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.625rem', marginBottom: '2rem' }}>
            <div style={{
              width: 48, height: 48, borderRadius: 'var(--radius-md)',
              background: 'var(--gradient-primary)', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
            }}>
              <Zap size={24} color="white" fill="white" />
            </div>
            <span style={{ fontSize: '2rem', fontWeight: 900, color: 'white', fontFamily: 'var(--font-display)' }}>SkillExchange</span>
          </Link>
          <h2 style={{ fontSize: '2.25rem', fontWeight: 900, color: 'white', marginBottom: '1rem', lineHeight: 1.15, fontFamily: 'var(--font-display)' }}>
            Welcome back to your learning journey
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '1.0625rem', lineHeight: 1.7 }}>
            Continue exchanging skills and growing together with the community.
          </p>
        </div>
      </div>

      {/* Right side — form */}
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '2rem', position: 'relative', zIndex: 1,
      }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={{
            width: '100%', maxWidth: 440, padding: '2.5rem',
            background: 'var(--glass-bg)', backdropFilter: 'blur(24px)',
            border: '1px solid var(--glass-border)',
            borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-xl)',
          }}
        >
          {/* Mobile logo */}
          <div className="lg:hidden" style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{
                width: 36, height: 36, borderRadius: 'var(--radius-md)',
                background: 'var(--gradient-primary)', display: 'flex',
                alignItems: 'center', justifyContent: 'center',
              }}>
                <Zap size={18} color="white" fill="white" />
              </div>
              <span style={{ fontSize: '1.35rem', fontWeight: 800 }} className="text-gradient">SkillExchange</span>
            </Link>
          </div>

          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.375rem', fontFamily: 'var(--font-display)' }}>
            Sign In
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '0.9375rem' }}>
            Don't have an account? <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign up</Link>
          </p>

          {/* OAuth Buttons */}
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.75rem' }}>
            <button
              onClick={() => handleOAuth('google')}
              className="btn btn-secondary"
              style={{ flex: 1, borderRadius: 'var(--radius-md)', padding: '0.75rem' }}
            >
              <Globe size={18} /> Google
            </button>
            <button
              onClick={() => handleOAuth('github')}
              className="btn btn-secondary"
              style={{ flex: 1, borderRadius: 'var(--radius-md)', padding: '0.75rem' }}
            >
              <Code size={18} /> GitHub
            </button>
          </div>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.75rem' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border-primary)' }} />
            <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 500 }}>OR</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border-primary)' }} />
          </div>

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="input-group">
              <label className="input-label">Email</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
                <input
                  type="email" className="input" placeholder="your@email.com"
                  value={email} onChange={(e) => setEmail(e.target.value)}
                  style={{ paddingLeft: 42 }}
                />
              </div>
            </div>

            <div className="input-group">
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <label className="input-label">Password</label>
              </div>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
                <input
                  type={showPw ? 'text' : 'password'} className="input"
                  placeholder="Enter your password"
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingLeft: 42, paddingRight: 42 }}
                />
                <button type="button" onClick={() => setShowPw(!showPw)} style={{
                  position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', color: 'var(--text-tertiary)', padding: 0,
                }}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit" className="btn btn-gradient btn-lg"
              disabled={loading}
              style={{ width: '100%', marginTop: '0.5rem', borderRadius: 'var(--radius-md)' }}
            >
              {loading ? (
                <span style={{ width: 20, height: 20, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite', display: 'inline-block' }} />
              ) : (
                <>Sign In <ArrowRight size={16} /></>
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginPage;
