import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Zap, Award, Star, Shield, ArrowRight, Sparkles } from 'lucide-react';
import Navbar from '../../../shared/components/Navbar';
import Footer from '../../../shared/components/Footer';
import useAuthStore from '../../../stores/authStore';
import api from '../../../shared/api/axios';
import toast from 'react-hot-toast';

const PricingPage = () => {
  const { user, updateUser, isAuthenticated } = useAuthStore();
  const [loadingPlan, setLoadingPlan] = useState(null);

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleSubscribe = async (amount, planType) => {
    if (!isAuthenticated) return (window.location.href = '/login');

    setLoadingPlan(planType);
    try {
      const resScript = await loadRazorpayScript();
      if (!resScript) {
        toast.error('Razorpay SDK failed to load');
        return;
      }

      // Create Order
      const orderRes = await api.post('/payments/create-order', { amount, planType });
      const { orderId, currency, keyId } = orderRes.data;

      const options = {
        key: keyId,
        amount: amount * 100,
        currency,
        name: 'SkillExchange',
        description: `Upgrade to ${planType}`,
        order_id: orderId,
        handler: async (response) => {
          try {
            await api.post('/payments/verify-payment', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              planType,
            });
            updateUser({ isPremium: true });
            toast.success('Welcome to SkillExchange Pro! 🎉');
          } catch {
            toast.error('Payment verification failed');
          }
        },
        prefill: {
          name: user?.username,
          email: user?.email,
        },
        theme: {
          color: '#6366f1',
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to initialize payment');
    } finally {
      setLoadingPlan(null);
    }
  };

  const plans = [
    {
      name: 'Free Forever',
      price: '₹0',
      period: 'always free',
      desc: 'Everything you need for unlimited peer-to-peer skill exchange.',
      features: [
        'Unlimited Skill Exchanges',
        'Built-in Jitsi Video Meetings',
        'Real-time Chat & File Sharing',
        'Earn XP & Level Up',
        'Community Forum Access',
      ],
      cta: 'Current Plan',
      isPopular: false,
    },
    {
      name: 'SkillExchange Pro',
      price: '₹499',
      period: '/month',
      desc: 'For active learners wanting priority matching & featured profile badge.',
      features: [
        'Everything in Free',
        'Verified Pro Mentor Badge',
        'Top Search Listing Placement',
        'AI Smart Skill Matcher Priority',
        '+500 Bonus XP & Exclusive Badges',
        'Dedicated Support',
      ],
      cta: 'Upgrade to Pro',
      isPopular: true,
    },
    {
      name: 'Featured Listing',
      price: '₹199',
      period: '/one-time',
      desc: 'Feature your skill at the top of the Explore page for 30 days.',
      features: [
        'Highlighted Skill Card',
        '5x Profile Impressions',
        'Direct Booking Requests',
        'Social Media Spotlight',
      ],
      cta: 'Boost Skill',
      isPopular: false,
    },
  ];

  return (
    <div className="page-wrapper">
      <Navbar />
      <div style={{ background: 'var(--bg-primary)', flex: 1, padding: '4rem 1.5rem' }}>
        <div className="container" style={{ maxWidth: 1000, textAlign: 'center' }}>
          <span className="badge badge-primary" style={{ marginBottom: '1rem' }}>
            <Sparkles size={14} /> Knowledge Currency First
          </span>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '0.75rem', fontFamily: 'var(--font-display)' }}>
            Simple, Transparent Plans
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.125rem', maxWidth: 600, margin: '0 auto 3.5rem' }}>
            Skill exchange is 100% free by default. Upgrade only if you want extra visibility or premium perks.
          </p>

          {/* Pricing Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem', textAlign: 'left' }}>
            {plans.map((p) => (
              <div
                key={p.name}
                className="card"
                style={{
                  padding: '2rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                  border: p.isPopular ? '2px solid var(--primary)' : '1px solid var(--border-primary)',
                  position: 'relative', overflow: 'hidden',
                }}
              >
                {p.isPopular && (
                  <span style={{
                    position: 'absolute', top: 16, right: 16, background: 'var(--gradient-cta)',
                    color: 'white', fontSize: '0.75rem', fontWeight: 800, padding: '0.25rem 0.625rem',
                    borderRadius: 'var(--radius-full)'
                  }}>
                    MOST POPULAR
                  </span>
                )}

                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.5rem' }}>{p.name}</h3>
                  <p style={{ color: 'var(--text-tertiary)', fontSize: '0.875rem', marginBottom: '1.5rem', minHeight: 40 }}>{p.desc}</p>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem', marginBottom: '1.5rem' }}>
                    <span style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--text-primary)' }}>{p.price}</span>
                    <span style={{ color: 'var(--text-tertiary)', fontSize: '0.875rem' }}>{p.period}</span>
                  </div>

                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem' }}>
                    {p.features.map(f => (
                      <li key={f} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                        <Check size={16} color="var(--primary)" /> {f}
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => p.price !== '₹0' && handleSubscribe(p.price === '₹499' ? 499 : 199, p.name)}
                  className={`btn ${p.isPopular ? 'btn-gradient' : 'btn-secondary'} btn-lg`}
                  style={{ width: '100%' }}
                >
                  {loadingPlan === p.name ? 'Processing...' : p.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default PricingPage;
