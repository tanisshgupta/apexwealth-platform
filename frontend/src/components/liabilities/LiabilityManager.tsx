import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, TrendingDown, DollarSign, CreditCard, Building, ShieldCheck, X, AlertTriangle } from 'lucide-react';
import api from '../../services/api';
import { usePortfolio } from '../../context/PortfolioContext';
import { DebtPayoffSimulator } from './DebtPayoffSimulator';

export const LiabilityManager: React.FC = () => {
  const { formatCurrency, refreshPortfolio } = usePortfolio();
  const [liabilities, setLiabilities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    category: 'Home Loan',
    name: '',
    lenderName: '',
    originalAmount: '',
    outstandingAmount: '',
    interestRate: '8.5',
    monthlyEmi: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: '2040-10-01',
    notes: ''
  });

  const fetchLiabilities = async () => {
    try {
      setLoading(true);
      const res = await api.get('/liabilities');
      setLiabilities(res.data || []);
    } catch (err) {
      console.error('Failed to fetch liabilities:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiabilities();
  }, []);

  const categories = ['ALL', 'Home Loan', 'Car Loan', 'Education Loan', 'Personal Loan', 'Credit Cards', 'Mortgage'];

  const filteredLiabilities = activeTab === 'ALL' ? liabilities : liabilities.filter(l => l.category === activeTab);

  const totalDebt = filteredLiabilities.reduce((acc, l) => acc + l.outstandingAmount, 0);
  const totalEmi = filteredLiabilities.reduce((acc, l) => acc + l.monthlyEmi, 0);
  const avgInterest = filteredLiabilities.length > 0
    ? filteredLiabilities.reduce((acc, l) => acc + l.interestRate, 0) / filteredLiabilities.length
    : 0;

  const handleOpenModal = (item?: any) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        category: item.category,
        name: item.name,
        lenderName: item.lenderName,
        originalAmount: String(item.originalAmount),
        outstandingAmount: String(item.outstandingAmount),
        interestRate: String(item.interestRate),
        monthlyEmi: String(item.monthlyEmi),
        startDate: item.startDate ? new Date(item.startDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        endDate: item.endDate ? new Date(item.endDate).toISOString().split('T')[0] : '',
        notes: item.notes || ''
      });
    } else {
      setEditingItem(null);
      setFormData({
        category: 'Home Loan',
        name: '',
        lenderName: '',
        originalAmount: '',
        outstandingAmount: '',
        interestRate: '8.5',
        monthlyEmi: '',
        startDate: new Date().toISOString().split('T')[0],
        endDate: '2040-10-01',
        notes: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this liability?')) return;
    try {
      await api.delete(`/liabilities/${id}`);
      fetchLiabilities();
      refreshPortfolio();
    } catch (err) {
      alert('Failed to delete liability');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await api.put(`/liabilities/${editingItem.id}`, {
          outstandingAmount: Number(formData.outstandingAmount),
          interestRate: Number(formData.interestRate),
          monthlyEmi: Number(formData.monthlyEmi),
          notes: formData.notes,
          name: formData.name
        });
      } else {
        await api.post('/liabilities', {
          ...formData,
          originalAmount: Number(formData.originalAmount || formData.outstandingAmount),
          outstandingAmount: Number(formData.outstandingAmount),
          interestRate: Number(formData.interestRate),
          monthlyEmi: Number(formData.monthlyEmi || 0)
        });
      }
      setIsModalOpen(false);
      fetchLiabilities();
      refreshPortfolio();
    } catch (err) {
      alert('Failed to save liability');
    }
  };

  // Auto calculate EMI preview
  const calcPreviewEmi = () => {
    const p = Number(formData.outstandingAmount || formData.originalAmount);
    const r = (Number(formData.interestRate) / 100) / 12;
    const n = 180; // 15 years avg
    if (p > 0 && r > 0) {
      return Math.round((p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
    }
    return 0;
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', margin: 0 }}>Liabilities & Debt Payoff Center</h1>
          <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)' }}>Track loans, mortgages, EMIs, and simulate AI debt freedom timelines.</p>
        </div>
        <button onClick={() => handleOpenModal()} className="btn btn-primary">
          <Plus size={18} /> Add New Loan / Debt
        </button>
      </div>

      {/* AI Debt Payoff Simulator */}
      <DebtPayoffSimulator />

      {/* Summary Cards */}
      <div className="grid-3" style={{ marginBottom: '24px' }}>
        <div className="glass-card">
          <span className="form-label" style={{ textTransform: 'uppercase', fontSize: '0.75rem' }}>Total Outstanding Debt</span>
          <h3 style={{ fontSize: '1.6rem', fontWeight: 800, margin: '4px 0', color: totalDebt > 0 ? 'var(--color-loss)' : 'var(--color-gain)' }}>
            {formatCurrency(totalDebt)}
          </h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Across {filteredLiabilities.length} active liabilities</span>
        </div>
        <div className="glass-card">
          <span className="form-label" style={{ textTransform: 'uppercase', fontSize: '0.75rem' }}>Monthly EMI Outflow</span>
          <h3 style={{ fontSize: '1.6rem', fontWeight: 800, margin: '4px 0', color: 'var(--text-primary)' }}>
            {formatCurrency(totalEmi)} / mo
          </h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Mandatory monthly cash outflow</span>
        </div>
        <div className="glass-card">
          <span className="form-label" style={{ textTransform: 'uppercase', fontSize: '0.75rem' }}>Average Interest Rate</span>
          <h3 style={{ fontSize: '1.6rem', fontWeight: 800, margin: '4px 0', color: avgInterest > 10 ? 'var(--color-warning)' : 'var(--color-info)' }}>
            {avgInterest.toFixed(2)}% p.a.
          </h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Weighted cost of borrowing</span>
        </div>
      </div>

      {/* Category Tabs */}
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', marginBottom: '20px', paddingBottom: '4px' }}>
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveTab(cat)}
            style={{
              padding: '10px 18px',
              borderRadius: '12px',
              border: '1px solid var(--border-color)',
              background: activeTab === cat ? 'var(--accent-primary)' : 'var(--bg-tertiary)',
              color: activeTab === cat ? '#fff' : 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '0.88rem',
              cursor: 'pointer',
              transition: 'all var(--transition-fast)',
              whiteSpace: 'nowrap'
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Liabilities Table */}
      <div className="glass-card">
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading loans...</div>
        ) : filteredLiabilities.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            No liabilities found in category "{activeTab}". Click "+ Add New Loan / Debt" above!
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Loan Name & Account</th>
                  <th>Category</th>
                  <th>Lender / Bank</th>
                  <th style={{ textAlign: 'right' }}>Interest Rate</th>
                  <th style={{ textAlign: 'right' }}>Monthly EMI</th>
                  <th style={{ textAlign: 'right' }}>Original Loan</th>
                  <th style={{ textAlign: 'right' }}>Outstanding Debt</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLiabilities.map(item => (
                  <tr key={item.id}>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{item.name}</div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Start: {new Date(item.startDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short' })}</span>
                    </td>
                    <td>
                      <span className="badge" style={{ background: 'var(--color-loss-bg)', color: 'var(--color-loss)', border: '1px solid var(--color-loss-border)' }}>
                        {item.category}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{item.lenderName}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: item.interestRate > 10 ? 'var(--color-warning)' : 'var(--text-primary)' }}>
                      {item.interestRate}%
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {formatCurrency(item.monthlyEmi)}
                    </td>
                    <td style={{ textAlign: 'right', color: 'var(--text-muted)' }}>{formatCurrency(item.originalAmount)}</td>
                    <td style={{ textAlign: 'right', fontWeight: 800, color: 'var(--color-loss)' }}>{formatCurrency(item.outstandingAmount)}</td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                        <button onClick={() => handleOpenModal(item)} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '6px' }}>
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => handleDelete(item.id)} style={{ background: 'transparent', border: 'none', color: 'var(--color-loss)', cursor: 'pointer', padding: '6px' }}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0, 0, 0, 0.75)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: '16px'
        }}>
          <div className="glass-card animate-fade-in" style={{ width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
              <h3 style={{ margin: 0 }}>{editingItem ? 'Edit Liability' : 'Add New Loan / Debt'}</h3>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={20} /></button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Loan Category *</label>
                  <select className="form-select" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}>
                    {categories.filter(c => c !== 'ALL').map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Lender / Bank Name *</label>
                  <input type="text" required className="form-input" placeholder="e.g., HDFC Bank, SBI, ICICI" value={formData.lenderName} onChange={(e) => setFormData({ ...formData, lenderName: e.target.value })} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Loan Account / Title *</label>
                <input type="text" required className="form-input" placeholder="e.g., Whitefield Apartment Loan, Tata Nexon Car Loan" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Original Loan Amount (₹) *</label>
                  <input type="number" required className="form-input" placeholder="8500000" value={formData.originalAmount} onChange={(e) => setFormData({ ...formData, originalAmount: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Current Outstanding Debt (₹) *</label>
                  <input type="number" required className="form-input" placeholder="6850000" value={formData.outstandingAmount} onChange={(e) => setFormData({ ...formData, outstandingAmount: e.target.value })} />
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Interest Rate (% p.a.) *</label>
                  <input type="number" step="any" required className="form-input" placeholder="8.5" value={formData.interestRate} onChange={(e) => setFormData({ ...formData, interestRate: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Monthly EMI (₹)</label>
                  <input type="number" className="form-input" placeholder={`Auto preview: ~₹${calcPreviewEmi()}`} value={formData.monthlyEmi} onChange={(e) => setFormData({ ...formData, monthlyEmi: e.target.value })} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Notes / Repayment Strategy</label>
                <textarea className="form-textarea" rows={2} placeholder="Floating interest rate linked to repo..." value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">{editingItem ? 'Save Changes' : 'Add Debt'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
