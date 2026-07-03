import React from 'react';
import { PieChart as PieIcon, TrendingUp, ShieldCheck, DollarSign, Award, BarChart2, Activity } from 'lucide-react';
import { Bar, Doughnut } from 'react-chartjs-2';
import { usePortfolio } from '../../context/PortfolioContext';

export const PortfolioAnalytics: React.FC = () => {
  const { summary, monthlyGrowth, sectorAllocation, formatCurrency } = usePortfolio();

  if (!summary) {
    return <div className="glass-card animate-fade-in" style={{ padding: '32px', textAlign: 'center' }}>Loading Institutional Analytics...</div>;
  }

  // Bar Chart Data: Assets vs Liabilities vs Net Worth
  const barData = {
    labels: monthlyGrowth.map(m => m.month),
    datasets: [
      {
        label: 'Total Assets',
        data: monthlyGrowth.map(m => m.assets),
        backgroundColor: 'hsl(217, 91%, 60%)',
        borderRadius: 6
      },
      {
        label: 'Liabilities',
        data: monthlyGrowth.map(m => m.liabilities),
        backgroundColor: 'hsl(350, 89%, 60%)',
        borderRadius: 6
      },
      {
        label: 'Net Worth',
        data: monthlyGrowth.map(m => m.netWorth),
        backgroundColor: 'hsl(142, 71%, 45%)',
        borderRadius: 6
      }
    ]
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' as const, labels: { color: '#94a3b8', font: { family: 'Inter', size: 12 } } },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        titleColor: '#f8fafc',
        bodyColor: '#e2e8f0',
        callbacks: {
          label: (context: any) => `${context.dataset.label}: ${formatCurrency(context.raw)}`
        }
      }
    },
    scales: {
      x: { grid: { color: 'rgba(255, 255, 255, 0.04)' }, ticks: { color: '#64748b' } },
      y: { grid: { color: 'rgba(255, 255, 255, 0.04)' }, ticks: { color: '#64748b', callback: (val: any) => formatCurrency(Number(val)).replace('.00', '') } }
    }
  };

  // Sector Doughnut
  const doughnutData = {
    labels: sectorAllocation.map(s => s.sector),
    datasets: [
      {
        data: sectorAllocation.map(s => s.value),
        backgroundColor: [
          'hsl(217, 91%, 60%)', 'hsl(142, 71%, 45%)', 'hsl(250, 85%, 65%)',
          'hsl(38, 92%, 50%)', 'hsl(190, 90%, 50%)', 'hsl(350, 89%, 60%)'
        ],
        borderColor: 'var(--bg-card)',
        borderWidth: 2
      }
    ]
  };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.8rem', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Activity style={{ color: 'var(--accent-primary)' }} /> Deep-Dive Portfolio Analytics
        </h1>
        <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)' }}>
          Institutional performance attribution, XIRR/CAGR evaluation, and risk allocation breakdown.
        </p>
      </div>

      {/* Top Key Metrics */}
      <div className="grid-4" style={{ marginBottom: '24px' }}>
        <div className="gradient-card">
          <span style={{ fontSize: '0.75rem', fontWeight: 700, opacity: 0.85, textTransform: 'uppercase' }}>Annualized XIRR</span>
          <h2 style={{ fontSize: '2.2rem', fontWeight: 800, margin: '4px 0' }}>{summary.xirr.toFixed(2)}%</h2>
          <span style={{ fontSize: '0.78rem', opacity: 0.8 }}>Internal Rate of Return across all cash flows</span>
        </div>
        <div className="glass-card">
          <span className="form-label" style={{ textTransform: 'uppercase', fontSize: '0.75rem' }}>3-Year CAGR</span>
          <h3 style={{ fontSize: '1.8rem', fontWeight: 800, margin: '4px 0', color: 'var(--color-gain)' }}>{summary.cagr.toFixed(2)}%</h3>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Compound Annual Growth Rate</span>
        </div>
        <div className="glass-card">
          <span className="form-label" style={{ textTransform: 'uppercase', fontSize: '0.75rem' }}>Total Absolute Return</span>
          <h3 style={{ fontSize: '1.8rem', fontWeight: 800, margin: '4px 0', color: summary.totalGainLoss >= 0 ? 'var(--color-gain)' : 'var(--color-loss)' }}>
            {summary.totalGainLoss >= 0 ? '+' : ''}{formatCurrency(summary.totalGainLoss)}
          </h3>
          <span className={`badge ${summary.totalGainLoss >= 0 ? 'badge-gain' : 'badge-loss'}`}>
            {summary.totalGainLoss >= 0 ? '+' : ''}{summary.totalGainLossPercentage.toFixed(2)}% total
          </span>
        </div>
        <div className="glass-card">
          <span className="form-label" style={{ textTransform: 'uppercase', fontSize: '0.75rem' }}>Risk-Adjusted Alpha Score</span>
          <h3 style={{ fontSize: '1.8rem', fontWeight: 800, margin: '4px 0', color: 'var(--accent-primary)' }}>{summary.riskScore}/100</h3>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Optimal diversification factor</span>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid-2" style={{ marginBottom: '24px' }}>
        <div className="glass-card" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ marginBottom: '12px' }}>
            <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Assets vs Liabilities vs Net Worth Trend</h3>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Monthly balance sheet breakdown</span>
          </div>
          <div style={{ flex: 1, position: 'relative' }}>
            <Bar data={barData} options={barOptions} />
          </div>
        </div>

        <div className="glass-card" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ marginBottom: '12px' }}>
            <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Sector & Sub-Category Attribution</h3>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Valuation weighting across sectors</span>
          </div>
          <div style={{ flex: 1, position: 'relative' }}>
            <Doughnut data={doughnutData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right' as const, labels: { color: '#94a3b8' } } }, cutout: '65%' }} />
          </div>
        </div>
      </div>

      {/* Sector Breakdown Table */}
      <div className="glass-card">
        <h3 style={{ fontSize: '1.15rem', marginBottom: '16px' }}>Detailed Asset Allocation Ledger</h3>
        <table className="data-table">
          <thead>
            <tr>
              <th>Sector / Sub-Category</th>
              <th style={{ textAlign: 'right' }}>Valuation Amount</th>
              <th style={{ textAlign: 'right' }}>Portfolio Weight (%)</th>
              <th style={{ textAlign: 'right' }}>Recommended Target</th>
              <th style={{ textAlign: 'center' }}>Rebalance Status</th>
            </tr>
          </thead>
          <tbody>
            {sectorAllocation.map((sec, i) => {
              const isOver = sec.percentage > 40;
              return (
                <tr key={i}>
                  <td style={{ fontWeight: 700 }}>{sec.sector}</td>
                  <td style={{ textAlign: 'right', fontWeight: 700 }}>{formatCurrency(sec.value)}</td>
                  <td style={{ textAlign: 'right' }}>{sec.percentage}%</td>
                  <td style={{ textAlign: 'right', color: 'var(--text-secondary)' }}>{isOver ? '30.0%' : '15.0% - 25.0%'}</td>
                  <td style={{ textAlign: 'center' }}>
                    <span className={`badge ${isOver ? 'badge-warning' : 'badge-gain'}`}>
                      {isOver ? 'Trim / Take Profits' : 'Optimal Allocation'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
