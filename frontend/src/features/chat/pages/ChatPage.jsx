import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send, Paperclip, Smile, Image as ImageIcon, Check, CheckCheck,
  Search, User, Circle, ArrowLeft, FileText, Phone, Video
} from 'lucide-react';
import Navbar from '../../../shared/components/Navbar';
import useAuthStore from '../../../stores/authStore';
import api, { API_URL } from '../../../shared/api/axios';
import toast from 'react-hot-toast';

const ChatPage = () => {
  const { user } = useAuthStore();
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [otherUserTyping, setOtherUserTyping] = useState(false);
  const [uploading, setUploading] = useState(false);

  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const fileInputRef = useRef(null);

  // Initialize Socket.IO
  useEffect(() => {
    if (!user?.id) return;

    socketRef.current = io(API_URL, { withCredentials: true });

    socketRef.current.emit('join', user.id);

    socketRef.current.on('receiveMessage', (msg) => {
      setMessages(prev => [...prev, msg]);
      scrollToBottom();
      fetchConversations();
    });

    socketRef.current.on('userTyping', ({ userId }) => {
      if (activeConv?.user?._id === userId) setOtherUserTyping(true);
    });

    socketRef.current.on('userStopTyping', ({ userId }) => {
      if (activeConv?.user?._id === userId) setOtherUserTyping(false);
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, [user?.id, activeConv?.user?._id]);

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (activeConv?.user?._id) {
      fetchChatHistory(activeConv.user._id);
    }
  }, [activeConv]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchConversations = async () => {
    try {
      const res = await api.get(`/chat/conversations/${user.id}`);
      setConversations(res.data || []);
      if (res.data.length > 0 && !activeConv) {
        setActiveConv(res.data[0]);
      }
    } catch {
      toast.error('Failed to load conversations');
    }
  };

  const fetchChatHistory = async (otherUserId) => {
    try {
      const res = await api.get(`/chat/history/${user.id}/${otherUserId}`);
      setMessages(res.data || []);
      // Mark read
      api.put(`/chat/read/${otherUserId}/${user.id}`).catch(() => {});
    } catch {
      toast.error('Failed to load chat history');
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = (e) => {
    e?.preventDefault();
    if (!inputText.trim() || !activeConv?.user?._id) return;

    const messageData = {
      sender: user.id,
      receiver: activeConv.user._id,
      text: inputText.trim(),
      type: 'text',
    };

    socketRef.current?.emit('sendMessage', messageData);
    socketRef.current?.emit('stopTyping', { sender: user.id, receiver: activeConv.user._id });
    setInputText('');
  };

  const handleInputChange = (e) => {
    setInputText(e.target.value);

    if (!isTyping) {
      setIsTyping(true);
      socketRef.current?.emit('typing', { sender: user.id, receiver: activeConv?.user?._id });
    }

    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      socketRef.current?.emit('stopTyping', { sender: user.id, receiver: activeConv?.user?._id });
    }, 2000);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !activeConv?.user?._id) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await api.post('/chat/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const isImg = file.type.startsWith('image/');
      const messageData = {
        sender: user.id,
        receiver: activeConv.user._id,
        text: file.name,
        type: isImg ? 'image' : 'file',
        fileUrl: res.data.fileUrl,
        fileName: res.data.fileName,
        fileSize: res.data.fileSize,
      };

      socketRef.current?.emit('sendMessage', messageData);
      toast.success('File attached');
    } catch {
      toast.error('Failed to upload file');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="page-wrapper">
      <Navbar />
      <div style={{ display: 'flex', height: 'calc(100vh - var(--navbar-height))', background: 'var(--bg-primary)' }}>

        {/* Conversation List Sidebar */}
        <div style={{
          width: 320, borderRight: '1px solid var(--border-primary)',
          background: 'var(--bg-elevated)', display: 'flex', flexDirection: 'column'
        }} className={`${activeConv ? 'hidden md:flex' : 'flex'}`}>
          <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border-primary)' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.75rem', fontFamily: 'var(--font-display)' }}>Messages</h2>
            <div style={{ position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
              <input type="text" className="input" placeholder="Search conversations..." style={{ paddingLeft: 36, fontSize: '0.8125rem', height: 36 }} />
            </div>
          </div>

          <div style={{ flex: 1, overflowY: 'auto' }}>
            {conversations.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-tertiary)' }}>
                <p style={{ fontSize: '0.875rem' }}>No conversations yet.</p>
                <p style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>Find a mentor to start chatting!</p>
              </div>
            ) : (
              conversations.map(conv => {
                const isActive = activeConv?.user?._id === conv.user?._id;
                return (
                  <div
                    key={conv.user?._id}
                    onClick={() => setActiveConv(conv)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem 1.25rem',
                      cursor: 'pointer', borderBottom: '1px solid var(--border-secondary)',
                      background: isActive ? 'var(--primary-surface)' : 'transparent',
                      transition: 'background var(--transition-fast)'
                    }}
                  >
                    <div className="avatar avatar-md" style={{ position: 'relative' }}>
                      {conv.user?.avatar ? <img src={conv.user.avatar} alt="" /> : conv.user?.username?.[0]?.toUpperCase()}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                        <p style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)', truncate: true }}>{conv.user?.username}</p>
                        {conv.lastMessage?.createdAt && (
                          <span style={{ fontSize: '0.6875rem', color: 'var(--text-tertiary)' }}>
                            {new Date(conv.lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                      </div>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {conv.lastMessage?.text || 'Attachment'}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Chat Area */}
        {activeConv?.user ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--bg-primary)' }}>

            {/* Chat Header */}
            <div style={{
              padding: '0.875rem 1.5rem', borderBottom: '1px solid var(--border-primary)',
              background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <button onClick={() => setActiveConv(null)} className="btn btn-ghost btn-icon md:hidden">
                  <ArrowLeft size={18} />
                </button>
                <div className="avatar avatar-md">
                  {activeConv.user.avatar ? <img src={activeConv.user.avatar} alt="" /> : activeConv.user.username?.[0]?.toUpperCase()}
                </div>
                <div>
                  <p style={{ fontWeight: 700, fontSize: '0.9375rem' }}>{activeConv.user.username}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                    {otherUserTyping ? <span style={{ color: 'var(--primary)', fontWeight: 600 }}>typing...</span> : (activeConv.user.title || 'Member')}
                  </p>
                </div>
              </div>
            </div>

            {/* Messages Scroll Area */}
            <div style={{ flex: 1, padding: '1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              {messages.map((msg, i) => {
                const isMe = msg.sender === user.id || msg.sender?._id === user.id;
                return (
                  <div
                    key={msg._id || i}
                    style={{
                      display: 'flex', flexDirection: 'column',
                      alignItems: isMe ? 'flex-end' : 'flex-start',
                    }}
                  >
                    <div style={{
                      maxWidth: '70%', padding: '0.75rem 1rem', borderRadius: 'var(--radius-lg)',
                      background: isMe ? 'var(--gradient-cta)' : 'var(--bg-elevated)',
                      color: isMe ? 'white' : 'var(--text-primary)',
                      border: isMe ? 'none' : '1px solid var(--border-primary)',
                      boxShadow: 'var(--shadow-sm)',
                    }}>
                      {msg.type === 'image' && msg.fileUrl ? (
                        <img src={msg.fileUrl} alt="attachment" style={{ maxWidth: '100%', borderRadius: 'var(--radius-md)', marginBottom: '0.5rem' }} />
                      ) : msg.type === 'file' && msg.fileUrl ? (
                        <a href={msg.fileUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'inherit', fontWeight: 600 }}>
                          <FileText size={18} /> {msg.fileName || 'Download File'}
                        </a>
                      ) : (
                        <p style={{ fontSize: '0.875rem', lineHeight: 1.5, wordBreak: 'break-word' }}>{msg.text}</p>
                      )}
                    </div>
                    <span style={{ fontSize: '0.6875rem', color: 'var(--text-tertiary)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                      {new Date(msg.createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      {isMe && <CheckCheck size={12} color={msg.isRead ? 'var(--primary)' : 'var(--text-tertiary)'} />}
                    </span>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input Box */}
            <form onSubmit={handleSendMessage} style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--border-primary)', background: 'var(--bg-elevated)', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <input type="file" ref={fileInputRef} onChange={handleFileUpload} style={{ display: 'none' }} />
              <button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploading} className="btn btn-ghost btn-icon">
                <Paperclip size={18} />
              </button>

              <input
                type="text" className="input" placeholder="Type a message..."
                value={inputText} onChange={handleInputChange}
                style={{ flex: 1, borderRadius: 'var(--radius-full)' }}
              />

              <button type="submit" className="btn btn-gradient btn-icon" style={{ borderRadius: '50%', width: 40, height: 40 }}>
                <Send size={16} />
              </button>
            </form>

          </div>
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-tertiary)' }}>
            Select a conversation to start chatting
          </div>
        )}

      </div>
    </div>
  );
};

export default ChatPage;
