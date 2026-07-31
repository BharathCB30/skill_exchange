import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare, ThumbsUp, Plus, Search, Tag, Users, Calendar,
  CheckCircle2, X, Send
} from 'lucide-react';
import Navbar from '../../../shared/components/Navbar';
import Footer from '../../../shared/components/Footer';
import useAuthStore from '../../../stores/authStore';
import api from '../../../shared/api/axios';
import toast from 'react-hot-toast';

const CommunityPage = () => {
  const { user, isAuthenticated } = useAuthStore();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);

  // Form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Programming');
  const [type, setType] = useState('discussion');
  const [posting, setPosting] = useState(false);

  // Comment state
  const [activeCommentPost, setActiveCommentPost] = useState(null);
  const [commentText, setCommentText] = useState('');

  useEffect(() => {
    fetchPosts();
  }, [filterType]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const params = filterType !== 'all' ? { type: filterType } : {};
      const res = await api.get('/community', { params });
      setPosts(res.data || []);
    } catch {
      toast.error('Failed to load community posts');
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!title || !content) return toast.error('Please fill all fields');

    setPosting(true);
    try {
      const res = await api.post('/community', { title, content, category, type });
      setPosts([res.data, ...posts]);
      toast.success('Post published! +15 XP');
      setModalOpen(false);
      setTitle(''); setContent('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post');
    } finally {
      setPosting(false);
    }
  };

  const handleUpvote = async (postId) => {
    if (!isAuthenticated) return (window.location.href = '/login');
    try {
      const res = await api.post(`/community/${postId}/upvote`);
      setPosts(posts.map(p => {
        if (p._id === postId) {
          const upvotes = res.data.isUpvoted ? [...p.upvotes, user.id] : p.upvotes.filter(id => id !== user.id);
          return { ...p, upvotes };
        }
        return p;
      }));
    } catch {
      toast.error('Failed to upvote');
    }
  };

  const handleAddComment = async (postId) => {
    if (!commentText.trim()) return;
    try {
      const res = await api.post(`/community/${postId}/comment`, { text: commentText });
      setPosts(posts.map(p => p._id === postId ? { ...p, comments: res.data } : p));
      setCommentText('');
    } catch {
      toast.error('Failed to add comment');
    }
  };

  return (
    <div className="page-wrapper">
      <Navbar />
      <div style={{ background: 'var(--bg-primary)', flex: 1, padding: '3rem 1.5rem' }}>
        <div className="container" style={{ maxWidth: 900 }}>

          {/* Header */}
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
            <div>
              <h1 style={{ fontSize: '2rem', fontWeight: 900, fontFamily: 'var(--font-display)' }}>
                Community Hub & Forums
              </h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
                Join discussions, ask questions, find skill clubs and events
              </p>
            </div>

            <button onClick={() => setModalOpen(true)} className="btn btn-gradient">
              <Plus size={16} /> Create Post
            </button>
          </div>

          {/* Filter Tabs */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.75rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
            {[
              { id: 'all', label: 'All Discussions' },
              { id: 'discussion', label: 'Discussions' },
              { id: 'question', label: 'Q&A' },
              { id: 'club', label: 'Skill Clubs' },
              { id: 'event', label: 'Workshops & Events' },
            ].map(t => (
              <button
                key={t.id}
                onClick={() => setFilterType(t.id)}
                className={`btn ${filterType === t.id ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                style={{ borderRadius: 'var(--radius-full)' }}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Posts Feed */}
          {loading ? (
            <p style={{ textAlign: 'center', color: 'var(--text-tertiary)', padding: '3rem' }}>Loading community feed...</p>
          ) : posts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--text-tertiary)' }}>
              <MessageSquare size={40} style={{ margin: '0 auto 0.5rem', opacity: 0.3 }} />
              <p>No posts in this category yet. Be the first to start a conversation!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {posts.map(p => {
                const isUpvoted = p.upvotes?.includes(user?.id);
                return (
                  <div key={p._id} className="card" style={{ padding: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.875rem' }}>
                      <div className="avatar avatar-md">
                        {p.author?.avatar ? <img src={p.author.avatar} alt="" /> : p.author?.username?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p style={{ fontWeight: 700, fontSize: '0.9375rem' }}>{p.author?.username}</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                          {p.category} • {new Date(p.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <span className="badge badge-primary" style={{ marginLeft: 'auto', textTransform: 'capitalize' }}>{p.type}</span>
                    </div>

                    <h3 style={{ fontSize: '1.125rem', fontWeight: 800, marginBottom: '0.5rem' }}>{p.title}</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1rem' }}>{p.content}</p>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', borderTop: '1px solid var(--border-primary)', paddingTop: '0.875rem' }}>
                      <button
                        onClick={() => handleUpvote(p._id)}
                        className={`btn ${isUpvoted ? 'btn-primary' : 'btn-ghost'} btn-sm`}
                        style={{ gap: '0.375rem' }}
                      >
                        <ThumbsUp size={14} /> {p.upvotes?.length || 0} Upvotes
                      </button>

                      <button
                        onClick={() => setActiveCommentPost(activeCommentPost === p._id ? null : p._id)}
                        className="btn btn-ghost btn-sm" style={{ gap: '0.375rem' }}
                      >
                        <MessageSquare size={14} /> {p.comments?.length || 0} Comments
                      </button>
                    </div>

                    {/* Comments drawer */}
                    {activeCommentPost === p._id && (
                      <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px dashed var(--border-primary)' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                          <input
                            type="text" className="input" placeholder="Write a comment..."
                            value={commentText} onChange={e => setCommentText(e.target.value)}
                            style={{ height: 36, fontSize: '0.8125rem' }}
                          />
                          <button onClick={() => handleAddComment(p._id)} className="btn btn-primary btn-sm">Reply</button>
                        </div>
                        {p.comments?.map((c, idx) => (
                          <div key={idx} style={{ padding: '0.5rem 0', fontSize: '0.8125rem', borderBottom: '1px solid var(--border-secondary)' }}>
                            <strong>{c.author?.username}:</strong> {c.text}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

        </div>
      </div>

      {/* Create Post Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="overlay" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1.5rem' }}>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              style={{
                width: '100%', maxWidth: 520, background: 'var(--bg-elevated)',
                border: '1px solid var(--border-primary)', borderRadius: 'var(--radius-xl)',
                padding: '2rem', boxShadow: 'var(--shadow-xl)', position: 'relative'
              }}
            >
              <button onClick={() => setModalOpen(false)} style={{ position: 'absolute', top: 20, right: 20, background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }}>
                <X size={20} />
              </button>

              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>Create Community Post</h2>

              <form onSubmit={handleCreatePost} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div className="input-group">
                  <label className="input-label">Title</label>
                  <input type="text" className="input" placeholder="e.g. Best resources for learning Next.js 14?" value={title} onChange={e => setTitle(e.target.value)} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="input-group">
                    <label className="input-label">Category</label>
                    <select className="input" value={category} onChange={e => setCategory(e.target.value)}>
                      <option value="Programming">Programming</option>
                      <option value="Design">Design</option>
                      <option value="Music">Music</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Languages">Languages</option>
                    </select>
                  </div>

                  <div className="input-group">
                    <label className="input-label">Post Type</label>
                    <select className="input" value={type} onChange={e => setType(e.target.value)}>
                      <option value="discussion">Discussion</option>
                      <option value="question">Question / Q&A</option>
                      <option value="club">Skill Club</option>
                      <option value="event">Workshop / Event</option>
                    </select>
                  </div>
                </div>

                <div className="input-group">
                  <label className="input-label">Content</label>
                  <textarea className="input" rows={5} placeholder="Write your post content here..." value={content} onChange={e => setContent(e.target.value)} />
                </div>

                <button type="submit" disabled={posting} className="btn btn-gradient btn-lg">
                  {posting ? 'Publishing...' : 'Publish Post'}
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

export default CommunityPage;
