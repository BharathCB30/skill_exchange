import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  User, Mail, MapPin, Phone, Globe,
  Camera, Edit3, Plus, X, Award, Star, CheckCircle2, Save, BookOpen
} from 'lucide-react';
import Navbar from '../../../shared/components/Navbar';
import Footer from '../../../shared/components/Footer';
import useAuthStore from '../../../stores/authStore';
import api from '../../../shared/api/axios';
import toast from 'react-hot-toast';

const ProfilePage = () => {
  const { user, updateUser, fetchProfile, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    username: '',
    title: '',
    bio: '',
    location: '',
    phone: '',
    experienceLevel: 'beginner',
    socialLinks: { github: '', linkedin: '', portfolio: '', twitter: '' },
  });

  const [skillsOffered, setSkillsOffered] = useState([]);
  const [skillsWanted, setSkillsWanted] = useState([]);
  const [newSkill, setNewSkill] = useState({ offered: '', wanted: '' });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');

  // Populate form from user store & fetch fresh profile from API
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (user) {
      populateUserData(user);
    }

    fetchProfile().then(data => {
      if (data) {
        populateUserData(data);
      }
    });
  }, [isAuthenticated]);

  const populateUserData = (data) => {
    setForm({
      username: data.username || '',
      title: data.title || '',
      bio: data.bio || '',
      location: data.location || '',
      phone: data.phone || '',
      experienceLevel: data.experienceLevel || 'beginner',
      socialLinks: {
        github: data.socialLinks?.github || '',
        linkedin: data.socialLinks?.linkedin || '',
        portfolio: data.socialLinks?.portfolio || '',
        twitter: data.socialLinks?.twitter || '',
      },
    });
    setSkillsOffered(data.skillsOffered || []);
    setSkillsWanted(data.skillsWanted || []);
    setAvatarPreview(data.avatar || '');
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const addSkill = (type) => {
    const val = newSkill[type].trim();
    if (!val) return;
    if (type === 'offered') {
      if (!skillsOffered.includes(val)) setSkillsOffered([...skillsOffered, val]);
    } else {
      if (!skillsWanted.includes(val)) setSkillsWanted([...skillsWanted, val]);
    }
    setNewSkill({ ...newSkill, [type]: '' });
  };

  const removeSkill = (type, skill) => {
    if (type === 'offered') setSkillsOffered(skillsOffered.filter(s => s !== skill));
    else setSkillsWanted(skillsWanted.filter(s => s !== skill));
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    setLoading(true);

    try {
      let res;
      if (avatarFile) {
        const formData = new FormData();
        formData.append('username', form.username || user?.username || 'Member');
        formData.append('title', form.title);
        formData.append('bio', form.bio);
        formData.append('location', form.location);
        formData.append('phone', form.phone);
        formData.append('experienceLevel', form.experienceLevel);
        formData.append('skillsOffered', JSON.stringify(skillsOffered));
        formData.append('skillsWanted', JSON.stringify(skillsWanted));
        formData.append('socialLinks', JSON.stringify(form.socialLinks));
        formData.append('avatarFile', avatarFile);

        res = await api.put('/users/profile', formData);
      } else {
        res = await api.put('/users/profile', {
          username: form.username || user?.username || 'Member',
          title: form.title,
          bio: form.bio,
          location: form.location,
          phone: form.phone,
          experienceLevel: form.experienceLevel,
          skillsOffered,
          skillsWanted,
          socialLinks: form.socialLinks,
        });
      }

      if (res.data?.user) {
        updateUser(res.data.user);
      }
      toast.success('Profile updated successfully!');
      setEditing(false);
    } catch (err) {
      console.error('Save profile error:', err);
      if (err.response?.status === 404) {
        toast.error('Session expired or user account not found. Please log in again.');
        logout();
        navigate('/login');
      } else {
        const errMsg = err.response?.data?.message || err.message || 'Failed to update profile';
        toast.error(errMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      <Navbar />
      <div style={{ background: 'var(--bg-primary)', flex: 1, padding: '2rem 1.5rem' }}>
        <div className="container" style={{ maxWidth: 900 }}>

          {/* Profile Header Card */}
          <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: '2rem' }}>
            {/* Cover Banner */}
            <div style={{
              height: 180, background: 'var(--gradient-primary)', position: 'relative',
            }}>
              <div style={{ position: 'absolute', inset: 0, backgroundImage: 'var(--gradient-mesh)', opacity: 0.5 }} />
            </div>

            {/* Main Info */}
            <div style={{ padding: '0 2rem 2rem', position: 'relative', marginTop: -50 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1.5rem', marginBottom: '1.5rem' }}>
                <div style={{ position: 'relative' }}>
                  <div className="avatar avatar-2xl" style={{ border: '4px solid var(--bg-elevated)', boxShadow: 'var(--shadow-md)' }}>
                    {avatarPreview ? <img src={avatarPreview} alt={user?.username} /> : user?.username?.[0]?.toUpperCase()}
                  </div>
                  {editing && (
                    <label style={{
                      position: 'absolute', bottom: 4, right: 4, width: 34, height: 34,
                      borderRadius: '50%', background: 'var(--primary)', color: 'white',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                      boxShadow: 'var(--shadow-sm)',
                    }}>
                      <Camera size={16} />
                      <input type="file" accept="image/*" onChange={handleAvatarChange} style={{ display: 'none' }} />
                    </label>
                  )}
                </div>

                <div>
                  {!editing ? (
                    <button onClick={() => setEditing(true)} className="btn btn-secondary">
                      <Edit3 size={16} /> Edit Profile
                    </button>
                  ) : (
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button onClick={() => setEditing(false)} className="btn btn-ghost">Cancel</button>
                      <button onClick={handleSave} disabled={loading} className="btn btn-primary">
                        <Save size={16} /> {loading ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {!editing ? (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                    <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>{user?.username}</h1>
                    {user?.isVerified && <CheckCircle2 size={18} color="var(--primary)" fill="var(--primary-surface)" />}
                  </div>
                  <p style={{ fontSize: '1rem', color: 'var(--text-secondary)', fontWeight: 500, marginBottom: '0.75rem' }}>
                    {user?.title || 'Skill Exchange Member'}
                  </p>
                  {user?.bio && <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', lineHeight: 1.6, maxWidth: 650, marginBottom: '1rem' }}>{user.bio}</p>}

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', color: 'var(--text-tertiary)', fontSize: '0.8125rem' }}>
                    {user?.location && <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}><MapPin size={14} />{user.location}</div>}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}><Mail size={14} />{user?.email}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}><Award size={14} />Level {user?.level || 1} ({user?.xp || 0} XP)</div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
                    <div className="input-group">
                      <label className="input-label">Full Name</label>
                      <input type="text" className="input" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} />
                    </div>
                    <div className="input-group">
                      <label className="input-label">Title / Headline</label>
                      <input type="text" className="input" placeholder="e.g. Full Stack Developer" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
                    </div>
                  </div>

                  <div className="input-group">
                    <label className="input-label">Bio</label>
                    <textarea className="input" rows={3} placeholder="Tell others about yourself..." value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                    <div className="input-group">
                      <label className="input-label">Location</label>
                      <input type="text" className="input" placeholder="e.g. San Francisco, CA" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} />
                    </div>
                    <div className="input-group">
                      <label className="input-label">Experience Level</label>
                      <select className="input" value={form.experienceLevel} onChange={e => setForm({ ...form, experienceLevel: e.target.value })}>
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                        <option value="expert">Expert</option>
                      </select>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Skills Section */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>

            {/* Skills Offered */}
            <div className="card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 800 }}>Skills I Can Teach</h3>
                <span className="badge badge-primary">{skillsOffered.length} Skills</span>
              </div>

              {editing && (
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                  <input
                    type="text" className="input" placeholder="Add skill (e.g. React)..."
                    value={newSkill.offered} onChange={e => setNewSkill({ ...newSkill, offered: e.target.value })}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill('offered'); } }}
                  />
                  <button type="button" onClick={() => addSkill('offered')} className="btn btn-primary btn-icon"><Plus size={18} /></button>
                </div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {skillsOffered.map(s => (
                  <span key={s} className="badge badge-primary" style={{ padding: '0.5rem 0.875rem', fontSize: '0.8125rem', gap: '0.375rem' }}>
                    {s}
                    {editing && <button type="button" onClick={() => removeSkill('offered', s)} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: 0 }}><X size={12} /></button>}
                  </span>
                ))}
                {skillsOffered.length === 0 && <p style={{ color: 'var(--text-tertiary)', fontSize: '0.875rem' }}>No teaching skills added yet.</p>}
              </div>
            </div>

            {/* Skills Wanted */}
            <div className="card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 800 }}>Skills I Want to Learn</h3>
                <span className="badge badge-info">{skillsWanted.length} Skills</span>
              </div>

              {editing && (
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                  <input
                    type="text" className="input" placeholder="Add skill (e.g. Python)..."
                    value={newSkill.wanted} onChange={e => setNewSkill({ ...newSkill, wanted: e.target.value })}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill('wanted'); } }}
                  />
                  <button type="button" onClick={() => addSkill('wanted')} className="btn btn-primary btn-icon"><Plus size={18} /></button>
                </div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {skillsWanted.map(s => (
                  <span key={s} className="badge badge-info" style={{ padding: '0.5rem 0.875rem', fontSize: '0.8125rem', gap: '0.375rem' }}>
                    {s}
                    {editing && <button type="button" onClick={() => removeSkill('wanted', s)} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: 0 }}><X size={12} /></button>}
                  </span>
                ))}
                {skillsWanted.length === 0 && <p style={{ color: 'var(--text-tertiary)', fontSize: '0.875rem' }}>No wanted skills added yet.</p>}
              </div>
            </div>

          </div>

        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ProfilePage;
