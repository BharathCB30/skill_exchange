import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, X, Send, Sparkles, MessageSquare, RefreshCw } from 'lucide-react';
import api from '../api/axios';

const AIChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Hi! I am your SkillExchange AI Assistant. Ask me anything about skill roadmaps, finding mentors, or optimizing your profile!' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input.trim();
    setMessages(prev => [...prev, { sender: 'user', text: userText }]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.post('/ai/chatbot', { message: userText });
      setMessages(prev => [...prev, { sender: 'bot', text: res.data.reply }]);
    } catch {
      setMessages(prev => [...prev, { sender: 'bot', text: 'Sorry, I am having trouble connecting right now. Please try again!' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 90,
          width: 54, height: 54, borderRadius: '50%',
          background: 'var(--gradient-cta)', color: 'white',
          boxShadow: 'var(--shadow-xl)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', border: 'none',
        }}
        title="SkillExchange AI Assistant"
      >
        <Bot size={26} />
      </button>

      {/* Drawer Box */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            style={{
              position: 'fixed', bottom: 90, right: 24, zIndex: 95,
              width: 360, height: 480, background: 'var(--bg-elevated)',
              border: '1px solid var(--border-primary)', borderRadius: 'var(--radius-xl)',
              boxShadow: 'var(--shadow-xl)', display: 'flex', flexDirection: 'column',
              overflow: 'hidden'
            }}
          >
            {/* Header */}
            <div style={{
              padding: '1rem 1.25rem', background: 'var(--gradient-hero)', color: 'white',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Sparkles size={18} color="var(--secondary-light)" />
                <span style={{ fontWeight: 800, fontSize: '0.9375rem', fontFamily: 'var(--font-display)' }}>SkillExchange AI Assistant</span>
              </div>
              <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>

            {/* Messages Area */}
            <div style={{ flex: 1, padding: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {messages.map((m, i) => (
                <div
                  key={i}
                  style={{
                    alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                    maxWidth: '85%', padding: '0.625rem 0.875rem', borderRadius: 'var(--radius-lg)',
                    background: m.sender === 'user' ? 'var(--primary)' : 'var(--bg-tertiary)',
                    color: m.sender === 'user' ? 'white' : 'var(--text-primary)',
                    fontSize: '0.8125rem', lineHeight: 1.5,
                  }}
                >
                  {m.text}
                </div>
              ))}
              {loading && (
                <div style={{ alignSelf: 'flex-start', padding: '0.5rem 0.75rem', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-lg)', fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                  Thinking...
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSend} style={{ padding: '0.75rem', borderTop: '1px solid var(--border-primary)', display: 'flex', gap: '0.5rem' }}>
              <input
                type="text" className="input" placeholder="Ask AI..."
                value={input} onChange={e => setInput(e.target.value)}
                style={{ fontSize: '0.8125rem', height: 36, borderRadius: 'var(--radius-full)' }}
              />
              <button type="submit" className="btn btn-primary btn-icon" style={{ borderRadius: '50%', width: 36, height: 36, flexShrink: 0 }}>
                <Send size={14} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIChatbot;
