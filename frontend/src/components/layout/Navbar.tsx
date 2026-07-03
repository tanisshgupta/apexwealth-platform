import React, { useState } from 'react';
import { Search, TrendingUp, TrendingDown, DollarSign, IndianRupee } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useAuth } from '../../context/AuthContext';
import { ThemeToggle } from './ThemeToggle';
import { NotificationBell } from './NotificationBell';

export const Navbar: React.FC = () => {
  const { marketWatch } = usePortfolio();
  const { user, updateUser } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');

  // Top index cards to display in navbar ticker
  const topTickers = [
    { name: 'NIFTY 50', price: 23560.40, change: 185.20, pct: 0.79 },
    { name: 'SENSEX', price: 77340.10, change: 520.40, pct: 0.68 },
    { name: 'BANKNIFTY', price: 51650.00, change: -120.50, pct: -0.23 },
    { name: 'GOLD 24K', price: 72450.00, change: 350.00, pct: 0.49 },
    { name: 'BTC-USD', price: 63450.00, change: 1350.00, pct: 2.17 },
    { name: 'ETH-USD', price: 3450.00, change: 85.00, pct: 2.52 },
  ];

  const toggleCurrency = () => {
    const nextCurr = user?.preferredCurrency === 'USD' ? 'INR' : 'USD';
    updateUser({ preferredCurrency: nextCurr });
  };

  return (
    <header style={{
      height: '72px',
      position: 'fixed',
      top: 0,
      left: '260px',
      right: 0,
      width: 'calc(100% - 260px)',
      background: 'var(--bg-secondary)',
      borderBottom: '1px solid var(--border-color)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 32px',
      gap: '24px',
      zIndex: 40
    }}>
      {/* Search Input */}
      <div style={{ position: 'relative', flex: '0 1 260px', minWidth: '180px', marginRight: '8px' }}>
        <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input
          type="text"
          placeholder="Search stocks, MFs, assets..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            width: '100%',
            padding: '10px 14px 10px 38px',
            borderRadius: '10px',
            background: 'var(--bg-input)',
            border: '1px solid var(--border-color)',
            color: 'var(--text-primary)',
            fontSize: '0.88rem',
            transition: 'all var(--transition-fast)'
          }}
        />
      </div>

      {/* Live Market Indices Marquee Ticker Bar */}
      <div className="marquee-container" title="Live Institutional Market Feed (Hover to pause)">
        <div className="marquee-content">
          {[...topTickers, ...topTickers].map((t, i) => (
            <div key={i} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              background: 'var(--bg-tertiary)',
              padding: '8px 16px',
              borderRadius: '10px',
              border: '1px solid var(--border-color)',
              whiteSpace: 'nowrap',
              flexShrink: 0,
              boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
              transition: 'all var(--transition-fast)'
            }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)' }}>{t.name}</span>
              <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>₹{t.price.toLocaleString('en-IN')}</span>
              <span style={{
                fontSize: '0.78rem',
                fontWeight: 600,
                color: t.pct >= 0 ? 'var(--color-gain)' : 'var(--color-loss)',
                display: 'flex',
                alignItems: 'center',
                gap: '3px'
              }}>
                {t.pct >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                {t.pct > 0 ? '+' : ''}{t.pct}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Right Actions: Currency, Theme, Notifications */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button
          onClick={toggleCurrency}
          title={`Switch Currency (Current: ${user?.preferredCurrency || 'INR'})`}
          style={{
            background: 'var(--bg-tertiary)',
            border: '1px solid var(--border-color)',
            color: 'var(--text-primary)',
            padding: '6px 12px',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.82rem',
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          {user?.preferredCurrency === 'USD' ? <DollarSign size={15} /> : <IndianRupee size={15} />}
          <span>{user?.preferredCurrency || 'INR'}</span>
        </button>

        <ThemeToggle />
        <NotificationBell />
      </div>
    </header>
  );
};
