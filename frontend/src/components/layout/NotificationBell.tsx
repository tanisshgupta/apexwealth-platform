import React, { useState } from 'react';
import { Bell, CheckCircle2, AlertTriangle, Sparkles, X } from 'lucide-react';

export const NotificationBell: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([
    {
      id: '1',
      title: 'AI Rebalance Suggestion',
      message: 'Your equity exposure is currently at 72%. Consider taking profits and allocating 10% to Debt/Gold.',
      type: 'RECOMMENDATION',
      time: '10 mins ago',
      read: false
    },
    {
      id: '2',
      title: 'Emergency Fund Health',
      message: 'Your emergency fund covers 6.5 months of mandatory living expenses. Safety cushion optimal.',
      type: 'SUCCESS',
      time: '2 hours ago',
      read: false
    },
    {
      id: '3',
      title: 'Tax Saving Reminder',
      message: 'Section 80C investment gap of ₹45,000 detected. Invest in ELSS Mutual Funds before fiscal year end.',
      type: 'WARNING',
      time: '1 day ago',
      read: true
    }
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  return (
    <div style={{ position: 'relative' }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          background: 'var(--bg-tertiary)',
          border: '1px solid var(--border-color)',
          color: 'var(--text-primary)',
          width: '40px',
          height: '40px',
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          position: 'relative'
        }}
      >
        <Bell size={19} />
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute',
            top: '-4px',
            right: '-4px',
            background: 'var(--color-loss)',
            color: '#fff',
            fontSize: '0.65rem',
            fontWeight: 700,
            width: '18px',
            height: '18px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="glass-card" style={{
          position: 'absolute',
          top: '50px',
          right: 0,
          width: '360px',
          maxHeight: '450px',
          overflowY: 'auto',
          zIndex: 100,
          padding: '16px',
          boxShadow: '0 20px 40px rgba(0,0,0,0.6)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
            <h4 style={{ margin: 0, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Bell size={16} /> Smart Notifications
            </h4>
            {unreadCount > 0 && (
              <button onClick={markAllRead} style={{ background: 'transparent', border: 'none', color: 'var(--accent-primary)', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 600 }}>
                Mark all read
              </button>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {notifications.map(n => (
              <div key={n.id} style={{
                padding: '12px',
                borderRadius: '10px',
                background: n.read ? 'transparent' : 'rgba(59, 130, 246, 0.08)',
                border: '1px solid var(--border-color)',
                display: 'flex',
                gap: '10px',
                alignItems: 'flex-start'
              }}>
                <div style={{ marginTop: '2px' }}>
                  {n.type === 'RECOMMENDATION' && <Sparkles size={18} style={{ color: 'var(--accent-primary)' }} />}
                  {n.type === 'SUCCESS' && <CheckCircle2 size={18} style={{ color: 'var(--color-gain)' }} />}
                  {n.type === 'WARNING' && <AlertTriangle size={18} style={{ color: 'var(--color-warning)' }} />}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h5 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 600 }}>{n.title}</h5>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{n.time}</span>
                  </div>
                  <p style={{ margin: '4px 0 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{n.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
