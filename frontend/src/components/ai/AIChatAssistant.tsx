import React, { useState, useEffect, useRef } from 'react';
import { Bot, Send, Sparkles, User, Lightbulb, RefreshCw, ArrowRight, Copy, Check, ThumbsUp, ThumbsDown } from 'lucide-react';
import api from '../../services/api';

const TypewriterText: React.FC<{ text: string; isNew?: boolean; onComplete?: () => void }> = ({ text, isNew, onComplete }) => {
  const [displayedText, setDisplayedText] = useState(isNew ? '' : text);
  const [isDone, setIsDone] = useState(!isNew);

  useEffect(() => {
    if (!isNew) {
      setDisplayedText(text);
      setIsDone(true);
      return;
    }
    let currentIndex = 0;
    const interval = setInterval(() => {
      currentIndex += 5; // Stream 5 characters per tick for smooth institutional typing speed
      if (currentIndex >= text.length) {
        setDisplayedText(text);
        setIsDone(true);
        clearInterval(interval);
        if (onComplete) onComplete();
      } else {
        setDisplayedText(text.slice(0, currentIndex));
      }
    }, 12);

    return () => clearInterval(interval);
  }, [text, isNew]);

  return (
    <div style={{ whiteSpace: 'pre-wrap' }}>
      {displayedText}
      {!isDone && (
        <span style={{
          display: 'inline-block',
          width: '8px',
          height: '16px',
          background: 'var(--accent-primary)',
          marginLeft: '4px',
          animation: 'pulseGlow 0.8s infinite',
          verticalAlign: 'middle',
          borderRadius: '2px'
        }} />
      )}
    </div>
  );
};

