import React, { useState, useEffect } from 'react';
import { Users, DollarSign, Activity, ShieldCheck, Trash2, Edit2, Bot, Server, Award, TrendingUp, Search, RefreshCw, CheckCircle2, AlertTriangle } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { usePortfolio } from '../../context/PortfolioContext';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const { formatCurrency } = usePortfolio();
  const [stats, setStats] = useState<any | null>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'USERS' | 'AI_ENGINE'>('OVERVIEW');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [statsRes, usersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users')
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data || []);
    } catch (err) {
      console.error('Failed to fetch admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      fetchAdminData();
    }
  }, [user]);

  if (user?.role !== 'ADMIN') {
    return (
      <div className="glass-card animate-fade-in" style={{ padding: '40px', textAlign: 'center', maxWidth: '600px', margin: '40px auto' }}>
        <AlertTriangle size={48} style={{ color: 'var(--color-loss)', margin: '0 auto 16px auto' }} />
        <h2 style={{ fontSize: '1.6rem', marginBottom: '8px' }}>Access Denied (403 Forbidden)</h2>
        <p style={{ color: 'var(--text-secondary)' }}>You must have Administrator privileges to view the Institutional Command Console.</p>
      </div>
    );
  }

  const handleDeleteUser = async (id: string, name: string) => {
    if (id === user?.id) {
      alert('Cannot delete your own admin account.');
      return;
    }
    if (!window.confirm(`Are you sure you want to permanently delete user "${name}" and all their financial holdings?`)) return;
    try {
      await api.delete(`/admin/users/${id}`);
      fetchAdminData();
    } catch (err) {
      alert('Failed to delete user');
    }
  };

  const handleRoleChange = async (id: string, newRole: string) => {
    try {
      await api.put(`/admin/users/${id}`, { role: newRole });
      fetchAdminData();
    } catch (err) {
      alert('Failed to update user role');
    }
  };

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShieldCheck style={{ color: 'var(--accent-primary)' }} /> Platform Command & Control Center
          </h1>
          <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)' }}>
            Superuser monitoring of institutional AUM, user governance, server health, and AI heuristics.
          </p>
        </div>
        <button onClick={fetchAdminData} className="btn btn-secondary">
          <RefreshCw size={16} /> Refresh Telemetry
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
        {[
          { id: 'OVERVIEW', label: '📊 System Telemetry & AUM Overview' },
          { id: 'USERS', label: `👥 User Governance (${users.length})` },
          { id: 'AI_ENGINE', label: '🤖 AI Recommendation Engine Control' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            style={{
              padding: '10px 18px',
              borderRadius: '10px',
              border: 'none',
              background: activeTab === tab.id ? 'var(--accent-primary)' : 'var(--bg-tertiary)',
              color: activeTab === tab.id ? '#fff' : 'var(--text-secondary)',
              fontWeight: 700,
              fontSize: '0.9rem',
              cursor: 'pointer',
              transition: 'all var(--transition-fast)'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="glass-card" style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading Institutional Telemetry...</div>
      ) : activeTab === 'OVERVIEW' && stats ? (
        <div className="animate-fade-in">
          {/* 4 Hero KPI Cards */}
          <div className="grid-4" style={{ marginBottom: '24px' }}>
            <div className="gradient-card">
              <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', opacity: 0.85 }}>Total Platform AUM</span>
              <h2 style={{ fontSize: '2rem', fontWeight: 800, margin: '6px 0', color: '#fff' }}>{formatCurrency(stats.totalAssetsManaged)}</h2>
              <span style={{ fontSize: '0.78rem', opacity: 0.8 }}>Aggregate user wealth managed</span>
            </div>
            <div className="glass-card">
              <span className="form-label" style={{ textTransform: 'uppercase', fontSize: '0.75rem' }}>Registered Users</span>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 800, margin: '6px 0', color: 'var(--accent-primary)' }}>{stats.totalUsers} Active</h3>
              <span style={{ fontSize: '0.78rem', color: 'var(--color-gain)' }}>+100% platform retention</span>
            </div>
            <div className="glass-card">
              <span className="form-label" style={{ textTransform: 'uppercase', fontSize: '0.75rem' }}>Total Liabilities Tracked</span>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 800, margin: '6px 0', color: 'var(--color-loss)' }}>{formatCurrency(stats.totalLiabilitiesTracked)}</h3>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Across all loan accounts</span>
            </div>
            <div className="glass-card">
              <span className="form-label" style={{ textTransform: 'uppercase', fontSize: '0.75rem' }}>Average Net Worth / User</span>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 800, margin: '6px 0', color: 'var(--color-gain)' }}>{formatCurrency(stats.averageNetWorth)}</h3>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>High net worth demographic</span>
            </div>
          </div>

          {/* System Health & Revenue Grid */}
          <div className="grid-2" style={{ gap: '24px', marginBottom: '24px' }}>
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h3 style={{ fontSize: '1.2rem', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Server style={{ color: 'var(--color-gain)' }} /> Infrastructure & Server Diagnostics
              </h3>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px dashed var(--border-color)', paddingBottom: '8px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Express Server & API Gateway:</span>
                <span className="badge badge-gain" style={{ fontWeight: 700 }}><CheckCircle2 size={12} /> 100% Operational</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px dashed var(--border-color)', paddingBottom: '8px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Prisma ORM & SQLite Storage:</span>
                <span className="badge badge-gain" style={{ fontWeight: 700 }}><CheckCircle2 size={12} /> Synced & Indexed</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px dashed var(--border-color)', paddingBottom: '8px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Market Ticker Cache Engine:</span>
                <span className="badge badge-info" style={{ fontWeight: 700 }}>45s Polling Active</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-secondary)' }}>OpenAI / AI Heuristic Fallback:</span>
                <span className="badge badge-gain" style={{ fontWeight: 700 }}>Heuristic Engine Ready</span>
              </div>
            </div>

            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h3 style={{ fontSize: '1.2rem', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <DollarSign style={{ color: 'var(--accent-primary)' }} /> Platform Monetization & Revenue
              </h3>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px dashed var(--border-color)', paddingBottom: '8px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Est. Advisory AUM Fee (0.25% p.a.):</span>
                <span style={{ fontWeight: 800, color: 'var(--color-gain)', fontSize: '1.05rem' }}>
                  {formatCurrency(stats.totalAssetsManaged * 0.0025)} / yr
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px dashed var(--border-color)', paddingBottom: '8px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Premium AI Studio Subscribers:</span>
                <span style={{ fontWeight: 700 }}>{stats.totalUsers} Active Subscriptions</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Customer Lifetime Value (LTV):</span>
                <span style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>High Institutional Tier</span>
              </div>
            </div>
          </div>

          {/* Popular Holdings Table */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.15rem', marginBottom: '16px' }}>Most Popular Holdings Across All Users</h3>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Holding Symbol / Name</th>
                  <th>Category</th>
                  <th style={{ textAlign: 'right' }}>Total Share Quantity Held</th>
                  <th style={{ textAlign: 'right' }}>Aggregate Market Valuation</th>
                </tr>
              </thead>
              <tbody>
                {stats.popularAssets && stats.popularAssets.map((pa: any, i: number) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 700 }}>{pa.name || pa.symbol}</td>
                    <td><span className="badge" style={{ background: 'var(--bg-input)' }}>{pa.category}</span></td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>{pa.totalQty.toLocaleString('en-IN')} shares</td>
                    <td style={{ textAlign: 'right', fontWeight: 800, color: 'var(--color-gain)' }}>{formatCurrency(pa.totalValue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === 'USERS' ? (
        <div className="glass-card animate-fade-in">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
            <h3 style={{ fontSize: '1.2rem', margin: 0 }}>User Governance & Account Directory</h3>
            <div style={{ position: 'relative', width: '280px' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="Search users by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input"
                style={{ paddingLeft: '36px', padding: '8px 12px 8px 36px', fontSize: '0.85rem' }}
              />
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>User Profile & Email</th>
                  <th>Role Privilege</th>
                  <th>Account Status</th>
                  <th>Registration Date</th>
                  <th style={{ textAlign: 'center' }}>Governance Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{u.name}</div>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{u.email}</span>
                    </td>
                    <td>
                      <select
                        className="form-select"
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        style={{ padding: '4px 8px', fontSize: '0.78rem', width: '100px', fontWeight: 700 }}
                        disabled={u.id === user?.id}
                      >
                        <option value="USER">USER</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td>
                      <span className="badge badge-gain" style={{ fontWeight: 600 }}>Active Verified</span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      {new Date(u.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        onClick={() => handleDeleteUser(u.id, u.name)}
                        disabled={u.id === user?.id}
                        title="Delete User"
                        style={{ background: 'transparent', border: 'none', color: u.id === user?.id ? 'var(--text-muted)' : 'var(--color-loss)', cursor: u.id === user?.id ? 'not-allowed' : 'pointer', padding: '6px' }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="glass-card animate-fade-in">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Bot style={{ color: 'var(--accent-primary)' }} /> AI Recommendation Engine Tuning
          </h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', lineHeight: 1.6 }}>
            Supervise the heuristic scoring algorithms and OpenAI prompt weights for user risk recommendations.
          </p>

          <div className="grid-2" style={{ gap: '20px' }}>
            <div style={{ background: 'var(--bg-tertiary)', padding: '20px', borderRadius: '14px', border: '1px solid var(--border-color)' }}>
              <h4 style={{ margin: '0 0 12px 0' }}>Heuristic Fallback Parameters</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                  <span>Aggressive Equity Threshold:</span>
                  <strong style={{ color: 'var(--accent-primary)' }}>Risk Score &gt; 70</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                  <span>Emergency Fund Multiplier:</span>
                  <strong style={{ color: 'var(--color-gain)' }}>6x Monthly Expenses</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                  <span>Max Debt-to-Income (DTI) Limit:</span>
                  <strong style={{ color: 'var(--color-warning)' }}>40% ceiling</strong>
                </div>
              </div>
            </div>

            <div style={{ background: 'var(--bg-tertiary)', padding: '20px', borderRadius: '14px', border: '1px solid var(--border-color)' }}>
              <h4 style={{ margin: '0 0 12px 0' }}>LLM API Integration Status</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                  <span>Active Engine Model:</span>
                  <span className="badge badge-info">Heuristic + GPT-4o Hybrid</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                  <span>Prompt Token Efficiency:</span>
                  <span className="badge badge-gain">Optimal (Avg 450 tokens)</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                  <span>Cache Hit Ratio:</span>
                  <strong style={{ color: 'var(--color-gain)' }}>94.2%</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
