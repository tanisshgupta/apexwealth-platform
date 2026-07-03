import React, { useState } from 'react';
import { ShieldCheck, Sparkles, CheckCircle2, ArrowRight, RefreshCw, Award } from 'lucide-react';
import api from '../../services/api';
import { usePortfolio } from '../../context/PortfolioContext';
import { Link } from 'react-router-dom';

export const RiskQuestionnaire: React.FC = () => {
  const { refreshPortfolio, formatCurrency } = usePortfolio();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    age: '34',
    occupation: 'Software Engineer',
    annualIncome: '2400000',
    dependents: '2',
    monthlyExpenses: '80000',
    investmentHorizon: 'Long Term (7+ yrs)',
    emergencyFundMonths: '6',
    pastExperience: 'Advanced',
    marketCrashReaction: 'Buy More',
    investmentObjective: 'Aggressive Growth',
    liquidityRequirement: 'Medium',
    expectedReturns: '15.0',
    riskAppetite: 'High'
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await api.post('/ai/profile', {
        ...formData,
        age: Number(formData.age),
        annualIncome: Number(formData.annualIncome),
        dependents: Number(formData.dependents),
        monthlyExpenses: Number(formData.monthlyExpenses),
        emergencyFundMonths: Number(formData.emergencyFundMonths),
        expectedReturns: Number(formData.expectedReturns)
      });
      setResult(res.data);
      refreshPortfolio();
    } catch (err) {
      alert('Failed to save risk assessment.');
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    return (
      <div className="glass-card animate-fade-in" style={{ padding: '36px', maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
        <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto', color: '#fff' }}>
          <Award size={34} />
        </div>
        <h2 style={{ fontSize: '2rem', margin: '0 0 8px 0' }}>Risk Profiling Complete!</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: '24px' }}>
          Our institutional AI model has evaluated your loss tolerance, liquidity demands, and investment horizon.
        </p>

        <div className="grid-2" style={{ gap: '20px', marginBottom: '32px', textAlign: 'left' }}>
          <div style={{ background: 'var(--bg-tertiary)', padding: '24px', borderRadius: '16px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Institutional Risk Score</span>
            <h3 style={{ fontSize: '3.5rem', fontWeight: 800, margin: '8px 0', color: 'var(--accent-primary)' }}>{result.riskScore}</h3>
            <span className="badge" style={{ background: 'var(--accent-glow)', color: 'var(--accent-primary)', fontSize: '0.9rem', padding: '6px 16px' }}>
              {result.riskCategory} Investor
            </span>
          </div>

          <div style={{ background: 'var(--bg-tertiary)', padding: '24px', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
            <h4 style={{ margin: '0 0 12px 0', fontSize: '1rem' }}>Tailored Asset Allocation Target</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.9rem' }}>📈 Equities & Small/Mid MFs:</span>
                <span style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>{result.riskScore > 70 ? '75%' : result.riskScore > 50 ? '60%' : '35%'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.9rem' }}>🏦 Debt, PPF & Fixed Income:</span>
                <span style={{ fontWeight: 700, color: 'var(--color-gain)' }}>{result.riskScore > 70 ? '15%' : result.riskScore > 50 ? '30%' : '55%'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.9rem' }}>🥇 Gold SGBs & Commodities:</span>
                <span style={{ fontWeight: 700, color: 'hsl(38, 92%, 50%)' }}>10%</span>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
          <button onClick={() => setResult(null)} className="btn btn-secondary">
            <RefreshCw size={16} /> Retake Assessment
          </button>
          <Link to="/recommendations" className="btn btn-primary">
            View Tailored Recommendations <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.8rem', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
          <ShieldCheck style={{ color: 'var(--accent-primary)' }} /> Institutional Risk Profiler
        </h1>
        <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)' }}>
          Determine your institutional risk score and receive customized asset allocation targets.
        </p>
      </div>

      <div className="glass-card" style={{ padding: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
          <span style={{ fontWeight: 700, color: 'var(--accent-primary)', fontSize: '0.9rem' }}>Step {step} of 3</span>
          <div style={{ display: 'flex', gap: '6px' }}>
            {[1, 2, 3].map(i => (
              <div key={i} style={{ width: '32px', height: '6px', borderRadius: '3px', background: step >= i ? 'var(--accent-primary)' : 'var(--border-color)', transition: 'all var(--transition-fast)' }} />
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {step === 1 && (
            <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h3 style={{ fontSize: '1.2rem', margin: 0 }}>Financial Profile & Capacity</h3>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Current Age *</label>
                  <input type="number" required className="form-input" value={formData.age} onChange={(e) => setFormData({ ...formData, age: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Occupation / Profession *</label>
                  <input type="text" required className="form-input" value={formData.occupation} onChange={(e) => setFormData({ ...formData, occupation: e.target.value })} />
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Annual Income (₹) *</label>
                  <input type="number" required className="form-input" value={formData.annualIncome} onChange={(e) => setFormData({ ...formData, annualIncome: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Number of Dependents *</label>
                  <input type="number" required className="form-input" value={formData.dependents} onChange={(e) => setFormData({ ...formData, dependents: e.target.value })} />
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Monthly Living Expenses (₹) *</label>
                  <input type="number" required className="form-input" value={formData.monthlyExpenses} onChange={(e) => setFormData({ ...formData, monthlyExpenses: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Emergency Fund Reserves (Months) *</label>
                  <input type="number" step="any" required className="form-input" value={formData.emergencyFundMonths} onChange={(e) => setFormData({ ...formData, emergencyFundMonths: e.target.value })} />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h3 style={{ fontSize: '1.2rem', margin: 0 }}>Investment Horizon & Experience</h3>
              <div className="form-group">
                <label className="form-label">Primary Investment Horizon *</label>
                <select className="form-select" value={formData.investmentHorizon} onChange={(e) => setFormData({ ...formData, investmentHorizon: e.target.value })}>
                  <option value="Short Term (<3 yrs)">Short Term (&lt;3 yrs) - Preservation focus</option>
                  <option value="Medium Term (3-7 yrs)">Medium Term (3-7 yrs) - Balanced growth</option>
                  <option value="Long Term (7+ yrs)">Long Term (7+ yrs) - Aggressive compounding</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Past Experience with Stock Markets & Mutual Funds *</label>
                <select className="form-select" value={formData.pastExperience} onChange={(e) => setFormData({ ...formData, pastExperience: e.target.value })}>
                  <option value="Beginner">Beginner (Fixed deposits, gold only)</option>
                  <option value="Intermediate">Intermediate (Index funds, bluechip stocks)</option>
                  <option value="Advanced">Advanced (Direct equity, small-cap MFs, derivatives)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">If the stock market crashes by 20% in one week, what is your reaction? *</label>
                <select className="form-select" value={formData.marketCrashReaction} onChange={(e) => setFormData({ ...formData, marketCrashReaction: e.target.value })}>
                  <option value="Sell Everything">Sell Everything to stop further losses</option>
                  <option value="Hold Patiently">Hold Patiently and wait for recovery</option>
                  <option value="Buy More">Buy More agressively at discounted prices</option>
                </select>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h3 style={{ fontSize: '1.2rem', margin: 0 }}>Investment Objectives & Expectations</h3>
              <div className="form-group">
                <label className="form-label">Primary Wealth Objective *</label>
                <select className="form-select" value={formData.investmentObjective} onChange={(e) => setFormData({ ...formData, investmentObjective: e.target.value })}>
                  <option value="Capital Preservation">Capital Preservation (Beat inflation safely)</option>
                  <option value="Regular Income">Regular Income (Dividends, interest payouts)</option>
                  <option value="Aggressive Growth">Aggressive Growth (Maximize long-term wealth)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Liquidity Requirement *</label>
                <select className="form-select" value={formData.liquidityRequirement} onChange={(e) => setFormData({ ...formData, liquidityRequirement: e.target.value })}>
                  <option value="High">High (May need cash within 12 months)</option>
                  <option value="Medium">Medium (No urgent plans, but keep flexibility)</option>
                  <option value="Low">Low (Can lock capital for 5+ years without touching)</option>
                </select>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Expected Annual Return (% p.a.) *</label>
                  <input type="number" step="any" required className="form-input" value={formData.expectedReturns} onChange={(e) => setFormData({ ...formData, expectedReturns: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Risk Appetite Level *</label>
                  <select className="form-select" value={formData.riskAppetite} onChange={(e) => setFormData({ ...formData, riskAppetite: e.target.value })}>
                    <option value="Low">Low (Avoid volatility)</option>
                    <option value="Moderate">Moderate (Balanced risk-reward)</option>
                    <option value="High">High (Embrace volatility for high returns)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
            {step > 1 ? (
              <button type="button" onClick={() => setStep(step - 1)} className="btn btn-secondary">Back</button>
            ) : <div />}

            {step < 3 ? (
              <button type="button" onClick={() => setStep(step + 1)} className="btn btn-primary">Next Step &rarr;</button>
            ) : (
              <button type="submit" disabled={loading} className="btn btn-primary" style={{ padding: '12px 28px' }}>
                <Sparkles size={18} /> {loading ? 'Evaluating Model...' : 'Calculate Risk Profile'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