export const AIChatAssistant: React.FC = () => {
  const [messages, setMessages] = useState<any[]>([]);
  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [thinkingStep, setThinkingStep] = useState('Evaluating portfolio asset weights & DTI ratios...');
  const [historyLoading, setHistoryLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedbackState, setFeedbackState] = useState<{ [key: string]: 'up' | 'down' }>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchHistory = async () => {
    try {
      setHistoryLoading(true);
      const res = await api.get('/ai/chat/history');
      setMessages(res.data || []);
    } catch (err) {
      console.error('Failed to fetch chat history:', err);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleFeedback = (id: string, type: 'up' | 'down') => {
    setFeedbackState(prev => ({ ...prev, [id]: prev[id] === type ? undefined as any : type }));
  };

  const handleSendMessage = async (queryText?: string) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend || !textToSend.trim()) return;

    const userMsg = {
      id: `temp-${Date.now()}`,
      sender: 'USER',
      message: textToSend,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    if (!queryText) setInputQuery('');
    setLoading(true);
    setThinkingStep('⚡ Connecting to ApexWealth quantitative neural engine...');

    const timer1 = setTimeout(() => setThinkingStep('📊 Scanning asset holdings, valuation multiples & DTI ratios...'), 350);
    const timer2 = setTimeout(() => setThinkingStep('🧠 Synthesizing personalized institutional wealth strategy...'), 750);

    try {
      // Minimum realistic delay so the AI reasoning state feels organic and authentic
      const [res] = await Promise.all([
        api.post('/ai/chat', { query: textToSend }),
        new Promise(resolve => setTimeout(resolve, 1100))
      ]);

      const aiMsg = {
        id: res.data.id || `ai-${Date.now()}`,
        sender: 'AI',
        message: res.data.answer,
        suggestedActions: res.data.suggestedActions || [],
        timestamp: res.data.timestamp || new Date().toISOString(),
        isNew: true
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      const errorMsg = {
        id: `err-${Date.now()}`,
        sender: 'AI',
        message: '⚠️ I encountered a network error while analyzing your portfolio. Please try again in a few moments.',
        isNew: true
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      clearTimeout(timer1);
      clearTimeout(timer2);
      setLoading(false);
    }
  };

  const samplePrompts = [
    'Is my emergency fund sufficient for my living expenses?',
    'How can I optimize my portfolio for Section 80C tax savings?',
    'What is my current asset allocation vs ideal aggressive growth?',
    'Evaluate my real estate exposure vs equity mutual funds.',
    'Give me a strategy to achieve 15% CAGR over the next 10 years.'
  ];

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 140px)', minHeight: '600px', maxHeight: 'calc(100vh - 140px)', width: '100%', maxWidth: '100%', minWidth: 0, overflowX: 'hidden' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Bot style={{ color: 'var(--accent-primary)' }} /> AI Wealth Studio Assistant
          </h1>
          <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)' }}>
            Real-time financial intelligence powered by institutional heuristics and OpenAI portfolio analysis.
          </p>
        </div>
        <button onClick={fetchHistory} className="btn btn-secondary" title="Refresh Chat History">
          <RefreshCw size={16} /> Clear & Sync
        </button>
      </div>

      {/* Main Chat Area */}
      <div className="glass-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: 0 }}>
        {/* Messages List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {historyLoading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Loading AI memory & context...</div>
          ) : messages.length === 0 ? (
            <div style={{ textAlign: 'center', margin: 'auto', maxWidth: '500px', padding: '20px' }}>
              <div style={{ width: '60px', height: '60px', borderRadius: '20px', background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto', color: '#fff' }}>
                <Sparkles size={30} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>How can I help optimize your wealth today?</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '20px' }}>
                I have full institutional context of your stocks, mutual funds, real estate holdings, and loan liabilities. Ask me anything!
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', textAlign: 'left' }}>
                {samplePrompts.slice(0, 3).map((prompt, i) => (
                  <button
                    key={i}
                    onClick={() => handleSendMessage(prompt)}
                    style={{
                      padding: '12px 16px',
                      borderRadius: '12px',
                      background: 'var(--bg-tertiary)',
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-primary)',
                      fontSize: '0.85rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      transition: 'all var(--transition-fast)'
                    }}
                  >
                    <span>💡 {prompt}</span>
                    <ArrowRight size={14} style={{ color: 'var(--accent-primary)' }} />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.sender === 'USER';
              return (
                <div
                  key={msg.id}
                  style={{
                    display: 'flex',
                    gap: '14px',
                    alignSelf: isUser ? 'flex-end' : 'flex-start',
                    maxWidth: isUser ? '75%' : '85%',
                    flexDirection: isUser ? 'row-reverse' : 'row'
                  }}
                >
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    background: isUser ? 'var(--bg-tertiary)' : 'var(--accent-gradient)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: isUser ? 'var(--text-primary)' : '#fff',
                    flexShrink: 0
                  }}>
                    {isUser ? <User size={18} /> : <Bot size={18} />}
                  </div>

                  <div style={{
                    background: isUser ? 'var(--accent-primary)' : 'var(--bg-tertiary)',
                    color: isUser ? '#ffffff' : 'var(--text-primary)',
                    padding: '16px 20px',
                    borderRadius: isUser ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
                    border: isUser ? 'none' : '1px solid var(--border-color)',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    fontSize: '0.95rem',
                    lineHeight: 1.6
                  }}>
                    {/* Render message with Typewriter effect for AI responses */}
                    {isUser ? (
                      <div style={{ whiteSpace: 'pre-wrap' }}>{msg.message}</div>
                    ) : (
                      <TypewriterText text={msg.message} isNew={msg.isNew} />
                    )}

                    {/* Suggested Actions pills if present */}
                    {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                      <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px dashed var(--border-color)', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--accent-primary)', width: '100%', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Lightbulb size={12} /> Recommended Action Steps:
                        </span>
                        {msg.suggestedActions.map((act: string, idx: number) => (
                          <span key={idx} className="badge" style={{ background: 'rgba(59, 130, 246, 0.15)', color: 'var(--accent-primary)', border: '1px solid var(--border-glow)', fontSize: '0.75rem', cursor: 'pointer' }} onClick={() => handleSendMessage(act)}>
                            ✓ {act}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Interactive AI Utility Bar (Copy & Feedback) */}
                    {!isUser && (
                      <div style={{ marginTop: '12px', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '12px' }}>
                        <button
                          onClick={() => handleCopy(msg.id, msg.message)}
                          style={{ background: 'transparent', border: 'none', color: copiedId === msg.id ? '#10B981' : 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', padding: '2px 6px', borderRadius: '4px', transition: 'all 0.2s' }}
                          title="Copy Institutional Response"
                        >
                          {copiedId === msg.id ? <Check size={13} /> : <Copy size={13} />}
                          <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                        </button>
                        <div style={{ display: 'flex', gap: '4px', borderLeft: '1px solid var(--border-color)', paddingLeft: '8px' }}>
                          <button
                            onClick={() => handleFeedback(msg.id, 'up')}
                            style={{ background: feedbackState[msg.id] === 'up' ? 'rgba(16, 185, 129, 0.15)' : 'transparent', border: 'none', color: feedbackState[msg.id] === 'up' ? '#10B981' : 'var(--text-muted)', cursor: 'pointer', padding: '4px', borderRadius: '4px', display: 'flex', alignItems: 'center' }}
                            title="Helpful recommendation"
                          >
                            <ThumbsUp size={13} />
                          </button>
                          <button
                            onClick={() => handleFeedback(msg.id, 'down')}
                            style={{ background: feedbackState[msg.id] === 'down' ? 'rgba(239, 68, 68, 0.15)' : 'transparent', border: 'none', color: feedbackState[msg.id] === 'down' ? '#EF4444' : 'var(--text-muted)', cursor: 'pointer', padding: '4px', borderRadius: '4px', display: 'flex', alignItems: 'center' }}
                            title="Needs more detail"
                          >
                            <ThumbsDown size={13} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {loading && (
            <div style={{ display: 'flex', gap: '14px', alignSelf: 'flex-start', maxWidth: '85%' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', flexShrink: 0 }}>
                <Bot size={18} />
              </div>
              <div style={{ background: 'var(--bg-tertiary)', padding: '16px 24px', borderRadius: '4px 16px 16px 16px', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-primary)', animation: 'pulseGlow 0.8s infinite' }} />
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10B981', animation: 'pulseGlow 0.8s infinite 0.2s' }} />
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#8B5CF6', animation: 'pulseGlow 0.8s infinite 0.4s' }} />
                </div>
                <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{thinkingStep}</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Prompt Suggestions Bar */}
        <div style={{ padding: '12px 28px', background: 'var(--bg-tertiary)', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '10px', overflowX: 'auto', alignItems: 'center' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap' }}>
            <Sparkles size={13} /> Try asking:
          </span>
          {samplePrompts.map((p, i) => (
            <button
              key={i}
              onClick={() => handleSendMessage(p)}
              disabled={loading}
              style={{
                background: 'transparent',
                border: '1px solid var(--border-color)',
                color: 'var(--text-secondary)',
                padding: '6px 14px',
                margin: '2px 0',
                borderRadius: '20px',
                fontSize: '0.78rem',
                whiteSpace: 'nowrap',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)'
              }}
            >
              {p.length > 40 ? p.substring(0, 40) + '...' : p}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
          style={{ padding: '18px 28px', background: 'var(--bg-secondary)', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '16px' }}
        >
          <input
            type="text"
            placeholder="Ask AI Advisor about tax optimization, asset rebalancing, debt payoff..."
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            disabled={loading}
            className="form-input"
            style={{ flex: 1, padding: '14px 18px', fontSize: '0.95rem' }}
          />
          <button
            type="submit"
            disabled={loading || !inputQuery.trim()}
            className="btn btn-primary"
            style={{ padding: '0 24px', borderRadius: '10px', opacity: loading || !inputQuery.trim() ? 0.6 : 1 }}
          >
            <Send size={18} />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
