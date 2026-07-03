import React from 'react';
import { Search, Filter, RotateCcw } from 'lucide-react';

interface FilterBarProps {
  filters: {
    search: string;
    type: string;
    category: string;
    startDate: string;
    endDate: string;
  };
  onFilterChange: (key: string, value: string) => void;
  onReset: () => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({ filters, onFilterChange, onReset }) => {
  const types = ['ALL', 'BUY', 'SELL', 'SALARY', 'EMI', 'DIVIDEND', 'EXPENSE'];
  const categories = ['ALL', 'Stocks', 'Mutual Funds', 'Home Loan', 'Car Loan', 'Income', 'Expense'];

  return (
    <div className="glass-card animate-fade-in" style={{ marginBottom: '20px', padding: '16px 20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>
        <Filter size={16} /> Filter & Search Transactions
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
        {/* Search */}
        <div style={{ position: 'relative', flex: '1 1 240px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search by description, ticker, keyword..."
            value={filters.search}
            onChange={(e) => onFilterChange('search', e.target.value)}
            className="form-input"
            style={{ paddingLeft: '36px', padding: '10px 14px 10px 36px', fontSize: '0.88rem' }}
          />
        </div>

        {/* Type Filter */}
        <div style={{ width: '150px' }}>
          <select
            className="form-select"
            value={filters.type}
            onChange={(e) => onFilterChange('type', e.target.value)}
            style={{ padding: '10px 12px', fontSize: '0.88rem' }}
          >
            {types.map(t => <option key={t} value={t}>Type: {t}</option>)}
          </select>
        </div>

        {/* Category Filter */}
        <div style={{ width: '160px' }}>
          <select
            className="form-select"
            value={filters.category}
            onChange={(e) => onFilterChange('category', e.target.value)}
            style={{ padding: '10px 12px', fontSize: '0.88rem' }}
          >
            {categories.map(c => <option key={c} value={c}>Cat: {c}</option>)}
          </select>
        </div>

        {/* Start Date */}
        <div style={{ width: '140px' }}>
          <input
            type="date"
            title="Start Date"
            value={filters.startDate}
            onChange={(e) => onFilterChange('startDate', e.target.value)}
            className="form-input"
            style={{ padding: '10px 12px', fontSize: '0.85rem' }}
          />
        </div>

        {/* End Date */}
        <div style={{ width: '140px' }}>
          <input
            type="date"
            title="End Date"
            value={filters.endDate}
            onChange={(e) => onFilterChange('endDate', e.target.value)}
            className="form-input"
            style={{ padding: '10px 12px', fontSize: '0.85rem' }}
          />
        </div>

        {/* Reset Button */}
        <button
          onClick={onReset}
          className="btn btn-secondary"
          style={{ padding: '10px 14px' }}
          title="Reset Filters"
        >
          <RotateCcw size={16} /> Reset
        </button>
      </div>
    </div>
  );
};
