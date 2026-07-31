import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, User, Zap, ArrowRight, Globe, Code, Plus, X, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuthStore from '../../../stores/authStore';
import api, { API_URL } from '../../../shared/api/axios';

const RegisterPage = () => {
  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [skillsOffered, setSkillsOffered] = useState([]);
  const [skillsWanted, setSkillsWanted] = useState([]);
  const [skillInput, setSkillInput] = useState({ offered: '', wanted: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const update = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const addSkill = (type) => {
    const val = skillInput[type].trim();
    if (!val) return;
    if (type === 'offered') {
      if (!skillsOffered.includes(val)) setSkillsOffered([...skillsOffered, val]);
    } else {
      if (!skillsWanted.includes(val)) setSkillsWanted([...skillsWanted, val]);
    }
    setSkillInput(s => ({ ...s, [type]: '' }));
  };

  const removeSkill = (type, skill) => {
    if (type === 'offered') setSkillsOffered(s => s.filter(x => x !== skill));
    else setSkillsWanted(s => s.filter(x => x !== skill));
  };

  const submitRegistration = async () => {
    if (!form.username.trim() || !form.email.trim() || !form.password) {
      return toast.error('Please fill in all required fields');
    }
    if (form.password.length < 6) {
      return toast.error('Password must be at least 6 characters');
    }
    if (form.password !== form.confirmPassword) {
      return toast.error('Passwords do not match');
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/register', {
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
        skillsOffered,
        skillsWanted,
      });

      if (res.data?.token && res.data?.user) {
        setAuth(res.data.user, res.data.token, res.data.refreshToken);
        toast.success('Welcome to SkillExchange! Account created.');
        navigate('/dashboard');
      } else {
        toast.success('Registration successful! Please log in.');
        navigate('/login');
      }
    } catch (err) {
      console.error('Registration API error:', err);
      const msg = err.response?.data?.message || err.message || 'Registration failed';
      if (msg.toLowerCase().includes('already exists')) {
        toast((t) => (
          <span>
            Account exists! <Link to="/login" onClick={() => toast.dismiss(t.id)} style={{ color: '#6366f1', fontWeight: 700, textDecoration: 'underline' }}>Click here to Log In</Link>
          </span>
        ), { duration: 5000 });
      } else {
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (step === 1) {
      if (!form.username.trim() || !form.email.trim() || !form.password) {
        return toast.error('Please fill in all fields');
      }
      if (form.password.length < 6) {
        return toast.error('Password must be at least 6 characters');
      }
      if (form.password !== form.confirmPassword) {
        return toast.error('Passwords do not match');
      }
      // Move to step 2 to add skills
      setStep(2);
      return;
    }

    await submitRegistration();
  };

  const SkillTags = ({ skills, type }) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: skills.length ? '0.75rem' : 0 }}>
      {skills.map(s => (
        <span key={s} className={`badge ${type === 'offered' ? 'badge-primary' : 'badge-info'}`} style={{
          display: 'flex', alignItems: 'center', gap: '0.25rem', padding: '0.375rem 0.625rem',
        }}>
          {s}
          <button type="button" onClick={() => removeSkill(type, s)} style={{ background: 'none', border: 'none', padding: 0, color: 'inherit', display: 'flex', cursor: 'pointer' }}>
            <X size={12} />
          </button>
        </span>
      ))}
    </div>
  );

  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      background: 'var(--gradient-hero)', position: 'relative', overflow: 'hidden',
    }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'var(--gradient-mesh)', opacity: 0.5 }} />
      <div className="animate-blob" style={{
        position: 'absolute', bottom: '20%', left: '10%',
        width: 300, height: 300, borderRadius: '50%',
        background: 'rgba(139, 92, 246, 0.08)', filter: 'blur(80px)',
      }} />

      {/* Left branding */}
      <div style={{ flex: 1, display: 'none', alignItems: 'center', justifyContent: 'center', position: 'relative', zIndex: 1 }} className="hidden lg:flex">
        <div style={{ textAlign: 'center', maxWidth: 420 }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.625rem', marginBottom: '2rem' }}>
            <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-md)', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={24} color="white" fill="white" />
            </div>
            <span style={{ fontSize: '2rem', fontWeight: 900, color: 'white', fontFamily: 'var(--font-display)' }}>SkillExchange</span>
          </Link>
          <h2 style={{ fontSize: '2.25rem', fontWeight: 900, color: 'white', marginBottom: '1rem', lineHeight: 1.15, fontFamily: 'var(--font-display)' }}>
            Start your learning journey today
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '1.0625rem', lineHeight: 1.7 }}>
            Join thousands of learners exchanging skills for free. No credit card required.
          </p>
        </div>
      </div>

      {/* Form Container */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', position: 'relative', zIndex: 1 }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={{
            width: '100%', maxWidth: 480, padding: '2.5rem',
            background: 'var(--glass-bg)', backdropFilter: 'blur(24px)',
            border: '1px solid var(--glass-border)',
            borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-xl)',
          }}
        >
          <div className="lg:hidden" style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-md)', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Zap size={18} color="white" fill="white" />
              </div>
              <span style={{ fontSize: '1.35rem', fontWeight: 800 }} className="text-gradient">SkillExchange</span>
            </Link>
          </div>

          {/* Step indicator */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem' }}>
            {[1, 2].map(s => (
              <div key={s} style={{
                flex: 1, height: 4, borderRadius: 'var(--radius-full)',
                background: step >= s ? 'var(--primary)' : 'var(--border-primary)',
                transition: 'background var(--transition-base)',
              }} />
            ))}
          </div>

          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.375rem', fontFamily: 'var(--font-display)' }}>
            {step === 1 ? 'Create Account' : 'Add Your Skills (Optional)'}
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '0.9375rem' }}>
            {step === 1 ? (
              <>Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign in</Link></>
            ) : 'Tell us what you teach & want to learn (or skip to finish)'}
          </p>

          {step === 1 && (
            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.75rem' }}>
              <button type="button" onClick={() => window.location.href = `${API_URL}/api/auth/google`} className="btn btn-secondary" style={{ flex: 1, borderRadius: 'var(--radius-md)', padding: '0.75rem' }}>
                <Globe size={18} /> Google
              </button>
              <button type="button" onClick={() => window.location.href = `${API_URL}/api/auth/github`} className="btn btn-secondary" style={{ flex: 1, borderRadius: 'var(--radius-md)', padding: '0.75rem' }}>
                <Code size={18} /> GitHub
              </button>
            </div>
          )}

          {step === 1 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.75rem' }}>
              <div style={{ flex: 1, height: 1, background: 'var(--border-primary)' }} />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 500 }}>OR</span>
              <div style={{ flex: 1, height: 1, background: 'var(--border-primary)' }} />
            </div>
          )}

          <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
            {step === 1 ? (
              <>
                <div className="input-group">
                  <label className="input-label">Full Name</label>
                  <div style={{ position: 'relative' }}>
                    <User size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
                    <input type="text" className="input" placeholder="John Doe" value={form.username} onChange={e => update('username', e.target.value)} style={{ paddingLeft: 42 }} required />
                  </div>
                </div>
                <div className="input-group">
                  <label className="input-label">Email</label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
                    <input type="email" className="input" placeholder="your@email.com" value={form.email} onChange={e => update('email', e.target.value)} style={{ paddingLeft: 42 }} required />
                  </div>
                </div>
                <div className="input-group">
                  <label className="input-label">Password</label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
                    <input type={showPw ? 'text' : 'password'} className="input" placeholder="Min. 6 characters" value={form.password} onChange={e => update('password', e.target.value)} style={{ paddingLeft: 42, paddingRight: 42 }} required />
                    <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-tertiary)', padding: 0, cursor: 'pointer' }}>
                      {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <div className="input-group">
                  <label className="input-label">Confirm Password</label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
                    <input type="password" className="input" placeholder="Confirm password" value={form.confirmPassword} onChange={e => update('confirmPassword', e.target.value)} style={{ paddingLeft: 42 }} required />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="input-group">
                  <label className="input-label">Skills You Can Teach</label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                      type="text" className="input" placeholder="e.g. React, Python, Guitar..."
                      value={skillInput.offered}
                      onChange={e => setSkillInput(s => ({ ...s, offered: e.target.value }))}
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill('offered'); } }}
                    />
                    <button type="button" onClick={() => addSkill('offered')} className="btn btn-primary btn-icon" style={{ flexShrink: 0 }}>
                      <Plus size={18} />
                    </button>
                  </div>
                  <SkillTags skills={skillsOffered} type="offered" />
                </div>
                <div className="input-group">
                  <label className="input-label">Skills You Want to Learn</label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                      type="text" className="input" placeholder="e.g. UI Design, Machine Learning..."
                      value={skillInput.wanted}
                      onChange={e => setSkillInput(s => ({ ...s, wanted: e.target.value }))}
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill('wanted'); } }}
                    />
                    <button type="button" onClick={() => addSkill('wanted')} className="btn btn-primary btn-icon" style={{ flexShrink: 0 }}>
                      <Plus size={18} />
                    </button>
                  </div>
                  <SkillTags skills={skillsWanted} type="wanted" />
                </div>
              </>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
              {step === 1 ? (
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button
                    type="button"
                    onClick={submitRegistration}
                    disabled={loading}
                    className="btn btn-secondary btn-lg"
                    style={{ flex: 1, borderRadius: 'var(--radius-md)' }}
                  >
                    Quick Sign Up
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-gradient btn-lg"
                    style={{ flex: 1.2, borderRadius: 'var(--radius-md)' }}
                  >
                    Next: Add Skills <ArrowRight size={16} />
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button type="button" onClick={() => setStep(1)} className="btn btn-secondary btn-lg" style={{ borderRadius: 'var(--radius-md)' }}>
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={submitRegistration}
                    disabled={loading}
                    className="btn btn-gradient btn-lg"
                    style={{ flex: 1, borderRadius: 'var(--radius-md)' }}
                  >
                    {loading ? (
                      <span style={{ width: 20, height: 20, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite', display: 'inline-block' }} />
                    ) : (
                      <>Create Account <Sparkles size={16} /></>
                    )}
                  </button>
                </div>
              )}
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default RegisterPage;
