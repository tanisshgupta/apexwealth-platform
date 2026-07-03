import React, { useState, useEffect } from 'react';
import { FileText, Download, Trash2, Printer, Sparkles, CheckCircle2, RefreshCw } from 'lucide-react';
import api from '../../services/api';
import { usePortfolio } from '../../context/PortfolioContext';

export const ReportGenerator: React.FC = () => {
  const { summary, formatCurrency } = usePortfolio();
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [previewContent, setPreviewContent] = useState<string | null>(null);

  // Form State
  const [reportType, setReportType] = useState('Net Worth');
  const [format, setFormat] = useState('CSV');

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await api.get('/reports');
      setReports(res.data || []);
    } catch (err) {
      console.error('Failed to fetch reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setGenerating(true);
      const res = await api.post('/reports/generate', { reportType, format });
      const newRep = res.data;
      setReports(prev => [newRep, ...prev]);
      setPreviewContent(newRep.content);

      // Trigger automatic file download in browser
      const blob = new Blob([newRep.content], { type: format === 'JSON' ? 'application/json' : 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.setAttribute('download', newRep.fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      alert('Failed to generate report');
    } finally {
      setGenerating(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/reports/${id}`);
      setReports(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      alert('Failed to delete report');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.8rem', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
          <FileText style={{ color: 'var(--accent-primary)' }} /> Institutional Reports & Export Center
        </h1>
        <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)' }}>
          Generate formal audit-ready statements for Net Worth, Tax Savings (Section 80C), and Capital Gains.
        </p>
      </div>

      <div className="grid-2" style={{ gap: '24px', marginBottom: '24px' }}>
        {/* Generate Report Form Card */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
            Configure Report Parameters
          </h3>
          <form onSubmit={handleGenerate} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Select Report Statement Type *</label>
              <select className="form-select" value={reportType} onChange={(e) => setReportType(e.target.value)}>
                <option value="Net Worth">Full Net Worth Statement & Asset Attribution</option>
                <option value="Tax Report">Tax Saving (Section 80C/80D/24B) Advisory Report</option>
                <option value="Capital Gains">Realized & Unrealized Capital Gains Statement</option>
                <option value="Asset Allocation">Portfolio Asset Allocation & Rebalance Schedule</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Export File Format *</label>
              <div style={{ display: 'flex', gap: '12px' }}>
                {['CSV', 'JSON'].map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setFormat(fmt)}
                    style={{
                      flex: 1,
                      padding: '12px',
                      borderRadius: '10px',
                      border: '1px solid var(--border-color)',
                      background: format === fmt ? 'var(--accent-primary)' : 'var(--bg-tertiary)',
                      color: format === fmt ? '#fff' : 'var(--text-secondary)',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    📄 {fmt} Audit Format
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" disabled={generating} className="btn btn-primary" style={{ padding: '14px', marginTop: '8px' }}>
              <Download size={18} />
              <span>{generating ? 'Compiling Institutional Report...' : 'Generate & Download Statement'}</span>
            </button>
          </form>
        </div>

        {/* Quick Summary Preview */}
        <div className="gradient-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', opacity: 0.85 }}>Snapshot Preview</span>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, margin: '8px 0', color: '#fff' }}>
              {summary ? formatCurrency(summary.netWorth) : '₹0'}
            </h2>
            <p style={{ margin: 0, opacity: 0.9, fontSize: '0.9rem', lineHeight: 1.6 }}>
              All reports are cryptographically timestamped and formatted with precision accounting standards. Your financial health score is currently at <strong>{summary?.financialHealthScore || 76}/100</strong>.
            </p>
          </div>
          <div style={{ paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>Ready for Chartered Accountants</span>
            <button onClick={handlePrint} className="btn" style={{ background: '#fff', color: 'hsl(217, 91%, 50%)', padding: '8px 16px', fontSize: '0.82rem' }}>
              <Printer size={15} /> Print View
            </button>
          </div>
        </div>
      </div>

      {/* Live Report Preview Box if generated */}
      {previewContent && (
        <div className="glass-card animate-fade-in" style={{ marginBottom: '24px', border: '1px solid var(--border-glow)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h4 style={{ margin: 0, fontSize: '1rem', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Sparkles size={16} /> Generated Statement Preview
            </h4>
            <button onClick={() => setPreviewContent(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.8rem' }}>
              Close Preview
            </button>
          </div>
          <pre style={{
            background: 'var(--bg-input)',
            padding: '16px',
            borderRadius: '10px',
            border: '1px solid var(--border-color)',
            color: 'var(--text-primary)',
            fontSize: '0.82rem',
            overflowX: 'auto',
            maxHeight: '300px',
            fontFamily: 'monospace',
            whiteSpace: 'pre-wrap'
          }}>
            {previewContent}
          </pre>
        </div>
      )}

      {/* Past Generated Reports Ledger */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '1.15rem', margin: 0 }}>Previously Exported Statements Archive</h3>
          <button onClick={fetchReports} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
            <RefreshCw size={14} /> Refresh Archive
          </button>
        </div>

        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading statement archive...</div>
        ) : reports.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            No statements exported yet. Select parameters above and click "Generate & Download Statement"!
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Statement Title</th>
                  <th>Report Category</th>
                  <th>File Format</th>
                  <th>Export Timestamp</th>
                  <th style={{ textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((rep) => (
                  <tr key={rep.id}>
                    <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{rep.title}</td>
                    <td><span className="badge" style={{ background: 'var(--bg-input)', color: 'var(--accent-primary)' }}>{rep.reportType}</span></td>
                    <td style={{ fontWeight: 600 }}>{rep.format}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      {new Date(rep.generatedAt).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button onClick={() => handleDelete(rep.id)} title="Delete Archive" style={{ background: 'transparent', border: 'none', color: 'var(--color-loss)', cursor: 'pointer', padding: '6px' }}>
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
