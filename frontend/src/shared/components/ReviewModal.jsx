import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, X, Send, Award, ThumbsUp } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const ReviewModal = ({ isOpen, onClose, swap, onSuccess }) => {
  const [rating, setRating] = useState(5);
  const [skillRating, setSkillRating] = useState(5);
  const [communicationRating, setCommunicationRating] = useState(5);
  const [punctualityRating, setPunctualityRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen || !swap) return null;

  const partner = swap.sender?._id === swap.currentUserId ? swap.receiver : swap.sender;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/reviews', {
        swapId: swap._id,
        revieweeId: partner?._id || partner,
        rating,
        skillRating,
        communicationRating,
        punctualityRating,
        comment,
        skillName: swap.skillWanted || 'Skill',
      });
      toast.success('Review submitted! +25 XP earned 🎉');
      onSuccess && onSuccess();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  const StarSelector = ({ value, onChange, label }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
      <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{label}</span>
      <div style={{ display: 'flex', gap: '0.25rem' }}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star} type="button" onClick={() => onChange(star)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}
          >
            <Star size={20} fill={star <= value ? '#f59e0b' : 'none'} color={star <= value ? '#f59e0b' : 'var(--text-tertiary)'} />
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <AnimatePresence>
      <div className="overlay" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 110, padding: '1.5rem' }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
          style={{
            width: '100%', maxWidth: 480, background: 'var(--bg-elevated)',
            border: '1px solid var(--border-primary)', borderRadius: 'var(--radius-xl)',
            padding: '2rem', boxShadow: 'var(--shadow-xl)', position: 'relative'
          }}
        >
          <button onClick={onClose} style={{ position: 'absolute', top: 20, right: 20, background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }}>
            <X size={20} />
          </button>

          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--primary-surface)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
              <Award size={28} />
            </div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'var(--font-display)' }}>
              Rate Your Swap Session
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
              How was your experience learning <strong>{swap.skillWanted}</strong> with <strong>{partner?.username || 'partner'}</strong>?
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <StarSelector label="Overall Rating" value={rating} onChange={setRating} />
            <StarSelector label="Skill Expertise" value={skillRating} onChange={setSkillRating} />
            <StarSelector label="Communication" value={communicationRating} onChange={setCommunicationRating} />
            <StarSelector label="Punctuality" value={punctualityRating} onChange={setPunctualityRating} />

            <div className="input-group" style={{ marginTop: '0.5rem' }}>
              <label className="input-label">Written Feedback</label>
              <textarea
                className="input" rows={3} placeholder="Share constructive feedback or what went great..."
                value={comment} onChange={e => setComment(e.target.value)}
              />
            </div>

            <button type="submit" disabled={submitting} className="btn btn-gradient btn-lg" style={{ marginTop: '0.5rem' }}>
              {submitting ? 'Submitting...' : 'Submit Review'} <Send size={16} />
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ReviewModal;
