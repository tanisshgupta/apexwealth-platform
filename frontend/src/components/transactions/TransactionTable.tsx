import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, ArrowUpRight, ArrowDownRight, History, X, Wallet } from 'lucide-react';
import api from '../../services/api';
import { usePortfolio } from '../../context/PortfolioContext';
import { FilterBar } from './FilterBar';

export const TransactionTable: React.FC = () => {
  const { formatCurrency, refreshPortfolio } = usePortfolio();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [assets, setAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Filters State
  const [filters, setFilters] = useState({
    search: '',
    type: 'ALL',
    category: 'ALL',
    startDate: '',
    endDate: ''
  });

  // Form State
  const [formData, setFormData] = useState({
    type: 'BUY',
    category: 'Stocks',
    amount: '',
    quantity: '',
    pricePerUnit: '',
    transactionDate: new Date().toISOString().split('T')[0],
    description: '',
    assetId: ''
  });

  const fetchTransactions = useCallback(async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      if (filters.search) queryParams.append('search', filters.search);
      if (filters.type !== 'ALL') queryParams.append('type', filters.type);
      if (filters.category !== 'ALL') queryParams.append('category', filters.category);
      if (filters.startDate) queryParams.append('startDate', filters.startDate);
      if (filters.endDate) queryParams.append('endDate', filters.endDate);

      const res = await api.get(`/transactions?${queryParams.toString()}`);
      setTransactions(res.data || []);
    } catch (err) {
      console.error('Failed to fetch transactions:', err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const fetchAssets = async () => {
    try {
      const res = await api.get('/assets');
      setAssets(res.data || []);
    } catch (err) {}
  };

  useEffect(() => {
    fetchTransactions();
    fetchAssets();
  }, [fetchTransactions]);

  const handleFilterChange = (key: string, val: string) => {
    setFilters(prev => ({ ...prev, [key]: val }));
  };

  const handleResetFilters = () => {
    setFilters({ search: '', type: 'ALL', category: 'ALL', startDate: '', endDate: '' });
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this transaction record?')) return;
    try {
      await api.delete(`/transactions/${id}`);
      fetchTransactions();
      refreshPortfolio();
    } catch (err) {
      alert('Failed to delete transaction');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/transactions', {
        ...formData,
        amount: Number(formData.amount),
        quantity: formData.quantity ? Number(formData.quantity) : null,
        pricePerUnit: formData.pricePerUnit ? Number(formData.pricePerUnit) : null,
        assetId: formData.assetId || null
      });
      setIsModalOpen(false);
      fetchTransactions();
      refreshPortfolio();
    } catch (err) {
      alert('Failed to save transaction');
    }
  };

  // When asset is selected, autofill category
  const handleAssetSelect = (assetId: string) => {
    const asset = assets.find(a => a.id === assetId);
    if (asset) {
      setFormData(prev => ({
        ...prev,
        assetId,
        category: asset.category,
        pricePerUnit: String(asset.currentPrice),
        description: `${prev.type} trade for ${asset.name}`
      }));
    } else {
      setFormData(prev => ({ ...prev, assetId: '' }));
    }
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <History style={{ color: 'var(--accent-primary)' }} /> Financial Ledger & Trade History
          </h1>
          <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)' }}>
            Complete audit trail of asset purchases, dividend incomes, loan EMIs, and monthly salaries.
          </p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="btn btn-primary">
          <Plus size={18} /> Record Transaction
        </button>
      </div>

      {/* Filter Bar */}
      <FilterBar filters={filters} onFilterChange={handleFilterChange} onReset={handleResetFilters} />

      {/* Transactions Table */}
      <div className="glass-card">
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading ledger records...</div>
        ) : transactions.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            No transactions match current filters. Try resetting filters or clicking "+ Record Transaction"!
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Category</th>
                  <th>Description / Note</th>
                  <th>Linked Holding</th>
                  <th>Date</th>
                  <th style={{ textAlign: 'right' }}>Amount</th>
                  <th style={{ textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map(tx => {
                  const isCredit = tx.type === 'SALARY' || tx.type === 'DIVIDEND' || tx.type === 'SELL';
                  return (
                    <tr key={tx.id}>
                      <td>
                        <span className={`badge ${isCredit ? 'badge-gain' : 'badge-loss'}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          {isCredit ? <ArrowDownRight size={14} /> : <ArrowUpRight size={14} />}
                          {tx.type}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600 }}>{tx.category}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{tx.description || '—'}</td>
                      <td>
                        {tx.asset ? (
                          <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--accent-primary)' }}>{tx.asset.name}</span>
                        ) : tx.liability ? (
                          <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--color-loss)' }}>{tx.liability.name}</span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>—</span>
                        )}
                      </td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                        {new Date(tx.transactionDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 800, fontSize: '1.05rem', color: isCredit ? 'var(--color-gain)' : 'var(--color-loss)' }}>
                        {isCredit ? '+' : '-'}{formatCurrency(tx.amount)}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button onClick={() => handleDelete(tx.id)} title="Delete Record" style={{ background: 'transparent', border: 'none', color: 'var(--color-loss)', cursor: 'pointer', padding: '6px' }}>
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Record Transaction Modal */}
      {isModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0, 0, 0, 0.75)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: '16px'
        }}>
          <div className="glass-card animate-fade-in" style={{ width: '100%', maxWidth: '560px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
              <h3 style={{ margin: 0 }}>Record Financial Transaction</h3>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={20} /></button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Transaction Type *</label>
                  <select className="form-select" value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })}>
                    <option value="BUY">BUY (Asset Purchase)</option>
                    <option value="SELL">SELL (Asset Liquidation)</option>
                    <option value="SALARY">SALARY / Income</option>
                    <option value="DIVIDEND">DIVIDEND / Interest</option>
                    <option value="EMI">EMI (Loan Debit)</option>
                    <option value="EXPENSE">EXPENSE / Outflow</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <input type="text" required className="form-input" placeholder="e.g., Stocks, Home Loan, Salary" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} />
                </div>
              </div>

              {(formData.type === 'BUY' || formData.type === 'SELL' || formData.type === 'DIVIDEND') && assets.length > 0 && (
                <div className="form-group">
                  <label className="form-label">Link to Existing Asset Holding (Optional)</label>
                  <select className="form-select" value={formData.assetId} onChange={(e) => handleAssetSelect(e.target.value)}>
                    <option value="">— No Asset Linked —</option>
                    {assets.map(a => <option key={a.id} value={a.id}>{a.name} ({a.symbol || a.category})</option>)}
                  </select>
                  {formData.assetId && <span style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', marginTop: '4px' }}>✨ Automatically updates holding quantity on Buy/Sell!</span>}
                </div>
              )}

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Total Amount (₹) *</label>
                  <input type="number" step="any" required className="form-input" placeholder="45000" value={formData.amount} onChange={(e) => setFormData({ ...formData, amount: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Transaction Date *</label>
                  <input type="date" required className="form-input" value={formData.transactionDate} onChange={(e) => setFormData({ ...formData, transactionDate: e.target.value })} />
                </div>
              </div>

              {(formData.type === 'BUY' || formData.type === 'SELL') && (
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Quantity / Shares (Optional)</label>
                    <input type="number" step="any" className="form-input" placeholder="10" value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Price Per Unit (₹)</label>
                    <input type="number" step="any" className="form-input" placeholder="3125" value={formData.pricePerUnit} onChange={(e) => setFormData({ ...formData, pricePerUnit: e.target.value })} />
                  </div>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Description / Reference Note</label>
                <textarea className="form-textarea" rows={2} placeholder="Monthly SIP installment for Nifty 50 Index..." value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Record Ledger Entry</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
