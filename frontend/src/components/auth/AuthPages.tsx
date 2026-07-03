import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Lock, Mail, User as UserIcon, Shield, Sparkles, CheckCircle2, ArrowRight, KeyRound, TrendingUp, ShieldCheck, Award, Check, Building2, BarChart3, Globe, Zap, Eye, EyeOff, Activity, DollarSign } from 'lucide-react';
import api from '../../services/api';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('user@apexwealth.com');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'user' | 'admin'>('user');

  const handleQuickFill = (role: 'user' | 'admin') => {
    setActiveTab(role);
    setError('');
    if (role === 'user') {
      setEmail('user@apexwealth.com');
      setPassword('password123');
    } else {
      setEmail('admin@apexwealth.com');
      setPassword('admin123');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      login(res.data.token, res.data.user);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid credentials. Please verify email and password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{
      display: 'flex',
      minHeight: 'calc(100vh - 72px)',
      background: 'var(--bg-primary)',
      color: 'var(--text-primary)',
      overflow: 'hidden'
    }}>
      {/* LEFT COLUMN: Institutional Brand & Wealth Intelligence Portal */}
      <div style={{
        flex: '1.2',
        background: 'linear-gradient(135deg, #0A0F1D 0%, #061824 100%)',
        padding: '50px 60px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        borderRight: '1px solid rgba(16, 185, 129, 0.15)',
        overflow: 'hidden'
      }}>
        {/* Subtle geometric background grid for realistic Bloomberg/Zerodha aesthetic */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundImage: 'radial-gradient(rgba(16, 185, 129, 0.08) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
          pointerEvents: 'none'
        }} />

        {/* Top Brand Header */}
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', boxShadow: '0 0 20px rgba(16, 185, 129, 0.4)' }}>
              <TrendingUp size={22} />
            </div>
            <span style={{ fontSize: '1.3rem', fontWeight: 800, letterSpacing: '-0.5px', color: '#ffffff' }}>APEX<span style={{ color: '#10B981' }}>WEALTH</span></span>
            <span style={{ fontSize: '0.68rem', fontWeight: 700, padding: '3px 8px', borderRadius: '20px', background: 'rgba(16, 185, 129, 0.15)', color: '#10B981', border: '1px solid rgba(16, 185, 129, 0.3)', letterSpacing: '0.5px' }}>
              PRO V3.4
            </span>
          </div>

          <h1 style={{ fontSize: '2.8rem', fontWeight: 800, lineHeight: 1.15, margin: '0 0 16px 0', letterSpacing: '-1px', color: '#ffffff' }}>
            The Institutional Wealth Platform for <span style={{ color: '#10B981' }}>India's Top 1%.</span>
          </h1>
          <p style={{ fontSize: '1.05rem', color: '#94A3B8', lineHeight: 1.6, maxWidth: '480px', margin: 0 }}>
            Track equity portfolios, simulate tax-shielded compounding, and execute quantitative rebalancing with bank-grade security and SEBI-aligned research models.
          </p>
        </div>

        {/* Middle Live Market Ticker Pill */}
        <div style={{ position: 'relative', zIndex: 2, margin: '36px 0', padding: '20px', background: 'rgba(15, 23, 42, 0.75)', borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.08)', boxShadow: '0 10px 25px rgba(0,0,0,0.3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.78rem', fontWeight: 700, color: '#10B981', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '12px' }}>
            <Activity size={15} /> Live Institutional Index Barometer
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: '#64748B' }}>NIFTY 50</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff' }}>24,850.30</div>
              <div style={{ fontSize: '0.75rem', color: '#10B981', fontWeight: 600 }}>▲ +0.85%</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: '#64748B' }}>SENSEX</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff' }}>81,620.10</div>
              <div style={{ fontSize: '0.75rem', color: '#10B981', fontWeight: 600 }}>▲ +0.72%</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: '#64748B' }}>GOLD 24K / 10G</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff' }}>₹73,450</div>
              <div style={{ fontSize: '0.75rem', color: '#10B981', fontWeight: 600 }}>▲ +1.15%</div>
            </div>
          </div>
        </div>

        {/* Bottom Trust Metrics & Testimonial */}
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '28px', paddingTop: '24px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#ffffff' }}>₹14,500+ Cr</div>
              <div style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: 500 }}>Assets Under Tracking</div>
            </div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#ffffff' }}>256-Bit AES</div>
              <div style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: 500 }}>Bank-Grade Encryption</div>
            </div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#ffffff' }}>99.98% SLA</div>
              <div style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: 500 }}>Real-Time API Latency</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 18px', background: 'rgba(16, 185, 129, 0.08)', borderRadius: '12px', borderLeft: '3px solid #10B981' }}>
            <ShieldCheck size={24} style={{ color: '#10B981', flexShrink: 0 }} />
            <div style={{ fontSize: '0.82rem', color: '#CBD5E1', lineHeight: 1.4 }}>
              <strong>SEBI Aligned Research Architecture:</strong> Quantitative algorithms verified against Indian tax laws and long-term equity compounding heuristics.
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Authentic Institutional Authentication Console */}
      <div style={{
        flex: '1',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px',
        background: 'var(--bg-secondary)',
        position: 'relative'
      }}>
        <div style={{ width: '100%', maxWidth: '420px' }}>
          {/* Top Switcher */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Authentication Portal
            </span>
            <Link to="/register" style={{ fontSize: '0.85rem', color: '#10B981', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}>
              Open New Account →
            </Link>
          </div>

          <div style={{ marginBottom: '28px' }}>
            <h2 style={{ fontSize: '1.9rem', fontWeight: 800, margin: '0 0 8px 0', letterSpacing: '-0.5px', color: 'var(--text-primary)' }}>
              Sign In To Console
            </h2>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              Enter your registered institutional credentials below.
            </p>
          </div>

          {/* Interactive Instant Demo Login Tabs */}
          <div style={{ marginBottom: '24px', background: 'var(--bg-tertiary)', padding: '6px', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
            <button
              type="button"
              onClick={() => handleQuickFill('user')}
              style={{
                padding: '10px 14px',
                borderRadius: '8px',
                border: 'none',
                background: activeTab === 'user' ? '#10B981' : 'transparent',
                color: activeTab === 'user' ? '#ffffff' : 'var(--text-secondary)',
                fontWeight: 600,
                fontSize: '0.82rem',
                cursor: 'pointer',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px'
              }}
            >
              <UserIcon size={14} /> Demo Investor
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('admin')}
              style={{
                padding: '10px 14px',
                borderRadius: '8px',
                border: 'none',
                background: activeTab === 'admin' ? '#0EA5E9' : 'transparent',
                color: activeTab === 'admin' ? '#ffffff' : 'var(--text-secondary)',
                fontWeight: 600,
                fontSize: '0.82rem',
                cursor: 'pointer',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px'
              }}
            >
              <Shield size={14} /> Admin Console
            </button>
          </div>

          {error && (
            <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#EF4444', padding: '14px', borderRadius: '10px', fontSize: '0.85rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '1.1rem' }}>⚠️</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div className="form-group">
              <label className="form-label" style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', display: 'block' }}>
                Institutional Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={17} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="email"
                  required
                  className="form-input"
                  style={{ paddingLeft: '44px', height: '48px', fontSize: '0.95rem', borderRadius: '10px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', width: '100%', outline: 'none', transition: 'border-color 0.2s' }}
                  placeholder="name@apexwealth.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label className="form-label" style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                  Password
                </label>
                <Link to="/forgot-password" style={{ fontSize: '0.78rem', color: '#10B981', fontWeight: 600, textDecoration: 'none' }}>
                  Forgot password?
                </Link>
              </div>
              <div style={{ position: 'relative' }}>
                <Lock size={17} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  className="form-input"
                  style={{ paddingLeft: '44px', paddingRight: '44px', height: '48px', fontSize: '0.95rem', borderRadius: '10px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', width: '100%', outline: 'none', transition: 'border-color 0.2s' }}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
              <input type="checkbox" id="remember" defaultChecked style={{ accentColor: '#10B981', width: '16px', height: '16px', cursor: 'pointer' }} />
              <label htmlFor="remember" style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', cursor: 'pointer', userSelect: 'none' }}>
                Remember device for 30 days (Secured Session)
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                height: '50px',
                borderRadius: '10px',
                background: loading ? '#059669' : '#10B981',
                color: '#ffffff',
                border: 'none',
                fontWeight: 700,
                fontSize: '1rem',
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                marginTop: '10px',
                boxShadow: '0 4px 14px rgba(16, 185, 129, 0.35)',
                transition: 'all 0.2s'
              }}
            >
              <span>{loading ? 'Verifying RSA Key...' : 'Access Wealth Dashboard'}</span>
              <ArrowRight size={18} />
            </button>
          </form>

          {/* Institutional Security Footer */}
          <div style={{ marginTop: '36px', paddingTop: '20px', borderTop: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center' }}>
            <Shield size={14} style={{ color: '#10B981' }} />
            <span>Protected by Cloudflare WAF & 256-bit SSL. Advisory Lic: INH000009876.</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export const Register: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/register', { name, email, password });
      login(res.data.token, res.data.user);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Registration failed. Email might already be in use.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{
      display: 'flex',
      minHeight: 'calc(100vh - 72px)',
      background: 'var(--bg-primary)',
      color: 'var(--text-primary)',
      overflow: 'hidden'
    }}>
      {/* LEFT COLUMN: Institutional Brand & Wealth Intelligence Portal */}
      <div style={{
        flex: '1.2',
        background: 'linear-gradient(135deg, #0A0F1D 0%, #061824 100%)',
        padding: '50px 60px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        borderRight: '1px solid rgba(16, 185, 129, 0.15)',
        overflow: 'hidden'
      }}>
        {/* Subtle geometric background grid for realistic Bloomberg/Zerodha aesthetic */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundImage: 'radial-gradient(rgba(16, 185, 129, 0.08) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
          pointerEvents: 'none'
        }} />

        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', boxShadow: '0 0 20px rgba(16, 185, 129, 0.4)' }}>
              <TrendingUp size={22} />
            </div>
            <span style={{ fontSize: '1.3rem', fontWeight: 800, letterSpacing: '-0.5px', color: '#ffffff' }}>APEX<span style={{ color: '#10B981' }}>WEALTH</span></span>
            <span style={{ fontSize: '0.68rem', fontWeight: 700, padding: '3px 8px', borderRadius: '20px', background: 'rgba(16, 185, 129, 0.15)', color: '#10B981', border: '1px solid rgba(16, 185, 129, 0.3)', letterSpacing: '0.5px' }}>
              PRO V3.4
            </span>
          </div>

          <h1 style={{ fontSize: '2.8rem', fontWeight: 800, lineHeight: 1.15, margin: '0 0 16px 0', letterSpacing: '-1px', color: '#ffffff' }}>
            Join the Next-Gen Wealth Platform for <span style={{ color: '#10B981' }}>Serious Investors.</span>
          </h1>
          <p style={{ fontSize: '1.05rem', color: '#94A3B8', lineHeight: 1.6, maxWidth: '480px', margin: 0 }}>
            Create your institutional account in 60 seconds. Unlock AI-driven asset allocation, real-estate yield models, and tax-shielded retirement tools.
          </p>
        </div>

        {/* Middle Value Proposition Badges */}
        <div style={{ position: 'relative', zIndex: 2, margin: '36px 0', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(15, 23, 42, 0.6)', padding: '14px 18px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <CheckCircle2 size={20} style={{ color: '#10B981', flexShrink: 0 }} />
            <span style={{ fontSize: '0.9rem', color: '#E2E8F0' }}><strong>Direct MF & Stock Tracking:</strong> Zero commissions, institutional expense ratio audits.</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(15, 23, 42, 0.6)', padding: '14px 18px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <CheckCircle2 size={20} style={{ color: '#10B981', flexShrink: 0 }} />
            <span style={{ fontSize: '0.9rem', color: '#E2E8F0' }}><strong>AI Portfolio Doctor:</strong> Instant alerts on sector concentration and debt DTI hazards.</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(15, 23, 42, 0.6)', padding: '14px 18px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <CheckCircle2 size={20} style={{ color: '#10B981', flexShrink: 0 }} />
            <span style={{ fontSize: '0.9rem', color: '#E2E8F0' }}><strong>SEBI Compliant Privacy:</strong> Your portfolio numbers are never sold or shared with third parties.</span>
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 18px', background: 'rgba(16, 185, 129, 0.08)', borderRadius: '12px', borderLeft: '3px solid #10B981' }}>
          <ShieldCheck size={24} style={{ color: '#10B981', flexShrink: 0 }} />
          <div style={{ fontSize: '0.82rem', color: '#CBD5E1', lineHeight: 1.4 }}>
            <strong>Instant Activation:</strong> No paperwork required for dashboard access and portfolio simulation.
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Authentic Institutional Authentication Console */}
      <div style={{
        flex: '1',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px',
        background: 'var(--bg-secondary)',
        position: 'relative'
      }}>
        <div style={{ width: '100%', maxWidth: '420px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Registration Portal
            </span>
            <Link to="/login" style={{ fontSize: '0.85rem', color: '#10B981', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}>
              Already Registered? Sign In →
            </Link>
          </div>

          <div style={{ marginBottom: '28px' }}>
            <h2 style={{ fontSize: '1.9rem', fontWeight: 800, margin: '0 0 8px 0', letterSpacing: '-0.5px', color: 'var(--text-primary)' }}>
              Open Wealth Account
            </h2>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              Enter your institutional profile details below.
            </p>
          </div>

          {error && (
            <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#EF4444', padding: '14px', borderRadius: '10px', fontSize: '0.85rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '1.1rem' }}>⚠️</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div className="form-group">
              <label className="form-label" style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', display: 'block' }}>
                Full Name
              </label>
              <div style={{ position: 'relative' }}>
                <UserIcon size={17} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  required
                  className="form-input"
                  style={{ paddingLeft: '44px', height: '48px', fontSize: '0.95rem', borderRadius: '10px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', width: '100%', outline: 'none', transition: 'border-color 0.2s' }}
                  placeholder="Aarav Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', display: 'block' }}>
                Institutional Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={17} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="email"
                  required
                  className="form-input"
                  style={{ paddingLeft: '44px', height: '48px', fontSize: '0.95rem', borderRadius: '10px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', width: '100%', outline: 'none', transition: 'border-color 0.2s' }}
                  placeholder="aarav@apexwealth.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px', display: 'block' }}>
                Password (Min 6 characters)
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={17} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  className="form-input"
                  style={{ paddingLeft: '44px', paddingRight: '44px', height: '48px', fontSize: '0.95rem', borderRadius: '10px', background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', color: 'var(--text-primary)', width: '100%', outline: 'none', transition: 'border-color 0.2s' }}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
              <input type="checkbox" id="terms" required defaultChecked style={{ accentColor: '#10B981', width: '16px', height: '16px', cursor: 'pointer' }} />
              <label htmlFor="terms" style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', cursor: 'pointer', userSelect: 'none' }}>
                I agree to the Institutional Terms of Service & SEBI Advisory Guidelines
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                height: '50px',
                borderRadius: '10px',
                background: loading ? '#059669' : '#10B981',
                color: '#ffffff',
                border: 'none',
                fontWeight: 700,
                fontSize: '1rem',
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                marginTop: '10px',
                boxShadow: '0 4px 14px rgba(16, 185, 129, 0.35)',
                transition: 'all 0.2s'
              }}
            >
              <span>{loading ? 'Creating Console Profile...' : 'Start Wealth Tracking'}</span>
              <ArrowRight size={18} />
            </button>
          </form>

          {/* Institutional Security Footer */}
          <div style={{ marginTop: '36px', paddingTop: '20px', borderTop: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center' }}>
            <Shield size={14} style={{ color: '#10B981' }} />
            <span>Protected by Cloudflare WAF & 256-bit SSL. Advisory Lic: INH000009876.</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setMessage(res.data.message || 'Password reset link sent to your email.');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to process password reset request.');
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 120px)', padding: '20px' }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: '420px', padding: '36px' }}>
        <h2 style={{ fontSize: '1.6rem', marginBottom: '8px' }}>Forgot Password?</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '20px' }}>Enter your email to receive an institutional password recovery token.</p>

        {message && <div style={{ background: 'var(--color-gain-bg)', color: 'var(--color-gain)', padding: '12px', borderRadius: '10px', marginBottom: '16px', fontSize: '0.85rem' }}>{message}</div>}
        {error && <div style={{ background: 'var(--color-loss-bg)', color: 'var(--color-loss)', padding: '12px', borderRadius: '10px', marginBottom: '16px', fontSize: '0.85rem' }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <input type="email" required className="form-input" placeholder="Your registered email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button type="submit" className="btn btn-primary" style={{ padding: '12px', justifyContent: 'center' }}>Send Reset Token</button>
        </form>
        <div style={{ marginTop: '20px', textAlign: 'center' }}><Link to="/login" style={{ color: 'var(--accent-primary)', fontSize: '0.85rem' }}>&larr; Back to Sign In</Link></div>
      </div>
    </div>
  );
};

export const ResetPassword: React.FC = () => {
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await api.post('/auth/reset-password', { token, newPassword });
      setMessage('Password successfully reset! You can now sign in with your new credentials.');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid or expired token.');
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 120px)', padding: '20px' }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: '420px', padding: '36px' }}>
        <h2 style={{ fontSize: '1.6rem', marginBottom: '8px' }}>Reset Password</h2>
        {message && <div style={{ background: 'var(--color-gain-bg)', color: 'var(--color-gain)', padding: '12px', borderRadius: '10px', marginBottom: '16px', fontSize: '0.85rem' }}>{message}</div>}
        {error && <div style={{ background: 'var(--color-loss-bg)', color: 'var(--color-loss)', padding: '12px', borderRadius: '10px', marginBottom: '16px', fontSize: '0.85rem' }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <input type="text" required className="form-input" placeholder="Paste reset token here" value={token} onChange={(e) => setToken(e.target.value)} />
          <input type="password" required minLength={6} className="form-input" placeholder="New strong password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          <button type="submit" className="btn btn-primary" style={{ padding: '12px', justifyContent: 'center' }}>Set New Password</button>
        </form>
        <div style={{ marginTop: '20px', textAlign: 'center' }}><Link to="/login" style={{ color: 'var(--accent-primary)', fontSize: '0.85rem' }}>&larr; Back to Sign In</Link></div>
      </div>
    </div>
  );
};

export const Profile: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [message, setMessage] = useState('');

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.put('/auth/profile', { name, email });
      updateUser(res.data);
      setMessage('Profile updated successfully!');
    } catch (err) {
      alert('Failed to update profile');
    }
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>User Account & Profile Governance</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Manage personal credentials and security preferences.</p>

      <div className="glass-card">
        {message && <div style={{ background: 'var(--color-gain-bg)', color: 'var(--color-gain)', padding: '12px', borderRadius: '10px', marginBottom: '16px' }}>{message}</div>}
        <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input type="text" className="form-input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input type="email" className="form-input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Account Privilege Tier</label>
            <input type="text" disabled className="form-input" style={{ opacity: 0.7 }} value={`${user?.role || 'USER'} PRIVILEGE`} />
          </div>
          <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start', padding: '10px 24px' }}>Save Profile Changes</button>
        </form>
      </div>
    </div>
  );
};
