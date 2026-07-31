import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Menu, X, Bell, MessageCircle, Sun, Moon, ChevronDown,
  User, LogOut, Settings, BookOpen, GraduationCap, Zap
} from 'lucide-react';
import useThemeStore from '../../stores/themeStore';
import useAuthStore from '../../stores/authStore';
import useNotificationStore from '../../stores/notificationStore';
import api from '../api/axios';

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { theme, toggleTheme } = useThemeStore();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { notifications, unreadCount, setNotifications, setUnreadCount, markAllAsRead } = useNotificationStore();
  const navigate = useNavigate();
  const location = useLocation();
  const profileRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
    setNotifOpen(false);
  }, [location]);

  useEffect(() => {
    if (isAuthenticated) {
      api.get('/notifications?limit=10').then(res => {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unreadCount || 0);
      }).catch(() => {});
    }
  }, [isAuthenticated, location]);

  useEffect(() => {
    const handleClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleLogout = () => {
    api.post('/auth/logout').catch(() => {});
    logout();
    navigate('/');
  };

  const handleMarkAllRead = () => {
    api.put('/notifications/read-all').catch(() => {});
    markAllAsRead();
  };

  const navLinks = [
    { path: '/explore', label: 'Explore' },
    ...(isAuthenticated ? [
      { path: '/chat', label: 'Messages' },
      { path: '/dashboard', label: 'Dashboard' },
    ] : []),
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav
      className="glass sticky top-0 w-full z-[100]"
      style={{
        borderBottom: `1px solid ${scrolled ? 'var(--border-primary)' : 'transparent'}`,
        transition: 'all var(--transition-base)',
        boxShadow: scrolled ? 'var(--shadow-md)' : 'none',
      }}
    >
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 'var(--navbar-height)' }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{
            width: 36, height: 36, borderRadius: 'var(--radius-md)',
            background: 'var(--gradient-primary)', display: 'flex',
            alignItems: 'center', justifyContent: 'center'
          }}>
            <Zap size={20} color="white" fill="white" />
          </div>
          <span style={{
            fontSize: '1.35rem', fontWeight: 800,
            fontFamily: 'var(--font-display)',
            letterSpacing: '-0.03em'
          }} className="text-gradient">SkillExchange</span>
        </Link>

        {/* Desktop Nav Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }} className="hidden lg:flex">
          {navLinks.map(link => (
            <Link
              key={link.path}
              to={link.path}
              style={{
                fontSize: '0.9rem',
                fontWeight: isActive(link.path) ? 600 : 500,
                color: isActive(link.path) ? 'var(--primary)' : 'var(--text-secondary)',
                position: 'relative',
                padding: '0.25rem 0',
              }}
            >
              {link.label}
              {isActive(link.path) && (
                <motion.div
                  layoutId="navbar-indicator"
                  style={{
                    position: 'absolute', bottom: -2, left: 0, right: 0,
                    height: 2, background: 'var(--primary)', borderRadius: 'var(--radius-full)'
                  }}
                />
              )}
            </Link>
          ))}
        </div>

        {/* Right Section */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="btn btn-ghost btn-icon"
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            style={{ borderRadius: 'var(--radius-md)' }}
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>

          {isAuthenticated ? (
            <>
              {/* Notifications */}
              <div ref={notifRef} style={{ position: 'relative' }} className="hidden sm:block">
                <button
                  onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }}
                  className="btn btn-ghost btn-icon"
                  style={{ position: 'relative', borderRadius: 'var(--radius-md)' }}
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span style={{
                      position: 'absolute', top: 4, right: 4,
                      width: 8, height: 8, borderRadius: '50%',
                      background: 'var(--error)',
                      border: '2px solid var(--bg-primary)',
                    }} />
                  )}
                </button>

                <AnimatePresence>
                  {notifOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.2 }}
                      style={{
                        position: 'absolute', top: '100%', right: 0,
                        marginTop: 8, width: 360,
                        background: 'var(--bg-elevated)', border: '1px solid var(--border-primary)',
                        borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-xl)',
                        overflow: 'hidden', zIndex: 50,
                      }}
                    >
                      <div style={{
                        padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-primary)',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      }}>
                        <span style={{ fontSize: '0.9375rem', fontWeight: 700 }}>Notifications</span>
                        {unreadCount > 0 && (
                          <button onClick={handleMarkAllRead} style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600, background: 'none', border: 'none' }}>
                            Mark all read
                          </button>
                        )}
                      </div>
                      <div style={{ maxHeight: 360, overflowY: 'auto' }}>
                        {notifications.length === 0 ? (
                          <div style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--text-tertiary)' }}>
                            <Bell size={32} style={{ margin: '0 auto 0.75rem', opacity: 0.3 }} />
                            <p style={{ fontSize: '0.875rem', fontWeight: 500 }}>All caught up!</p>
                          </div>
                        ) : (
                          notifications.slice(0, 8).map((n) => (
                            <Link
                              key={n._id}
                              to={n.link || '#'}
                              onClick={() => setNotifOpen(false)}
                              style={{
                                display: 'flex', gap: '0.75rem', padding: '0.875rem 1.25rem',
                                borderBottom: '1px solid var(--border-secondary)',
                                background: n.isRead ? 'transparent' : 'var(--primary-surface)',
                                transition: 'background var(--transition-fast)',
                              }}
                              onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-hover)'}
                              onMouseLeave={(e) => e.currentTarget.style.background = n.isRead ? 'transparent' : 'var(--primary-surface)'}
                            >
                              <div className="avatar avatar-sm" style={{ background: 'var(--gradient-primary)', flexShrink: 0 }}>
                                {n.actor?.avatar ? <img src={n.actor.avatar} alt="" /> : (n.actor?.username?.[0] || '?')}
                              </div>
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <p style={{ fontSize: '0.8125rem', lineHeight: 1.4, color: 'var(--text-primary)' }}>
                                  <strong>{n.actor?.username}</strong>{' '}{n.message?.replace(n.actor?.username || '', '')}
                                </p>
                                <p style={{ fontSize: '0.6875rem', color: 'var(--text-tertiary)', marginTop: 4 }}>
                                  {new Date(n.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                            </Link>
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Chat shortcut */}
              <Link to="/chat" className="btn btn-ghost btn-icon hidden sm:flex" style={{ borderRadius: 'var(--radius-md)' }}>
                <MessageCircle size={18} />
              </Link>

              {/* Profile Dropdown */}
              <div ref={profileRef} style={{ position: 'relative' }}>
                <button
                  onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                    padding: '0.375rem 0.5rem 0.375rem 0.375rem',
                    borderRadius: 'var(--radius-full)', background: 'var(--bg-tertiary)',
                    border: '1px solid var(--border-primary)', cursor: 'pointer',
                    transition: 'all var(--transition-fast)',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--border-hover)'}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border-primary)'}
                >
                  <div className="avatar avatar-sm" style={{ fontSize: '0.7rem' }}>
                    {user?.avatar ? <img src={user.avatar} alt="" /> : (user?.username?.[0]?.toUpperCase() || 'U')}
                  </div>
                  <ChevronDown size={14} style={{ color: 'var(--text-tertiary)', display: 'none' }} className="hidden sm:block" />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.2 }}
                      style={{
                        position: 'absolute', top: '100%', right: 0,
                        marginTop: 8, width: 220,
                        background: 'var(--bg-elevated)', border: '1px solid var(--border-primary)',
                        borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-xl)',
                        overflow: 'hidden', zIndex: 50,
                      }}
                    >
                      <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-primary)' }}>
                        <p style={{ fontWeight: 700, fontSize: '0.9375rem' }}>{user?.username}</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{user?.email}</p>
                      </div>
                      <div style={{ padding: '0.375rem' }}>
                        {[
                          { icon: User, label: 'Profile', path: '/profile' },
                          { icon: BookOpen, label: 'Learning', path: '/dashboard' },
                          { icon: GraduationCap, label: 'Teaching', path: '/dashboard?tab=teaching' },
                          { icon: Settings, label: 'Settings', path: '/settings' },
                        ].map((item) => (
                          <Link
                            key={item.path}
                            to={item.path}
                            onClick={() => setProfileOpen(false)}
                            style={{
                              display: 'flex', alignItems: 'center', gap: '0.75rem',
                              padding: '0.625rem 0.875rem', borderRadius: 'var(--radius-md)',
                              fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)',
                              transition: 'all var(--transition-fast)',
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
                          >
                            <item.icon size={16} />
                            {item.label}
                          </Link>
                        ))}
                      </div>
                      <div style={{ padding: '0.375rem', borderTop: '1px solid var(--border-primary)' }}>
                        <button
                          onClick={handleLogout}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '0.75rem',
                            padding: '0.625rem 0.875rem', borderRadius: 'var(--radius-md)',
                            fontSize: '0.875rem', fontWeight: 500, color: 'var(--error)',
                            width: '100%', background: 'transparent',
                            transition: 'all var(--transition-fast)',
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.background = 'var(--error-light)'}
                          onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                        >
                          <LogOut size={16} />
                          Logout
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Link to="/login" className="btn btn-ghost hidden sm:flex" style={{ fontSize: '0.875rem' }}>Log in</Link>
              <Link to="/register" className="btn btn-gradient btn-pill" style={{ fontSize: '0.875rem' }}>Get Started</Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="btn btn-ghost btn-icon lg:hidden"
            style={{ borderRadius: 'var(--radius-md)' }}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            style={{
              overflow: 'hidden',
              borderTop: '1px solid var(--border-primary)',
              background: 'var(--bg-elevated)',
            }}
            className="lg:hidden"
          >
            <div style={{ padding: '1rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              {navLinks.map(link => (
                <Link
                  key={link.path}
                  to={link.path}
                  style={{
                    padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)',
                    fontWeight: isActive(link.path) ? 600 : 500,
                    fontSize: '0.9375rem',
                    color: isActive(link.path) ? 'var(--primary)' : 'var(--text-secondary)',
                    background: isActive(link.path) ? 'var(--primary-surface)' : 'transparent',
                  }}
                >
                  {link.label}
                </Link>
              ))}
              {isAuthenticated ? (
                <>
                  <div style={{ height: 1, background: 'var(--border-primary)', margin: '0.5rem 0' }} />
                  <Link to="/profile" style={{ padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.9375rem', color: 'var(--text-secondary)' }}>Profile</Link>
                  <button
                    onClick={handleLogout}
                    style={{
                      padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)',
                      fontSize: '0.9375rem', color: 'var(--error)',
                      background: 'var(--error-light)', fontWeight: 600,
                      textAlign: 'left', marginTop: '0.5rem',
                    }}
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link to="/login" onClick={() => setMobileOpen(false)} className="mt-4">
                  <button className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold text-center shadow-lg shadow-indigo-200">
                    Join SkillExchange
                  </button>
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
