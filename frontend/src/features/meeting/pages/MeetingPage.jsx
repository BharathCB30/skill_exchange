import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Video, Mic, MicOff, VideoOff, PhoneOff, Clock, FileText, CheckCircle2,
  Share2, Award, Star, ArrowLeft
} from 'lucide-react';
import Navbar from '../../../shared/components/Navbar';
import Footer from '../../../shared/components/Footer';
import ReviewModal from '../../../shared/components/ReviewModal';
import api from '../../../shared/api/axios';
import toast from 'react-hot-toast';

const MeetingPage = () => {
  const { swapId } = useParams();
  const navigate = useNavigate();

  const [swap, setSwap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState('');
  const [seconds, setSeconds] = useState(0);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);

  useEffect(() => {
    fetchSwap();
  }, [swapId]);

  useEffect(() => {
    const timer = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchSwap = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/swaps/${swapId}`);
      setSwap(res.data);
      if (res.data.sessionNotes) setNotes(res.data.sessionNotes);
    } catch {
      toast.error('Session not found');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteSession = async () => {
    try {
      await api.put(`/swaps/status/${swapId}`, { status: 'completed' });
      toast.success('Session marked as completed! +100 XP');
      setReviewModalOpen(true);
    } catch {
      toast.error('Failed to complete session');
    }
  };

  const formatTimer = (totalSec) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="page-wrapper">
        <Navbar />
        <div style={{ padding: '5rem 0', textAlign: 'center', flex: 1 }}>
          <div style={{ width: 48, height: 48, border: '3px solid var(--border-primary)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 1rem' }} />
          <p style={{ color: 'var(--text-tertiary)' }}>Loading live session...</p>
        </div>
        <Footer />
      </div>
    );
  }

  const roomName = swap?.meetingRoomId || `skillexchange-${swapId?.slice(-6)}`;
  const jitsiUrl = `https://meet.jit.si/${roomName}#config.prejoinPageEnabled=false`;

  return (
    <div className="page-wrapper" style={{ background: '#0b0f1a', color: 'white' }}>
      <Navbar />

      <div style={{ flex: 1, padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Top Header Bar */}
        <div style={{
          display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem',
          padding: '1rem 1.5rem', background: '#111827', borderRadius: 'var(--radius-lg)', border: '1px solid #1e293b'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button onClick={() => navigate('/dashboard')} className="btn btn-ghost btn-sm" style={{ color: 'white' }}>
              <ArrowLeft size={16} /> Exit
            </button>
            <div>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'white' }}>
                {swap?.skillWanted} Exchange Session
              </h1>
              <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                Exchanging {swap?.skillOffered} for {swap?.skillWanted}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#1e293b', padding: '0.5rem 0.875rem', borderRadius: 'var(--radius-full)' }}>
              <Clock size={16} color="var(--primary-light)" />
              <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.9375rem' }}>{formatTimer(seconds)}</span>
            </div>

            <button onClick={handleCompleteSession} className="btn btn-gradient btn-sm">
              <CheckCircle2 size={16} /> Complete Session
            </button>
          </div>
        </div>

        {/* Main Grid: Video Frame + Notes Sidebar */}
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>

          {/* Embedded Video Meeting Container */}
          <div style={{
            background: '#111827', borderRadius: 'var(--radius-xl)', border: '1px solid #1e293b',
            overflow: 'hidden', minHeight: 480, display: 'flex', flexDirection: 'column', position: 'relative'
          }}>
            <iframe
              src={jitsiUrl}
              title="SkillExchange Video Session"
              style={{ width: '100%', height: '100%', minHeight: 480, border: 'none' }}
              allow="camera; microphone; display-capture; autoplay"
            />
          </div>

          {/* Live Notes & Materials Panel */}
          <div style={{
            background: '#111827', borderRadius: 'var(--radius-xl)', border: '1px solid #1e293b',
            padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileText size={20} color="var(--primary-light)" />
              <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'white' }}>Session Notes & Links</h3>
            </div>

            <textarea
              className="input"
              rows={12}
              placeholder="Write shared notes, code snippets, or key takeaways from this session..."
              value={notes}
              onChange={e => setNotes(e.target.value)}
              style={{
                flex: 1, background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155',
                resize: 'none', fontSize: '0.875rem'
              }}
            />

            <button
              onClick={() => {
                api.put(`/swaps/${swapId}`, { sessionNotes: notes }).catch(() => {});
                toast.success('Notes saved');
              }}
              className="btn btn-secondary btn-sm" style={{ background: '#1e293b', color: 'white', borderColor: '#334155' }}
            >
              Save Notes
            </button>
          </div>

        </div>
      </div>

      <ReviewModal
        isOpen={reviewModalOpen}
        onClose={() => { setReviewModalOpen(false); navigate('/dashboard'); }}
        swap={swap}
        onSuccess={() => navigate('/dashboard')}
      />

      <Footer />
    </div>
  );
};

export default MeetingPage;
