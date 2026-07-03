import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import { usePortfolio } from '../../context/PortfolioContext';

// Register ChartJS modules
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export const DashboardCharts: React.FC = () => {
  const { monthlyGrowth, sectorAllocation, formatCurrency } = usePortfolio();

  // 1. Line Chart Data (12-Month Growth)
  const lineLabels = monthlyGrowth.map(m => m.month);
  const netWorthData = monthlyGrowth.map(m => m.netWorth);
  const assetsData = monthlyGrowth.map(m => m.assets);

  const lineChartData = {
    labels: lineLabels.length > 0 ? lineLabels : ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Net Worth',
        data: netWorthData.length > 0 ? netWorthData : [100000, 115000, 130000, 142000, 160000, 185000, 210000, 240000, 275000, 310000, 350000, 395000],
        borderColor: 'hsl(217, 91%, 60%)',
        backgroundColor: 'rgba(59, 130, 246, 0.15)',
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 7
      },
      {
        label: 'Total Assets',
        data: assetsData.length > 0 ? assetsData : [120000, 135000, 150000, 165000, 185000, 210000, 235000, 265000, 300000, 335000, 380000, 425000],
        borderColor: 'hsl(142, 71%, 45%)',
        backgroundColor: 'transparent',
        borderDash: [5, 5],
        tension: 0.4,
        pointRadius: 2
      }
    ]
  };

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' as const, labels: { color: '#94a3b8', font: { family: 'Inter', size: 12 } } },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        titleColor: '#f8fafc',
        bodyColor: '#e2e8f0',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        padding: 12,
        callbacks: {
          label: (context: any) => `${context.dataset.label}: ${formatCurrency(context.raw)}`
        }
      }
    },
    scales: {
      x: { grid: { color: 'rgba(255, 255, 255, 0.04)' }, ticks: { color: '#64748b', font: { family: 'Inter' } } },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.04)' },
        ticks: { color: '#64748b', font: { family: 'Inter' }, callback: (val: any) => formatCurrency(Number(val)).replace('.00', '') }
      }
    }
  };

  // 2. Doughnut Chart Data (Sector Allocation)
  const sectorLabels = sectorAllocation.map(s => s.sector);
  const sectorValues = sectorAllocation.map(s => s.value);
  const palette = [
    'hsl(217, 91%, 60%)', 'hsl(142, 71%, 45%)', 'hsl(250, 85%, 65%)',
    'hsl(38, 92%, 50%)', 'hsl(190, 90%, 50%)', 'hsl(350, 89%, 60%)',
    'hsl(280, 80%, 60%)', 'hsl(160, 70%, 45%)'
  ];

  const doughnutData = {
    labels: sectorLabels.length > 0 ? sectorLabels : ['Large Cap Stocks', 'Index MFs', 'Real Estate', 'Gold Bonds', 'US Tech'],
    datasets: [
      {
        data: sectorValues.length > 0 ? sectorValues : [35, 25, 20, 10, 10],
        backgroundColor: palette,
        borderColor: 'var(--bg-card)',
        borderWidth: 2,
        hoverOffset: 6
      }
    ]
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'right' as const, labels: { color: '#94a3b8', font: { family: 'Inter', size: 11 }, boxWidth: 14, padding: 12 } },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        titleColor: '#f8fafc',
        bodyColor: '#e2e8f0',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        padding: 12,
        callbacks: {
          label: (context: any) => `${context.label}: ${formatCurrency(context.raw)} (${Math.round((context.raw / (sectorValues.reduce((a,b)=>a+b,0)||1))*100)}%)`
        }
      }
    },
    cutout: '70%'
  };

  return (
    <div className="grid-2" style={{ marginBottom: '24px' }}>
      {/* 12-Month Historical Growth */}
      <div className="glass-card animate-fade-in" style={{ height: '380px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Portfolio Growth Trajectory</h3>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Last 12 Months (Simulation & Actuals)</span>
        </div>
        <div style={{ flex: 1, position: 'relative' }}>
          <Line data={lineChartData} options={lineChartOptions} />
        </div>
      </div>

      {/* Sector Allocation Breakdown */}
      <div className="glass-card animate-fade-in" style={{ height: '380px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Sector & Asset Class Allocation</h3>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Real-time valuation</span>
        </div>
        <div style={{ flex: 1, position: 'relative' }}>
          <Doughnut data={doughnutData} options={doughnutOptions} />
        </div>
      </div>
    </div>
  );
};
