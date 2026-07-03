import React from 'react';
import { Plus, Bot, Download, ArrowUpRight, Sparkles, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { usePortfolio } from '../../context/PortfolioContext';
import { NetWorthOverview } from './NetWorthOverview';
import { HealthScoreGauge } from './HealthScoreGauge';
import { DashboardCharts } from './DashboardCharts';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { recentTransactions, formatCurrency, refreshPortfolio, isLoading } = usePortfolio();

  return (
    <div className="animate-fade-in">
      {/* Welcome & Quick Actions Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', margin: 0 }}>
            Welcome back, <span style={{ color: 'var(--accent-primary)' }}>{user?.name || 'Aarav'}</span>
          </h1>
          <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Here is your institutional wealth summary and AI health assessment.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button
            onClick={refreshPortfolio}
            disabled={isLoading}
            className="btn btn-secondary"
            style={{ padding: '10px 14px' }}
            title="Refresh Live Market Data"
          >
            <RefreshCw size={16} style={{ animation: isLoading ? 'spin 1s linear infinite' : 'none' }} />
            <span>{isLoading ? 'Syncing...' : 'Refresh'}</span>
          </button>

          <Link to="/assets" className="btn btn-primary" style={{ padding: '10px 16px' }}>
            <Plus size={18} /> Add Asset
          </Link>

          <Link to="/ai-advisor" className="btn" style={{ background: 'linear-gradient(135deg, hsl(280, 80%, 60%) 0%, hsl(250, 85%, 65%) 100%)', color: '#fff', padding: '10px 16px' }}>
            <Sparkles size={18} /> AI Advisor
          </Link>

          <Link to="/reports" className="btn btn-secondary" style={{ padding: '10px 16px' }}>
            <Download size={18} /> Export
          </Link>
        </div>
      </div>

      {/* Top Net Worth & Summary Cards */}
      <NetWorthOverview />

      {/* Charts & Health Gauge Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', marginBottom: '24px' }}>
        <div style={{ minWidth: 0 }}>
          <DashboardCharts />
        </div>
        <div>
          <HealthScoreGauge />
        </div>
      </div>

      {/* Recent Transactions Preview Section */}
      <div className="glass-card animate-fade-in">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '1.15rem', margin: 0 }}>Recent Account Activity & Trades</h3>
          <Link to="/transactions" style={{ fontSize: '0.88rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
            View All Transactions <ArrowUpRight size={16} />
          </Link>
        </div>

        {recentTransactions.length === 0 ? (
          <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
            No recent transactions recorded. Add an asset or loan to get started!
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Category / Asset</th>
                  <th>Description</th>
                  <th>Date</th>
                  <th style={{ textAlign: 'right' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {recentTransactions.map((tx: any) => {
                  const isCredit = tx.type === 'SALARY' || tx.type === 'DIVIDEND' || tx.type === 'SELL';
                  return (
                    <tr key={tx.id}>
                      <td>
                        <span className={`badge ${isCredit ? 'badge-gain' : 'badge-loss'}`} style={{ fontWeight: 700 }}>
                          {tx.type}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600 }}>{tx.category}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{tx.description || '—'}</td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                        {new Date(tx.transactionDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700, color: isCredit ? 'var(--color-gain)' : 'var(--color-loss)' }}>
                        {isCredit ? '+' : '-'}{formatCurrency(tx.amount)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
