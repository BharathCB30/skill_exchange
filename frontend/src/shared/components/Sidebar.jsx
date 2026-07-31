import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, GraduationCap, MessageCircle,
  Repeat, User, Settings, Zap, Award, Bell
} from 'lucide-react';
import useAuthStore from '../../stores/authStore';

const Sidebar = ({ currentTab, onTabChange }) => {
  const location = useLocation();
  const { user } = useAuthStore();

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard, path: '/dashboard' },
    { id: 'learning', label: 'Learning Sessions', icon: BookOpen, path: '/dashboard?tab=learning' },
    { id: 'teaching', label: 'Teaching Sessions', icon: GraduationCap, path: '/dashboard?tab=teaching' },
    { id: 'swaps', label: 'Swap Requests', icon: Repeat, path: '/dashboard?tab=swaps' },
    { id: 'chat', label: 'Messages', icon: MessageCircle, path: '/chat' },
    { id: 'profile', label: 'My Profile', icon: User, path: '/profile' },
  ];

  const isActive = (item) => {
    if (item.path.includes('?')) {
      return location.pathname === '/dashboard' && currentTab === item.id;
    }
    return location.pathname === item.path && (!currentTab || currentTab === 'overview');
  };

  return (
    <aside
      style={{
        width: 'var(--sidebar-width)',
        background: 'var(--bg-elevated)',
        borderRight: '1px solid var(--border-primary)',
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        position: 'sticky',
        top: 0,
        zIndex: 40,
        flexShrink: 0,
      }}
      className="hidden lg:flex"
    >
      {/* Brand Header */}
      <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-primary)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{ width: 34, height: 34, borderRadius: 'var(--radius-md)', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Zap size={18} color="white" fill="white" />
        </div>
        <span style={{ fontSize: '1.25rem', fontWeight: 800, fontFamily: 'var(--font-display)' }} className="text-gradient">
          SkillExchange
        </span>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: '1rem 0.75rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', overflowY: 'auto' }}>
        <p style={{ padding: '0.5rem 0.75rem', fontSize: '0.6875rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          Menu
        </p>

        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);

          return (
            <Link
              key={item.id}
              to={item.path}
              onClick={() => onTabChange && onTabChange(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.75rem 0.875rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.875rem',
                fontWeight: active ? 600 : 500,
                color: active ? 'var(--primary)' : 'var(--text-secondary)',
                background: active ? 'var(--primary-surface)' : 'transparent',
                transition: 'all var(--transition-fast)',
              }}
              onMouseEnter={(e) => {
                if (!active) {
                  e.currentTarget.style.background = 'var(--bg-hover)';
                  e.currentTarget.style.color = 'var(--text-primary)';
                }
              }}
              onMouseLeave={(e) => {
                if (!active) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = 'var(--text-secondary)';
                }
              }}
            >
              <Icon size={18} color={active ? 'var(--primary)' : 'var(--text-tertiary)'} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Footer Profile */}
      <div style={{ padding: '1rem', borderTop: '1px solid var(--border-primary)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div className="avatar avatar-md" style={{ fontSize: '0.875rem' }}>
          {user?.avatar ? <img src={user.avatar} alt={user.username} /> : user?.username?.[0]?.toUpperCase() || 'U'}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {user?.username}
          </p>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            Lvl {user?.level || 1} • {user?.xp || 0} XP
          </p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
