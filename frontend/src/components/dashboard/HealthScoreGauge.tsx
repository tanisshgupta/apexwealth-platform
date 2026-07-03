import React from 'react';
import { ShieldCheck, AlertCircle, HeartPulse, Sparkles, ArrowRight } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { Link } from 'react-router-dom';

export const HealthScoreGauge: React.FC = () => {
  const { summary, formatCurrency } = usePortfolio();

  if (!summary) return null;

  const score = summary.financialHealthScore;
  let statusColor = 'var(--color-gain)';
  let statusText = 'Excellent Health';
  if (score < 50) {
    statusColor = 'var(--color-loss)';
    statusText = 'Needs Attention';
  } else if (score < 75) {
    statusColor = 'var(--color-warning)';
    statusText = 'Good (Moderate Risk)';
  }

  // SVG Circular progress math
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="glass-card animate-fade-in" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
        <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
          <HeartPulse style={{ color: statusColor }} /> Financial Health & Safety
        </h3>
        <span className="badge" style={{ background: 'var(--bg-tertiary)', color: statusColor, border: `1px solid ${statusColor}` }}>
          {statusText}
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '24px', margin: '12px 0' }}>
        {/* SVG Circle Gauge */}
        <div style={{ position: 'relative', width: '120px', height: '120px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="120" height="120" style={{ transform: 'rotate(-90deg)' }}>
            <circle
              cx="60"
              cy="60"
              r={radius}
              stroke="var(--border-color)"
              strokeWidth="10"
              fill="transparent"
            />
            <circle
              cx="60"
              cy="60"
              r={radius}
              stroke={statusColor}
              strokeWidth="10"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
              style={{ transition: 'stroke-dashoffset 1s ease-out' }}
            />
          </svg>
          <div style={{ position: 'absolute', textAlign: 'center' }}>
            <span style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)', display: 'block', lineHeight: 1 }}>{score}</span>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>/ 100 Score</span>
          </div>
        </div>

        {/* Health Metrics Breakdown */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px dashed var(--border-color)', paddingBottom: '6px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Emergency Fund Cushion:</span>
            <span style={{ fontSize: '0.9rem', fontWeight: 700, color: summary.emergencyFundMonths >= 6 ? 'var(--color-gain)' : 'var(--color-warning)' }}>
              {summary.emergencyFundMonths.toFixed(1)} Months
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px dashed var(--border-color)', paddingBottom: '6px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Monthly Savings Rate:</span>
            <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-primary)' }}>
              {summary.monthlySavingsRate}% ({formatCurrency(summary.monthlySavings)})
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Risk Score Assessment:</span>
            <span style={{ fontSize: '0.9rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
              {summary.riskScore}/100 <Sparkles size={14} style={{ color: 'var(--accent-primary)' }} />
            </span>
          </div>
        </div>
      </div>

      <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Target Retirement Corpus: {formatCurrency(summary.expectedRetirementCorpus)}</span>
        <Link to="/ai-advisor" style={{ fontSize: '0.82rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
          Ask AI Advisor <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
};
