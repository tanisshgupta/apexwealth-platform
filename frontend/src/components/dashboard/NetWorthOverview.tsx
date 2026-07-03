import React from 'react';
import { TrendingUp, TrendingDown, Shield, Award, ArrowUpRight, DollarSign, PieChart, Sparkles } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { Link } from 'react-router-dom';

export const NetWorthOverview: React.FC = () => {
  const { summary, formatCurrency, isLoading } = usePortfolio();

  if (isLoading || !summary) {
    return <div className="glass-card animate-fade-in" style={{ height: '180px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading Portfolio Analytics...</div>;
  }

  const isGain = summary.todaysGainLoss >= 0;

  return (
    <div className="grid-4 animate-fade-in" style={{ marginBottom: '24px' }}>
      {/* Net Worth Hero Card */}
      <div className="gradient-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '160px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, opacity: 0.85, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Net Worth</span>
            <h2 style={{ fontSize: '2.2rem', fontWeight: 800, margin: '4px 0', color: '#fff' }}>{formatCurrency(summary.netWorth)}</h2>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.2)', padding: '8px', borderRadius: '12px' }}>
            <Award size={22} />
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.15)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>XIRR: {summary.xirr.toFixed(1)}%</span>
            <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>| CAGR: {summary.cagr.toFixed(1)}%</span>
          </div>
          <Link to="/analytics" style={{ color: '#fff', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '2px' }}>
            Details <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>

      {/* Assets Card */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <span className="form-label" style={{ textTransform: 'uppercase', fontSize: '0.75rem' }}>Total Assets Managed</span>
            <h3 style={{ fontSize: '1.6rem', fontWeight: 700, margin: '6px 0', color: 'var(--text-primary)' }}>{formatCurrency(summary.totalAssets)}</h3>
          </div>
          <div style={{ background: 'var(--accent-glow)', color: 'var(--accent-primary)', padding: '10px', borderRadius: '12px' }}>
            <TrendingUp size={20} />
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '12px' }}>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Invested: {formatCurrency(summary.totalInvested)}</span>
          <span className={`badge ${summary.totalGainLoss >= 0 ? 'badge-gain' : 'badge-loss'}`}>
            {summary.totalGainLoss >= 0 ? '+' : ''}{summary.totalGainLossPercentage.toFixed(1)}%
          </span>
        </div>
      </div>

      {/* Liabilities Card */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <span className="form-label" style={{ textTransform: 'uppercase', fontSize: '0.75rem' }}>Total Liabilities</span>
            <h3 style={{ fontSize: '1.6rem', fontWeight: 700, margin: '6px 0', color: summary.totalLiabilities > 0 ? 'var(--color-loss)' : 'var(--color-gain)' }}>
              {formatCurrency(summary.totalLiabilities)}
            </h3>
          </div>
          <div style={{ background: 'var(--color-loss-bg)', color: 'var(--color-loss)', padding: '10px', borderRadius: '12px' }}>
            <TrendingDown size={20} />
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '12px' }}>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>DTI Ratio: {summary.debtToIncomeRatio}%</span>
          <Link to="/liabilities" style={{ fontSize: '0.8rem', fontWeight: 600 }}>Payoff Plan &rarr;</Link>
        </div>
      </div>

      {/* Today's Gain / Loss Card */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <span className="form-label" style={{ textTransform: 'uppercase', fontSize: '0.75rem' }}>Today's Gain / Loss</span>
            <h3 style={{ fontSize: '1.6rem', fontWeight: 700, margin: '6px 0', color: isGain ? 'var(--color-gain)' : 'var(--color-loss)' }}>
              {isGain ? '+' : ''}{formatCurrency(summary.todaysGainLoss)}
            </h3>
          </div>
          <div style={{ background: isGain ? 'var(--color-gain-bg)' : 'var(--color-loss-bg)', color: isGain ? 'var(--color-gain)' : 'var(--color-loss)', padding: '10px', borderRadius: '12px' }}>
            <Sparkles size={20} />
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '12px' }}>
          <span className={`badge ${isGain ? 'badge-gain' : 'badge-loss'}`}>
            {isGain ? '+' : ''}{summary.todaysGainLossPercentage.toFixed(2)}% today
          </span>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Live Feed</span>
        </div>
      </div>
    </div>
  );
};
