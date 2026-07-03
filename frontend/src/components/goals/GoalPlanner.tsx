import React, { useState, useEffect } from 'react';
import { Target, Plus, Trash2, Edit2, TrendingUp, ShieldCheck, CheckCircle2, AlertCircle, X, Award } from 'lucide-react';
import api from '../../services/api';
import { usePortfolio } from '../../context/PortfolioContext';

export const GoalPlanner: React.FC = () => {
  const { formatCurrency, refreshPortfolio } = usePortfolio();
  const [goals, setGoals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<any | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    category: 'Retirement',
    title: '',
    targetAmount: '',
    currentAmount: '0',
    targetDate: '2035-12-31',
    expectedInflationRate: '6.0',
    expectedReturnRate: '13.5'
  });

  const fetchGoals = async () => {
    try {
      setLoading(true);
      const res = await api.get('/goals');
      setGoals(res.data || []);
    } catch (err) {
      console.error('Failed to fetch goals:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const handleOpenModal = (goal?: any) => {
    if (goal) {
      setEditingGoal(goal);
      setFormData({
        category: goal.category,
        title: goal.title,
        targetAmount: String(goal.targetAmount),
        currentAmount: String(goal.currentAmount),
        targetDate: goal.targetDate ? new Date(goal.targetDate).toISOString().split('T')[0] : '2035-12-31',
        expectedInflationRate: String(goal.expectedInflationRate || 6.0),
        expectedReturnRate: String(goal.expectedReturnRate || 13.5)
      });
    } else {
      setEditingGoal(null);
      setFormData({
        category: 'Retirement',
        title: '',
        targetAmount: '',
        currentAmount: '0',
        targetDate: '2035-12-31',
        expectedInflationRate: '6.0',
        expectedReturnRate: '13.5'
      });
    }
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this financial goal?')) return;
    try {
      await api.delete(`/goals/${id}`);
      fetchGoals();
      refreshPortfolio();
    } catch (err) {
      alert('Failed to delete goal');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingGoal) {
        await api.put(`/goals/${editingGoal.id}`, {
          title: formData.title,
          targetAmount: Number(formData.targetAmount),
          currentAmount: Number(formData.currentAmount)
        });
      } else {
        await api.post('/goals', {
          ...formData,
          targetAmount: Number(formData.targetAmount),
          currentAmount: Number(formData.currentAmount),
          expectedInflationRate: Number(formData.expectedInflationRate),
          expectedReturnRate: Number(formData.expectedReturnRate)
        });
      }
      setIsModalOpen(false);
      fetchGoals();
      refreshPortfolio();
    } catch (err) {
      alert('Failed to save goal');
    }
  };

  // Live preview SIP required calculation
  const calcPreviewSip = () => {
    const target = Number(formData.targetAmount);
    const current = Number(formData.currentAmount || 0);
    const r = (Number(formData.expectedReturnRate) / 100) / 12;
    const months = Math.max(1, Math.round((new Date(formData.targetDate).getTime() - Date.now()) / (30 * 86400000)));

    if (target > current && r > 0 && months > 0) {
      const fvCurrent = current * Math.pow(1 + r, months);
      const gap = target - fvCurrent;
      if (gap <= 0) return 0;
      return Math.round((gap * r) / (Math.pow(1 + r, months) - 1));
    }
    return 0;
  };

  const categories = ['Retirement', 'Education', 'Dream House', 'Travel', 'Emergency Fund', 'Wedding', 'Business'];

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Target style={{ color: 'var(--accent-primary)' }} /> Financial Goals & SIP Planner
          </h1>
          <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)' }}>
            Plan institutional milestones with inflation-adjusted target corpus and automated SIP calculations.
          </p>
        </div>
        <button onClick={() => handleOpenModal()} className="btn btn-primary">
          <Plus size={18} /> Create New Goal
        </button>
      </div>

      {/* Goals Grid */}
      {loading ? (
        <div className="glass-card" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading financial goals...</div>
      ) : goals.length === 0 ? (
        <div className="glass-card" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
          No financial goals established yet. Click "+ Create New Goal" to start planning!
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '24px' }}>
          {goals.map((goal) => {
            const progress = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
            const isNear = progress >= 75;
            const probColor = goal.probabilityOfSuccess >= 85 ? 'var(--color-gain)' : goal.probabilityOfSuccess >= 70 ? 'var(--color-warning)' : 'var(--color-loss)';

            return (
              <div key={goal.id} className="glass-card animate-fade-in" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '16px', border: '1px solid var(--border-glow)' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <div>
                      <span className="badge" style={{ background: 'var(--bg-tertiary)', color: 'var(--accent-primary)', marginBottom: '6px' }}>
                        {goal.category}
                      </span>
                      <h3 style={{ fontSize: '1.3rem', margin: 0 }}>{goal.title}</h3>
                    </div>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button onClick={() => handleOpenModal(goal)} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '4px' }}>
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => handleDelete(goal.id)} style={{ background: 'transparent', border: 'none', color: 'var(--color-loss)', cursor: 'pointer', padding: '4px' }}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '8px' }}>
                    <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>{formatCurrency(goal.currentAmount)}</span>
                    <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>of {formatCurrency(goal.targetAmount)} Target</span>
                  </div>

                  {/* Progress Bar */}
                  <div style={{ width: '100%', height: '10px', background: 'var(--bg-input)', borderRadius: '5px', overflow: 'hidden', marginBottom: '6px' }}>
                    <div style={{ width: `${progress}%`, height: '100%', background: isNear ? 'var(--color-gain)' : 'var(--accent-gradient)', transition: 'width 0.5s ease' }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    <span>{progress}% Completed</span>
                    <span>Target Date: {new Date(goal.targetDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} ({goal.monthsRemaining} mos left)</span>
                  </div>
                </div>

                {/* SIP & Probability Footer */}
                <div style={{ background: 'var(--bg-tertiary)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Required Monthly SIP:</span>
                    <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--accent-primary)' }}>{formatCurrency(goal.monthlySipRequired)} / mo</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed var(--border-color)', paddingTop: '8px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>AI Success Probability:</span>
                    <span className="badge" style={{ background: `${probColor}15`, color: probColor, border: `1px solid ${probColor}40`, fontWeight: 700 }}>
                      <CheckCircle2 size={12} /> {goal.probabilityOfSuccess || 88}% High Chance
                    </span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)', borderTop: '1px dashed var(--border-color)', paddingTop: '6px' }}>
                    <span>Recommended Allocation:</span>
                    <span style={{ fontWeight: 600 }}>{goal.recommendedEquityPercent || 70}% Equity • {goal.recommendedDebtPercent || 20}% Debt</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0, 0, 0, 0.75)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: '16px'
        }}>
          <div className="glass-card animate-fade-in" style={{ width: '100%', maxWidth: '580px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
              <h3 style={{ margin: 0 }}>{editingGoal ? 'Edit Financial Goal' : 'Create New Goal & SIP Plan'}</h3>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={20} /></button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Goal Category *</label>
                  <select className="form-select" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Goal Title *</label>
                  <input type="text" required className="form-input" placeholder="e.g., Early Retirement Corpus, Dream House" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Target Corpus Amount (₹) *</label>
                  <input type="number" required className="form-input" placeholder="50000000" value={formData.targetAmount} onChange={(e) => setFormData({ ...formData, targetAmount: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Already Saved Amount (₹)</label>
                  <input type="number" required className="form-input" placeholder="500000" value={formData.currentAmount} onChange={(e) => setFormData({ ...formData, currentAmount: e.target.value })} />
                </div>
              </div>

              <div className="grid-3">
                <div className="form-group">
                  <label className="form-label">Target Date *</label>
                  <input type="date" required className="form-input" value={formData.targetDate} onChange={(e) => setFormData({ ...formData, targetDate: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Expected Return (%)</label>
                  <input type="number" step="any" required className="form-input" placeholder="13.5" value={formData.expectedReturnRate} onChange={(e) => setFormData({ ...formData, expectedReturnRate: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Inflation Rate (%)</label>
                  <input type="number" step="any" required className="form-input" placeholder="6.0" value={formData.expectedInflationRate} onChange={(e) => setFormData({ ...formData, expectedInflationRate: e.target.value })} />
                </div>
              </div>

              {/* Live Preview Box */}
              <div style={{ background: 'var(--bg-tertiary)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-glow)', textAlign: 'center' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 600 }}>Estimated Monthly SIP Required</span>
                <h3 style={{ fontSize: '1.8rem', fontWeight: 800, margin: '4px 0', color: 'var(--accent-primary)' }}>{formatCurrency(calcPreviewSip())} / month</h3>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Assumes {formData.expectedReturnRate}% annual compounding return</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">{editingGoal ? 'Save Changes' : 'Establish Goal Plan'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
