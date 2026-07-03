import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, TrendingUp, TrendingDown, DollarSign, Building, Coins, Wallet, Landmark, Shield, X } from 'lucide-react';
import api from '../../services/api';
import { usePortfolio } from '../../context/PortfolioContext';
import { LiveStockTicker } from './LiveStockTicker';

export const AssetManager: React.FC = () => {
  const { formatCurrency, refreshPortfolio } = usePortfolio();
  const [assets, setAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<any | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    category: 'Stocks',
    subCategory: 'Large Cap',
    name: '',
    symbol: '',
    quantity: '1',
    buyPrice: '',
    currentPrice: '',
    purchaseDate: new Date().toISOString().split('T')[0],
    institutionName: '',
    accountNumber: '',
    notes: ''
  });

  const fetchAssets = async () => {
    try {
      setLoading(true);
      const res = await api.get('/assets');
      setAssets(res.data || []);
    } catch (err) {
      console.error('Failed to fetch assets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, []);

  const categories = ['ALL', 'Stocks', 'Mutual Funds', 'Real Estate', 'Gold', 'Crypto', 'Bank Accounts', 'PPF'];

  const filteredAssets = activeTab === 'ALL' ? assets : assets.filter(a => a.category === activeTab);

  const totalCurrentValue = filteredAssets.reduce((acc, a) => acc + (a.quantity * a.currentPrice), 0);
  const totalInvestedValue = filteredAssets.reduce((acc, a) => acc + (a.quantity * a.buyPrice), 0);
  const netGainLoss = totalCurrentValue - totalInvestedValue;
  const netGainLossPct = totalInvestedValue > 0 ? (netGainLoss / totalInvestedValue) * 100 : 0;

  const handleOpenModal = (preset?: { symbol?: string; price?: number; name?: string; category?: string }) => {
    setEditingAsset(null);
    if (preset) {
      setFormData({
        category: preset.category || 'Stocks',
        subCategory: preset.category === 'Mutual Funds' ? 'Index Fund' : 'Large Cap',
        name: preset.name || preset.symbol || '',
        symbol: preset.symbol || '',
        quantity: '10',
        buyPrice: preset.price ? String(preset.price) : '',
        currentPrice: preset.price ? String(preset.price) : '',
        purchaseDate: new Date().toISOString().split('T')[0],
        institutionName: 'Zerodha Broking',
        accountNumber: '',
        notes: `Added from Live Market Ticker`
      });
    } else {
      setFormData({
        category: 'Stocks',
        subCategory: 'Large Cap',
        name: '',
        symbol: '',
        quantity: '1',
        buyPrice: '',
        currentPrice: '',
        purchaseDate: new Date().toISOString().split('T')[0],
        institutionName: '',
        accountNumber: '',
        notes: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleEditClick = (asset: any) => {
    setEditingAsset(asset);
    setFormData({
      category: asset.category,
      subCategory: asset.subCategory || '',
      name: asset.name,
      symbol: asset.symbol || '',
      quantity: String(asset.quantity),
      buyPrice: String(asset.buyPrice),
      currentPrice: String(asset.currentPrice),
      purchaseDate: asset.purchaseDate ? new Date(asset.purchaseDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      institutionName: asset.institutionName || '',
      accountNumber: asset.accountNumber || '',
      notes: asset.notes || ''
    });
    setIsModalOpen(true);
  };

  const handleDeleteAsset = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this asset?')) return;
    try {
      await api.delete(`/assets/${id}`);
      fetchAssets();
      refreshPortfolio();
    } catch (err) {
      alert('Failed to delete asset');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingAsset) {
        await api.put(`/assets/${editingAsset.id}`, {
          quantity: Number(formData.quantity),
          buyPrice: Number(formData.buyPrice),
          currentPrice: Number(formData.currentPrice),
          notes: formData.notes,
          name: formData.name,
          institutionName: formData.institutionName
        });
      } else {
        await api.post('/assets', {
          ...formData,
          quantity: Number(formData.quantity),
          buyPrice: Number(formData.buyPrice),
          currentPrice: Number(formData.currentPrice || formData.buyPrice)
        });
      }
      setIsModalOpen(false);
      fetchAssets();
      refreshPortfolio();
    } catch (err) {
      alert('Failed to save asset. Please check inputs.');
    }
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', margin: 0 }}>Portfolio Asset Management</h1>
          <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)' }}>Track equities, mutual funds, real estate, gold, and savings accounts.</p>
        </div>
        <button onClick={() => handleOpenModal()} className="btn btn-primary">
          <Plus size={18} /> Add New Asset
        </button>
      </div>

      {/* Live Stock Ticker Integration */}
      <LiveStockTicker onSelectSymbol={(symbol, price, name, category) => handleOpenModal({ symbol, price, name, category })} />

      {/* Summary Cards Row */}
      <div className="grid-3" style={{ marginBottom: '24px' }}>
        <div className="glass-card">
          <span className="form-label" style={{ textTransform: 'uppercase', fontSize: '0.75rem' }}>Current Valuation</span>
          <h3 style={{ fontSize: '1.6rem', fontWeight: 800, margin: '4px 0' }}>{formatCurrency(totalCurrentValue)}</h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Across {filteredAssets.length} asset holdings</span>
        </div>
        <div className="glass-card">
          <span className="form-label" style={{ textTransform: 'uppercase', fontSize: '0.75rem' }}>Total Capital Invested</span>
          <h3 style={{ fontSize: '1.6rem', fontWeight: 800, margin: '4px 0' }}>{formatCurrency(totalInvestedValue)}</h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Historical purchase value</span>
        </div>
        <div className="glass-card">
          <span className="form-label" style={{ textTransform: 'uppercase', fontSize: '0.75rem' }}>Net Unrealized Gain / Loss</span>
          <h3 style={{ fontSize: '1.6rem', fontWeight: 800, margin: '4px 0', color: netGainLoss >= 0 ? 'var(--color-gain)' : 'var(--color-loss)' }}>
            {netGainLoss >= 0 ? '+' : ''}{formatCurrency(netGainLoss)}
          </h3>
          <span className={`badge ${netGainLoss >= 0 ? 'badge-gain' : 'badge-loss'}`} style={{ marginTop: '4px' }}>
            {netGainLoss >= 0 ? '+' : ''}{netGainLossPct.toFixed(2)}% total return
          </span>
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

      {/* Assets Table */}
      <div className="glass-card">
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading holdings...</div>
        ) : filteredAssets.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            No holdings found in category "{activeTab}". Click "+ Add New Asset" or select a ticker from above!
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Asset Name & Symbol</th>
                  <th>Category / Sub</th>
                  <th>Institution</th>
                  <th style={{ textAlign: 'right' }}>Qty</th>
                  <th style={{ textAlign: 'right' }}>Avg Buy Price</th>
                  <th style={{ textAlign: 'right' }}>Current Price</th>
                  <th style={{ textAlign: 'right' }}>Current Value</th>
                  <th style={{ textAlign: 'right' }}>Gain / Loss</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAssets.map(asset => {
                  const val = asset.quantity * asset.currentPrice;
                  const inv = asset.quantity * asset.buyPrice;
                  const gain = val - inv;
                  const gainPct = inv > 0 ? (gain / inv) * 100 : 0;
                  const isGain = gain >= 0;

                  return (
                    <tr key={asset.id}>
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{asset.name}</div>
                        {asset.symbol && <span style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', fontWeight: 600 }}>{asset.symbol}</span>}
                      </td>
                      <td>
                        <span className="badge" style={{ background: 'var(--bg-input)', color: 'var(--text-secondary)' }}>
                          {asset.category} {asset.subCategory ? `• ${asset.subCategory}` : ''}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>{asset.institutionName || '—'}</td>
                      <td style={{ textAlign: 'right', fontWeight: 600 }}>{asset.quantity.toLocaleString('en-IN')}</td>
                      <td style={{ textAlign: 'right', color: 'var(--text-muted)' }}>₹{asset.buyPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                      <td style={{ textAlign: 'right', fontWeight: 600 }}>₹{asset.currentPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                      <td style={{ textAlign: 'right', fontWeight: 800, color: 'var(--text-primary)' }}>{formatCurrency(val)}</td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: 700, color: isGain ? 'var(--color-gain)' : 'var(--color-loss)' }}>
                          {isGain ? '+' : ''}{formatCurrency(gain)}
                        </div>
                        <span style={{ fontSize: '0.75rem', color: isGain ? 'var(--color-gain)' : 'var(--color-loss)', fontWeight: 600 }}>
                          {isGain ? '+' : ''}{gainPct.toFixed(2)}%
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                          <button
                            onClick={() => handleEditClick(asset)}
                            title="Edit Holding"
                            style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '6px' }}
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteAsset(asset.id)}
                            title="Delete Holding"
                            style={{ background: 'transparent', border: 'none', color: 'var(--color-loss)', cursor: 'pointer', padding: '6px' }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Asset Modal */}
      {isModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 200,
          padding: '16px'
        }}>
          <div className="glass-card animate-fade-in" style={{ width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
              <h3 style={{ margin: 0 }}>{editingAsset ? 'Edit Portfolio Asset' : 'Add New Portfolio Holding'}</h3>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Asset Category *</label>
                  <select
                    className="form-select"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    {categories.filter(c => c !== 'ALL').map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Sub Category / Sector</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g., Large Cap, Tech, Apartment"
                    value={formData.subCategory}
                    onChange={(e) => setFormData({ ...formData, subCategory: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Asset Name / Title *</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    placeholder="e.g., Reliance Industries, Prestige 3-BHK"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Ticker Symbol (Optional)</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g., RELIANCE.NS, QUANT_SMALL_CAP"
                    value={formData.symbol}
                    onChange={(e) => setFormData({ ...formData, symbol: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid-3">
                <div className="form-group">
                  <label className="form-label">Quantity / Shares *</label>
                  <input
                    type="number"
                    step="any"
                    required
                    className="form-input"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Avg Buy Price (₹) *</label>
                  <input
                    type="number"
                    step="any"
                    required
                    className="form-input"
                    placeholder="2450.00"
                    value={formData.buyPrice}
                    onChange={(e) => setFormData({ ...formData, buyPrice: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Current Price (₹)</label>
                  <input
                    type="number"
                    step="any"
                    className="form-input"
                    placeholder="Defaults to Buy Price"
                    value={formData.currentPrice}
                    onChange={(e) => setFormData({ ...formData, currentPrice: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Institution / Brokerage</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g., Zerodha, Groww, SBI Bank"
                    value={formData.institutionName}
                    onChange={(e) => setFormData({ ...formData, institutionName: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Purchase Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={formData.purchaseDate}
                    onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Notes & Strategy (Optional)</label>
                <textarea
                  className="form-textarea"
                  rows={2}
                  placeholder="Long term accumulation for retirement..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingAsset ? 'Save Changes' : 'Add To Portfolio'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
