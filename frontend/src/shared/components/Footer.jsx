import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, Globe, Mail, Heart } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    Platform: [
      { label: 'Explore Skills', path: '/explore' },
      { label: 'How It Works', path: '/#how-it-works' },
      { label: 'Pricing', path: '/pricing' },
      { label: 'Success Stories', path: '/#testimonials' },
    ],
    Resources: [
      { label: 'Help Center', path: '/help' },
      { label: 'Community', path: '/community' },
      { label: 'Blog', path: '/blog' },
      { label: 'API Docs', path: '/docs' },
    ],
    Company: [
      { label: 'About Us', path: '/about' },
      { label: 'Contact', path: '/contact' },
      { label: 'Careers', path: '/careers' },
      { label: 'Press', path: '/press' },
    ],
    Legal: [
      { label: 'Terms of Service', path: '/terms' },
      { label: 'Privacy Policy', path: '/privacy' },
      { label: 'Cookie Policy', path: '/cookies' },
      { label: 'Refund Policy', path: '/refund' },
    ],
  };

  const socialLinks = [
    { icon: Globe, href: '#', label: 'Website' },
    { icon: Mail, href: 'mailto:hello@skillexchange.com', label: 'Email' },
  ];

  return (
    <footer style={{ background: 'var(--bg-secondary)', borderTop: '1px solid var(--border-primary)' }}>
      {/* Main Footer */}
      <div className="container" style={{ padding: '4rem 1.5rem 2rem' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: '2.5rem',
        }}>
          {/* Brand Column */}
          <div style={{ gridColumn: 'span 1' }}>
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <div style={{
                width: 32, height: 32, borderRadius: 'var(--radius-sm)',
                background: 'var(--gradient-primary)', display: 'flex',
                alignItems: 'center', justifyContent: 'center'
              }}>
                <Zap size={16} color="white" fill="white" />
              </div>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, fontFamily: 'var(--font-display)' }} className="text-gradient">
                SkillExchange
              </span>
            </Link>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)', lineHeight: 1.7, marginBottom: '1.5rem', maxWidth: 280 }}>
              The world's first peer-to-peer knowledge exchange platform. Learn by teaching, grow together.
            </p>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {socialLinks.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost btn-icon"
                  style={{ borderRadius: 'var(--radius-md)', color: 'var(--text-tertiary)' }}
                  title={label}
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Link Columns */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h4 style={{
                fontSize: '0.8125rem', fontWeight: 700,
                textTransform: 'uppercase', letterSpacing: '0.06em',
                color: 'var(--text-primary)', marginBottom: '1rem',
              }}>
                {category}
              </h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                {links.map(link => (
                  <li key={link.label}>
                    <Link
                      to={link.path}
                      style={{
                        fontSize: '0.875rem', color: 'var(--text-tertiary)',
                        transition: 'color var(--transition-fast)',
                      }}
                      onMouseEnter={(e) => e.target.style.color = 'var(--primary)'}
                      onMouseLeave={(e) => e.target.style.color = 'var(--text-tertiary)'}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Bar */}
      <div style={{ borderTop: '1px solid var(--border-primary)' }}>
        <div className="container" style={{
          padding: '1.5rem',
          display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center',
          gap: '1rem',
        }}>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-tertiary)' }}>
            © {currentYear} SkillExchange. All rights reserved.
          </p>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            Made with <Heart size={12} fill="var(--secondary)" color="var(--secondary)" /> by Rajit Maurya
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
