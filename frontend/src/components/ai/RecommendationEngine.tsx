import React, { useState, useEffect } from 'react';
import { Sparkles, TrendingUp, ShieldCheck, CheckCircle2, AlertCircle, ArrowRight, DollarSign, Target } from 'lucide-react';
import api from '../../services/api';
import { usePortfolio } from '../../context/PortfolioContext';
import { Link } from 'react-router-dom';

export const RecommendationEngine: React.FC = () => {
  const { formatCurrency } = usePortfolio();
  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('ALL');

  useEffect(() => {
    const fetchRecos = async () => {
      try {
        setLoading(true);
        const res = await api.get('/ai/recommendations');
        setData(res.data);
      } catch (err) {
        console.error('Failed to fetch recommendations:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRecos();
  }, []);

  if (loading || !data) {
    return <div className="glass-card animate-fade-in" style={{ padding: '40px', textAlign: 'center' }}>Loading AI Tailored Recommendations...</div>;
  }

  const recos = data.recommendations || [];
  const filtered = activeFilter === 'ALL' ? recos : recos.filter((r: any) => r.assetClass === activeFilter);
  const categories = ['ALL', 'Mutual Funds', 'Stocks', 'Gold', 'Real Estate'];

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Sparkles style={{ color: 'var(--accent-primary)' }} /> Tailored AI Investment Recommendations
          </h1>
          <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)' }}>
            Curated high-alpha opportunities matching your <strong style={{ color: 'var(--accent-primary)' }}>{data.riskCategory}</strong> ({data.riskScore}/100) institutional risk profile.
          </p>
        </div>

        <Link to="/risk-profiler" className="btn btn-secondary">
          <ShieldCheck size={16} /> Update Risk Profile
        </Link>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', marginBottom: '24px', paddingBottom: '4px' }}>
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveFilter(cat)}
            style={{
              padding: '8px 16px',
              borderRadius: '10px',
              border: '1px solid var(--border-color)',
              background: activeFilter === cat ? 'var(--accent-primary)' : 'var(--bg-tertiary)',
              color: activeFilter === cat ? '#fff' : 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '0.85rem',
              cursor: 'pointer',
              transition: 'all var(--transition-fast)'
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Recommendations Cards Grid */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {filtered.map((item: any, index: number) => {
          let riskColor = 'var(--color-info)';
          if (item.riskLevel?.includes('High')) riskColor = 'var(--color-loss)';
          if (item.riskLevel?.includes('Low')) riskColor = 'var(--color-gain)';

          return (
            <div key={index} className="glass-card animate-fade-in" style={{ padding: '24px', border: '1px solid var(--border-glow)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                    <span className="badge" style={{ background: 'var(--accent-glow)', color: 'var(--accent-primary)' }}>{item.assetClass}</span>
                    {item.symbol && <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)' }}>Symbol: {item.symbol}</span>}
                    <span className="badge" style={{ background: `${riskColor}15`, color: riskColor, border: `1px solid ${riskColor}40` }}>
                      Risk: {item.riskLevel}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.35rem', margin: 0, color: 'var(--text-primary)' }}>{item.title}</h3>
                </div>

                {/* Confidence Score Bar */}
                <div style={{ width: '160px', textAlign: 'right' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>
                    <span style={{ color: 'var(--text-muted)' }}>AI Confidence</span>
                    <span style={{ color: 'var(--accent-primary)' }}>{item.confidenceScore}%</span>
                  </div>
                  <div style={{ width: '100%', height: '8px', background: 'var(--bg-input)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${item.confidenceScore}%`, height: '100%', background: 'var(--accent-gradient)' }} />
                  </div>
                </div>
              </div>

              {/* Rationale & Target Metrics */}
              <div className="grid-3" style={{ gap: '20px', marginBottom: '20px' }}>
                <div style={{ gridColumn: 'span 2' }}>
                  <h4 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Institutional Rationale & Alpha Thesis</h4>
                  <p style={{ margin: 0, fontSize: '0.92rem', lineHeight: 1.6, color: 'var(--text-primary)' }}>{item.whyRecommended}</p>
                </div>

                <div style={{ background: 'var(--bg-tertiary)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Expected Annual Return:</span>
                    <span style={{ fontWeight: 700, color: 'var(--color-gain)' }}>+{item.expectedReturn}% p.a.</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Suggested Allocation:</span>
                    <span style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>{item.suggestedAllocationPercent}% of capital</span>
                  </div>
                  {item.currentPrice && item.targetPrice && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', borderTop: '1px dashed var(--border-color)', paddingTop: '6px' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>Target Price:</span>
                      <span style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '2px', color: 'var(--text-primary)' }}>
                        <Target size={14} style={{ color: 'var(--color-gain)' }} /> ₹{item.targetPrice.toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Pros, Cons, and Alternatives */}
              <div className="grid-3" style={{ gap: '16px', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
                <div>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-gain)', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '6px' }}>
                    <CheckCircle2 size={14} /> Key Strengths (Pros)
                  </span>
                  <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {Array.isArray(item.pros) ? item.pros.map((p: string, idx: number) => <li key={idx}>{p}</li>) : <li>Robust historical alpha</li>}
                  </ul>
                </div>

                <div>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-loss)', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '6px' }}>
                    <AlertCircle size={14} /> Risk Factors (Cons)
                  </span>
                  <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {Array.isArray(item.cons) ? item.cons.map((c: string, idx: number) => <li key={idx}>{c}</li>) : <li>Subject to market volatility</li>}
                  </ul>
                </div>

                <div>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '6px' }}>
                    💡 Alternative Fund Options
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {Array.isArray(item.alternativeOptions) ? item.alternativeOptions.map((alt: string, idx: number) => (
                      <span key={idx} className="badge" style={{ background: 'var(--bg-input)', color: 'var(--text-secondary)', fontSize: '0.75rem' }}>
                        {alt}
                      </span>
                    )) : <span className="badge">Index ETFs</span>}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
