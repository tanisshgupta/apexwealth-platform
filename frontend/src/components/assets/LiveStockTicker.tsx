import React, { useState } from 'react';
import { TrendingUp, TrendingDown, Search, Sparkles, PlusCircle } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';

interface LiveStockTickerProps {
  onSelectSymbol?: (symbol: string, price: number, name: string, category: string) => void;
}

export const LiveStockTicker: React.FC<LiveStockTickerProps> = ({ onSelectSymbol }) => {
  const { marketWatch, formatCurrency } = usePortfolio();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('ALL');

  const filtered = marketWatch.filter(item => {
    const matchesSearch = item.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.name.toLowerCase().includes(searchTerm.toLowerCase());
    if (filterType === 'ALL') return matchesSearch;
    if (filterType === 'STOCKS') return matchesSearch && !item.symbol.includes('_') && !item.symbol.includes('-USD');
    if (filterType === 'MFS') return matchesSearch && item.symbol.includes('_');
    if (filterType === 'COMMODITY') return matchesSearch && (item.symbol === 'GOLD' || item.symbol === 'SILVER' || item.symbol.includes('-USD'));
    return matchesSearch;
  });

  return (
    <div className="glass-card animate-fade-in" style={{ marginBottom: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
        <div>
          <h3 style={{ fontSize: '1.2rem', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TrendingUp style={{ color: 'var(--accent-primary)' }} /> Live Market Watch & Tickers
          </h3>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Simulated real-time feeds with AI technical ratings</span>
        </div>

        {/* Filter Buttons */}
        <div style={{ display: 'flex', gap: '6px', background: 'var(--bg-input)', padding: '4px', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
          {['ALL', 'STOCKS', 'MFS', 'COMMODITY'].map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              style={{
                padding: '6px 12px',
                borderRadius: '8px',
                border: 'none',
                background: filterType === type ? 'var(--accent-primary)' : 'transparent',
                color: filterType === type ? '#fff' : 'var(--text-secondary)',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all var(--transition-fast)'
              }}
            >
              {type === 'MFS' ? 'Mutual Funds' : type === 'COMMODITY' ? 'Gold & Crypto' : type}
            </button>
          ))}
        </div>
      </div>

      {/* Search Input */}
      <div style={{ position: 'relative', marginBottom: '16px' }}>
        <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input
          type="text"
          placeholder="Filter by symbol (e.g., RELIANCE.NS, TCS, AAPL, QUANT, GOLD)..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="form-input"
          style={{ paddingLeft: '40px' }}
        />
      </div>

      {/* Tickers Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px', maxHeight: '420px', overflowY: 'auto', padding: '4px' }}>
        {filtered.map((ticker) => {
          const isGain = ticker.change >= 0;
          let ratingColor = 'var(--color-info)';
          if (ticker.aiSummaryRating?.includes('BUY')) ratingColor = 'var(--color-gain)';
          if (ticker.aiSummaryRating?.includes('SELL')) ratingColor = 'var(--color-loss)';

          return (
            <div
              key={ticker.symbol}
              style={{
                padding: '18px',
                borderRadius: '14px',
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-color)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '14px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                transition: 'all var(--transition-fast)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <span style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '0.5px' }}>{ticker.symbol}</span>
                  <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '170px' }}>
                    {ticker.name}
                  </p>
                </div>
                <span className="badge" style={{ background: `${ratingColor}15`, color: ratingColor, border: `1px solid ${ratingColor}40`, fontSize: '0.7rem' }}>
                  <Sparkles size={10} /> {ticker.aiSummaryRating || 'HOLD'}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', paddingTop: '8px', borderTop: '1px dashed var(--border-color)' }}>
                <div>
                  <span style={{ fontSize: '1.15rem', fontWeight: 700 }}>₹{ticker.currentPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: isGain ? 'var(--color-gain)' : 'var(--color-loss)', display: 'flex', alignItems: 'center', gap: '2px' }}>
                    {isGain ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                    {isGain ? '+' : ''}{ticker.changePercentage}% (₹{ticker.change})
                  </div>
                </div>

                {onSelectSymbol && (
                  <button
                    onClick={() => onSelectSymbol(
                      ticker.symbol,
                      ticker.currentPrice,
                      ticker.name,
                      ticker.symbol.includes('_') ? 'Mutual Funds' : ticker.symbol === 'GOLD' || ticker.symbol === 'SILVER' ? 'Gold' : ticker.symbol.includes('-USD') ? 'Crypto' : 'Stocks'
                    )}
                    className="btn btn-primary"
                    style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                    title="Quick Add to Portfolio"
                  >
                    <PlusCircle size={14} /> Add
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
