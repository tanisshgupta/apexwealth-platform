import React, { useState, useEffect } from 'react';
import { Calculator, Zap, TrendingDown, CheckCircle2, ArrowRight } from 'lucide-react';
import api from '../../services/api';
import { usePortfolio } from '../../context/PortfolioContext';

export const DebtPayoffSimulator: React.FC = () => {
  const { formatCurrency } = usePortfolio();
  const [extraPayment, setExtraPayment] = useState<number>(10000);
  const [method, setMethod] = useState<'avalanche' | 'snowball'>('avalanche');
  const [simulation, setSimulation] = useState<any | null>(null);
  const [baseline, setBaseline] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const runSim = async () => {
      try {
        setLoading(true);
        const [simRes, baseRes] = await Promise.all([
          api.post('/liabilities/simulate-payoff', { extraMonthlyPayment: extraPayment, method }),
          api.post('/liabilities/simulate-payoff', { extraMonthlyPayment: 0, method: 'avalanche' })
        ]);
        setSimulation(simRes.data);
        setBaseline(baseRes.data);
      } catch (err) {
        console.error('Simulation error:', err);
      } finally {
        setLoading(false);
      }
    };
    runSim();
  }, [extraPayment, method]);

  if (!simulation || !baseline) {
    return <div className="glass-card animate-fade-in" style={{ padding: '32px', textAlign: 'center' }}>Loading Debt Payoff AI Simulator...</div>;
  }

  const monthsSaved = Math.max(0, baseline.monthsToPayoff - simulation.monthsToPayoff);
  const interestSaved = Math.max(0, baseline.totalInterestPaid - simulation.totalInterestPaid);

  return (
    <div className="glass-card animate-fade-in" style={{ marginBottom: '24px', border: '1px solid var(--border-glow)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
        <div>
          <h3 style={{ fontSize: '1.25rem', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Calculator style={{ color: 'var(--accent-primary)' }} /> AI Debt Payoff Accelerator Simulator
          </h3>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Compare Avalanche (Highest Interest First) vs Snowball (Smallest Balance First) strategies.
          </span>
        </div>

        {/* Method Switcher */}
        <div style={{ display: 'flex', gap: '8px', background: 'var(--bg-input)', padding: '4px', borderRadius: '10px' }}>
          <button
            onClick={() => setMethod('avalanche')}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              border: 'none',
              background: method === 'avalanche' ? 'var(--accent-primary)' : 'transparent',
              color: method === 'avalanche' ? '#fff' : 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '0.82rem',
              cursor: 'pointer'
            }}
          >
            ⚡ Avalanche (Save Most Interest)
          </button>
          <button
            onClick={() => setMethod('snowball')}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              border: 'none',
              background: method === 'snowball' ? 'var(--accent-primary)' : 'transparent',
              color: method === 'snowball' ? '#fff' : 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '0.82rem',
              cursor: 'pointer'
            }}
          >
            ⛄ Snowball (Quickest Wins)
          </button>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'center', marginBottom: '24px' }}>
        {/* Slider Controls */}
        <div style={{ background: 'var(--bg-tertiary)', padding: '20px', borderRadius: '14px', border: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Extra Monthly Principal Payment:</span>
            <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--accent-primary)' }}>{formatCurrency(extraPayment)}</span>
          </div>
          <input
            type="range"
            min="0"
            max="100000"
            step="2500"
            value={extraPayment}
            onChange={(e) => setExtraPayment(Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--accent-primary)', cursor: 'pointer' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            <span>₹0 (Minimum EMIs)</span>
            <span>₹50,000</span>
            <span>₹1,00,000 / month</span>
          </div>
        </div>

        {/* Impact Badges */}
        <div className="grid-2" style={{ gap: '16px' }}>
          <div style={{ background: 'var(--color-gain-bg)', border: '1px solid var(--color-gain-border)', padding: '16px', borderRadius: '14px', textAlign: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-gain)', textTransform: 'uppercase' }}>Interest Saved</span>
            <h4 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '4px 0', color: 'var(--color-gain)' }}>{formatCurrency(interestSaved)}</h4>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>vs minimum EMI payments</span>
          </div>
          <div style={{ background: 'rgba(59, 130, 246, 0.12)', border: '1px solid var(--border-glow)', padding: '16px', borderRadius: '14px', textAlign: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-primary)', textTransform: 'uppercase' }}>Time Saved</span>
            <h4 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '4px 0', color: 'var(--text-primary)' }}>
              {monthsSaved > 12 ? `${(monthsSaved / 12).toFixed(1)} Years` : `${monthsSaved} Months`}
            </h4>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Debt-free by {new Date(Date.now() + simulation.monthsToPayoff * 30 * 86400000).getFullYear()}</span>
          </div>
        </div>
      </div>

      {/* Schedule Table */}
      {simulation.schedule && simulation.schedule.length > 0 && (
        <div>
          <h4 style={{ fontSize: '0.95rem', marginBottom: '10px', color: 'var(--text-secondary)' }}>Projected Amortization Milestones</h4>
          <div style={{ overflowX: 'auto', maxHeight: '200px', overflowY: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Milestone Timeline</th>
                  <th style={{ textAlign: 'right' }}>Remaining Total Debt</th>
                  <th style={{ textAlign: 'right' }}>Total Interest Paid So Far</th>
                  <th style={{ textAlign: 'right' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {simulation.schedule.map((item: any, idx: number) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: 600 }}>Month {item.month} ({new Date(Date.now() + item.month * 30 * 86400000).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })})</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>{formatCurrency(item.remainingBalance)}</td>
                    <td style={{ textAlign: 'right', color: 'var(--color-loss)' }}>{formatCurrency(item.interestPaidSoFar)}</td>
                    <td style={{ textAlign: 'right' }}>
                      {item.remainingBalance <= 10 ? (
                        <span className="badge badge-gain"><CheckCircle2 size={12} /> 100% Debt Free</span>
                      ) : (
                        <span className="badge badge-info">In Progress</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
