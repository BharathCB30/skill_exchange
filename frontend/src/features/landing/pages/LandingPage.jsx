import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import {
  Search, ArrowRight, Users, BookOpen, Globe, Award, Star, Zap,
  Code, Palette, Music, TrendingUp, BarChart3, MessageCircle,
  ChevronDown, ChevronRight, Sparkles, Monitor, Camera, Brain,
  Play, Shield, Clock, CheckCircle2
} from 'lucide-react';
import Navbar from '../../../shared/components/Navbar';
import Footer from '../../../shared/components/Footer';

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } };
const stagger = { visible: { transition: { staggerChildren: 0.1 } } };

// Animated counter
const Counter = ({ end, suffix = '', duration = 2000 }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = end / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setCount(end); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [inView, end, duration]);
  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
};

const LandingPage = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaq, setOpenFaq] = useState(null);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) navigate(`/explore?search=${encodeURIComponent(searchQuery)}`);
  };

  const categories = [
    { icon: Code, label: 'Programming', color: '#6366f1', count: '2.4k+' },
    { icon: Palette, label: 'Design', color: '#ec4899', count: '1.8k+' },
    { icon: Music, label: 'Music', color: '#f59e0b', count: '950+' },
    { icon: TrendingUp, label: 'Marketing', color: '#10b981', count: '1.2k+' },
    { icon: Camera, label: 'Photography', color: '#8b5cf6', count: '720+' },
    { icon: Brain, label: 'Data Science', color: '#3b82f6', count: '1.5k+' },
    { icon: Monitor, label: 'Video Editing', color: '#ef4444', count: '680+' },
    { icon: Globe, label: 'Languages', color: '#14b8a6', count: '2.1k+' },
  ];

  const steps = [
    { num: '01', title: 'Create Your Profile', desc: 'Sign up and list the skills you can teach and the skills you want to learn.', icon: Users },
    { num: '02', title: 'Discover & Connect', desc: 'Browse mentors, filter by skill, and find your perfect learning partner.', icon: Search },
    { num: '03', title: 'Exchange Skills', desc: 'Send swap requests, schedule sessions, and start learning together.', icon: Zap },
    { num: '04', title: 'Grow & Earn XP', desc: 'Complete sessions, earn badges, build your reputation, and level up.', icon: Award },
  ];

  const testimonials = [
    { name: 'Priya Sharma', title: 'Full Stack Developer', quote: 'SkillExchange helped me learn UI/UX design while teaching React. The community is incredibly supportive!', avatar: 'P', rating: 5 },
    { name: 'Alex Chen', title: 'Data Scientist', quote: 'I exchanged Python tutoring for video editing skills. Best learning experience I\'ve ever had.', avatar: 'A', rating: 5 },
    { name: 'Maria Garcia', title: 'Graphic Designer', quote: 'The peer-to-peer model makes learning feel natural. I\'ve grown more in 3 months than in a year of courses.', avatar: 'M', rating: 5 },
  ];

  const stats = [
    { value: 15000, suffix: '+', label: 'Active Learners', icon: Users },
    { value: 500, suffix: '+', label: 'Skills Available', icon: BookOpen },
    { value: 25000, suffix: '+', label: 'Exchanges Completed', icon: Zap },
    { value: 80, suffix: '+', label: 'Countries', icon: Globe },
  ];

  const faqs = [
    { q: 'Is SkillExchange really free?', a: 'Yes! Skill exchange is completely free. We believe knowledge should be accessible to everyone. We offer optional premium features for those who want extra visibility or one-on-one paid mentoring.' },
    { q: 'How does skill exchange work?', a: 'You list skills you can teach and skills you want to learn. When you find someone whose skills complement yours, send a swap request. Once accepted, schedule a session and start learning together!' },
    { q: 'What if I\'m a beginner?', a: 'Everyone starts somewhere! Many users are beginners looking to learn. Your beginner perspective in one skill might be expert-level in another. That\'s the beauty of exchange.' },
    { q: 'How are sessions conducted?', a: 'Sessions can be conducted via our built-in video meeting integration (Jitsi Meet, Zoom, or Google Meet). You can also share screens, take notes, and record sessions.' },
    { q: 'How do I know if a mentor is good?', a: 'Every user has ratings and reviews from past exchanges. You can also check their profile, badges, and teaching hours to gauge their expertise.' },
  ];

  return (
    <div className="page-wrapper" style={{ background: 'var(--bg-primary)' }}>
      <Navbar />

      {/* ═══ HERO ═══ */}
      <section style={{
        position: 'relative', overflow: 'hidden',
        paddingTop: '5rem', paddingBottom: '6rem',
        background: 'var(--gradient-hero)',
        minHeight: '90vh', display: 'flex', alignItems: 'center',
      }}>
        {/* Mesh gradient background */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'var(--gradient-mesh)',
          opacity: 0.6,
        }} />

        {/* Floating animated orbs */}
        <div className="animate-blob" style={{
          position: 'absolute', top: '10%', left: '10%',
          width: 300, height: 300, borderRadius: '50%',
          background: 'rgba(99, 102, 241, 0.1)', filter: 'blur(60px)',
        }} />
        <div className="animate-blob delay-300" style={{
          position: 'absolute', bottom: '10%', right: '15%',
          width: 250, height: 250, borderRadius: '50%',
          background: 'rgba(236, 72, 153, 0.08)', filter: 'blur(60px)',
        }} />

        <div className="container" style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          <motion.div initial="hidden" animate="visible" variants={stagger}>
            {/* Badge */}
            <motion.div variants={fadeUp} style={{ marginBottom: '1.5rem' }}>
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                padding: '0.5rem 1rem', borderRadius: 'var(--radius-full)',
                background: 'rgba(99, 102, 241, 0.15)', border: '1px solid rgba(99, 102, 241, 0.25)',
                fontSize: '0.8125rem', fontWeight: 600, color: 'var(--primary-light)',
              }}>
                <Sparkles size={14} /> Knowledge is the new currency
              </span>
            </motion.div>

            {/* Heading */}
            <motion.h1 variants={fadeUp} style={{
              fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
              fontWeight: 900, lineHeight: 1.05,
              letterSpacing: '-0.04em', marginBottom: '1.5rem',
              color: 'white', fontFamily: 'var(--font-display)',
            }}>
              Exchange Skills,{' '}
              <span style={{
                background: 'var(--gradient-cta)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              }}>
                Grow Together
              </span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p variants={fadeUp} style={{
              fontSize: 'clamp(1rem, 2vw, 1.25rem)',
              color: 'rgba(255,255,255,0.65)', maxWidth: 640,
              margin: '0 auto 2.5rem', lineHeight: 1.7,
            }}>
              The world's first peer-to-peer knowledge exchange platform.
              Learn anything by teaching what you know. No money required.
            </motion.p>

            {/* Search Bar */}
            <motion.form variants={fadeUp} onSubmit={handleSearch} style={{
              display: 'flex', maxWidth: 520, margin: '0 auto 2rem',
              background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(16px)',
              borderRadius: 'var(--radius-full)', border: '1px solid rgba(255,255,255,0.12)',
              overflow: 'hidden',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', flex: 1, padding: '0 1.25rem', gap: '0.75rem' }}>
                <Search size={18} style={{ color: 'rgba(255,255,255,0.4)', flexShrink: 0 }} />
                <input
                  type="text"
                  placeholder="Search skills... React, Python, Guitar..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    flex: 1, background: 'transparent', border: 'none', outline: 'none',
                    color: 'white', fontSize: '0.9375rem', padding: '1rem 0',
                  }}
                />
              </div>
              <button type="submit" className="btn btn-gradient" style={{
                borderRadius: 0, borderTopRightRadius: 'var(--radius-full)',
                borderBottomRightRadius: 'var(--radius-full)',
                padding: '1rem 1.75rem', fontWeight: 700,
              }}>
                Search
              </button>
            </motion.form>

            {/* CTA Buttons */}
            <motion.div variants={fadeUp} style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '3rem' }}>
              <button onClick={() => navigate('/register')} className="btn btn-gradient btn-xl" style={{ fontWeight: 700 }}>
                Start Learning Free <ArrowRight size={18} />
              </button>
              <button onClick={() => navigate('/explore')} className="btn btn-xl" style={{
                background: 'rgba(255,255,255,0.08)', color: 'white',
                border: '1px solid rgba(255,255,255,0.15)',
              }}>
                <Play size={16} /> See How It Works
              </button>
            </motion.div>

            {/* Stats Row */}
            <motion.div variants={fadeUp} style={{
              display: 'flex', justifyContent: 'center', gap: '3rem', flexWrap: 'wrap',
            }}>
              {[
                { label: 'Active Users', value: '15K+' },
                { label: 'Skills Listed', value: '500+' },
                { label: 'Sessions', value: '25K+' },
              ].map(s => (
                <div key={s.label} style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: '1.75rem', fontWeight: 800, color: 'white' }}>{s.value}</p>
                  <p style={{ fontSize: '0.8125rem', color: 'rgba(255,255,255,0.45)' }}>{s.label}</p>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ═══ CATEGORIES ═══ */}
      <section className="section" style={{ background: 'var(--bg-primary)' }}>
        <div className="container">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} variants={stagger}>
            <motion.h2 variants={fadeUp} className="section-title">Popular Categories</motion.h2>
            <motion.p variants={fadeUp} className="section-subtitle">
              Browse skills across dozens of categories — from tech to creative arts
            </motion.p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
              {categories.map((cat) => (
                <motion.div
                  key={cat.label} variants={fadeUp}
                  onClick={() => navigate(`/explore?category=${cat.label}`)}
                  className="card card-hover"
                  style={{
                    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '1rem',
                    padding: '1.25rem',
                  }}
                >
                  <div style={{
                    width: 48, height: 48, borderRadius: 'var(--radius-md)',
                    background: `${cat.color}15`, display: 'flex',
                    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}>
                    <cat.icon size={22} color={cat.color} />
                  </div>
                  <div>
                    <p style={{ fontWeight: 700, fontSize: '0.9375rem' }}>{cat.label}</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{cat.count} skills</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══ HOW IT WORKS ═══ */}
      <section className="section" id="how-it-works" style={{ background: 'var(--bg-secondary)' }}>
        <div className="container">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} variants={stagger}>
            <motion.h2 variants={fadeUp} className="section-title">How SkillExchange Works</motion.h2>
            <motion.p variants={fadeUp} className="section-subtitle">
              Start exchanging skills in 4 simple steps
            </motion.p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' }}>
              {steps.map((step) => (
                <motion.div key={step.num} variants={fadeUp} style={{ textAlign: 'center', padding: '1rem' }}>
                  <div style={{
                    width: 72, height: 72, borderRadius: 'var(--radius-xl)',
                    background: 'var(--gradient-card)', border: '1px solid var(--border-primary)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 1.5rem', position: 'relative',
                  }}>
                    <step.icon size={28} style={{ color: 'var(--primary)' }} />
                    <span style={{
                      position: 'absolute', top: -8, right: -8,
                      width: 28, height: 28, borderRadius: '50%',
                      background: 'var(--gradient-cta)', color: 'white',
                      fontSize: '0.6875rem', fontWeight: 800,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>{step.num}</span>
                  </div>
                  <h3 style={{ fontWeight: 800, fontSize: '1.125rem', marginBottom: '0.5rem' }}>{step.title}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.7 }}>{step.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══ STATISTICS ═══ */}
      <section style={{
        padding: '5rem 0',
        background: 'var(--gradient-hero)', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'var(--gradient-mesh)', opacity: 0.4 }} />
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '2rem', textAlign: 'center',
          }}>
            {stats.map((stat) => (
              <div key={stat.label}>
                <stat.icon size={28} style={{ color: 'var(--primary-light)', margin: '0 auto 0.75rem' }} />
                <p style={{ fontSize: '2.75rem', fontWeight: 900, color: 'white', letterSpacing: '-0.03em' }}>
                  <Counter end={stat.value} suffix={stat.suffix} />
                </p>
                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9375rem', fontWeight: 500 }}>{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FEATURES ═══ */}
      <section className="section" style={{ background: 'var(--bg-primary)' }}>
        <div className="container">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} variants={stagger}>
            <motion.h2 variants={fadeUp} className="section-title">Why Choose SkillExchange?</motion.h2>
            <motion.p variants={fadeUp} className="section-subtitle">
              Everything you need for a world-class learning experience
            </motion.p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
              {[
                { icon: Zap, title: 'Instant Matching', desc: 'AI-powered skill matching finds your perfect learning partner in seconds.', color: '#6366f1' },
                { icon: MessageCircle, title: 'Real-Time Chat', desc: 'Chat with mentors, share files, and coordinate sessions seamlessly.', color: '#ec4899' },
                { icon: Monitor, title: 'Live Video Sessions', desc: 'Built-in video meetings with screen sharing and session recording.', color: '#8b5cf6' },
                { icon: Award, title: 'Badges & XP', desc: 'Gamified learning with experience points, streaks, and achievements.', color: '#f59e0b' },
                { icon: Shield, title: 'Safe & Verified', desc: 'Verified profiles, reviews, and a trusted community of learners.', color: '#10b981' },
                { icon: Clock, title: 'Flexible Scheduling', desc: 'Book sessions that fit your timezone and availability.', color: '#3b82f6' },
              ].map((feat) => (
                <motion.div key={feat.title} variants={fadeUp} className="card card-hover" style={{ padding: '2rem' }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: 'var(--radius-md)',
                    background: `${feat.color}12`, display: 'flex',
                    alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem',
                  }}>
                    <feat.icon size={24} color={feat.color} />
                  </div>
                  <h3 style={{ fontWeight: 800, fontSize: '1.0625rem', marginBottom: '0.5rem' }}>{feat.title}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.7 }}>{feat.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══ TESTIMONIALS ═══ */}
      <section className="section" id="testimonials" style={{ background: 'var(--bg-secondary)' }}>
        <div className="container">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} variants={stagger}>
            <motion.h2 variants={fadeUp} className="section-title">Loved by Learners</motion.h2>
            <motion.p variants={fadeUp} className="section-subtitle">
              Hear from our community of skill exchangers
            </motion.p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
              {testimonials.map((t) => (
                <motion.div key={t.name} variants={fadeUp} className="card" style={{ padding: '2rem' }}>
                  <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1rem' }}>
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} size={16} fill="#f59e0b" color="#f59e0b" />
                    ))}
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', lineHeight: 1.7, marginBottom: '1.5rem', fontStyle: 'italic' }}>
                    "{t.quote}"
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div className="avatar avatar-md" style={{ fontSize: '0.875rem' }}>
                      {t.avatar}
                    </div>
                    <div>
                      <p style={{ fontWeight: 700, fontSize: '0.9375rem' }}>{t.name}</p>
                      <p style={{ fontSize: '0.8125rem', color: 'var(--text-tertiary)' }}>{t.title}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══ FAQ ═══ */}
      <section className="section" style={{ background: 'var(--bg-primary)' }}>
        <div className="container" style={{ maxWidth: 720 }}>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} variants={stagger}>
            <motion.h2 variants={fadeUp} className="section-title">Frequently Asked Questions</motion.h2>
            <motion.p variants={fadeUp} className="section-subtitle">Got questions? We've got answers.</motion.p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {faqs.map((faq, i) => (
                <motion.div key={i} variants={fadeUp} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    style={{
                      width: '100%', padding: '1.25rem 1.5rem',
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      background: 'transparent', color: 'var(--text-primary)',
                      fontWeight: 600, fontSize: '0.9375rem', textAlign: 'left',
                    }}
                  >
                    {faq.q}
                    <ChevronDown size={18} style={{
                      color: 'var(--text-tertiary)', flexShrink: 0,
                      transform: openFaq === i ? 'rotate(180deg)' : 'rotate(0)',
                      transition: 'transform var(--transition-base)',
                    }} />
                  </button>
                  <motion.div
                    initial={false}
                    animate={{ height: openFaq === i ? 'auto' : 0, opacity: openFaq === i ? 1 : 0 }}
                    transition={{ duration: 0.25 }}
                    style={{ overflow: 'hidden' }}
                  >
                    <p style={{
                      padding: '0 1.5rem 1.25rem', color: 'var(--text-secondary)',
                      fontSize: '0.9rem', lineHeight: 1.7,
                    }}>
                      {faq.a}
                    </p>
                  </motion.div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══ CTA ═══ */}
      <section style={{
        padding: '6rem 0',
        background: 'var(--gradient-hero)', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'var(--gradient-mesh)', opacity: 0.5 }} />
        <div className="container" style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.h2 variants={fadeUp} style={{
              fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 900, color: 'white',
              marginBottom: '1rem', letterSpacing: '-0.03em',
              fontFamily: 'var(--font-display)',
            }}>
              Ready to Start Exchanging Skills?
            </motion.h2>
            <motion.p variants={fadeUp} style={{
              color: 'rgba(255,255,255,0.6)', fontSize: '1.125rem',
              maxWidth: 520, margin: '0 auto 2.5rem',
            }}>
              Join thousands of learners already growing their skills for free.
            </motion.p>
            <motion.div variants={fadeUp} style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <button onClick={() => navigate('/register')} className="btn btn-gradient btn-xl" style={{ fontWeight: 700 }}>
                Join SkillExchange — It's Free <ArrowRight size={18} />
              </button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default LandingPage;
