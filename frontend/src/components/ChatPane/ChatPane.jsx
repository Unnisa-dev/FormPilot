import { useState, useRef, useEffect } from 'react';

export default function ChatPane({ messages, onSend, isLoading }) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: 0 }} data-testid="chat-pane">
      <div className="panel-header bg-darker" style={{ background: 'transparent' }}>
        <div>
          <h3 className="font-headline" style={{ fontSize: '1.125rem', fontWeight: '700', marginBottom: '0.25rem' }}>Design Assistant</h3>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Describe the form you need</p>
        </div>
        <button className="btn-icon" title="History">
          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>history</span>
        </button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {messages.length === 0 ? (
          <div style={{ 
            background: 'var(--bg-surface-solid)', 
            border: '1px solid var(--border-subtle)', 
            borderRadius: 'var(--radius-md)', 
            padding: '1rem', 
            color: 'var(--text-secondary)',
            fontSize: '0.875rem',
            lineHeight: '1.5'
          }}>
            Start with a prompt like: "Create an onboarding form for enterprise clients with conditional billing fields."
          </div>
        ) : null}

        {messages.map((msg, idx) => {
          const isUser = msg.role === 'user';
          return (
            <div key={`${msg.role}-${idx}`} className="animate-fade-in" style={{ 
              display: 'flex', gap: '0.75rem', 
              justifyContent: isUser ? 'flex-end' : 'flex-start' 
            }}>
              {!isUser ? (
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(139, 92, 246, 0.15)', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '0.25rem' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>auto_awesome</span>
                </div>
              ) : null}

              <div style={{
                maxWidth: '85%',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.875rem',
                lineHeight: '1.6',
                background: isUser ? 'linear-gradient(135deg, var(--accent-primary), var(--accent-hover))' : 'var(--bg-surface-solid)',
                color: isUser ? '#fff' : 'var(--text-primary)',
                border: isUser ? 'none' : '1px solid var(--border-subtle)',
                borderTopRightRadius: isUser ? '2px' : 'var(--radius-md)',
                borderTopLeftRadius: !isUser ? '2px' : 'var(--radius-md)',
                boxShadow: isUser ? 'var(--shadow-neon)' : 'var(--shadow-soft)'
              }}>
                {msg.type === 'clarification' && Array.isArray(msg.questions) ? (
                  <div>
                    <p style={{ fontWeight: 600, marginBottom: '0.5rem' }}>I need a bit more detail:</p>
                    <ul style={{ paddingLeft: '1.25rem', margin: 0, display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      {msg.questions.map((question, questionIndex) => (
                        <li key={`${idx}-${questionIndex}`}>{question}</li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p style={{ margin: 0 }}>{msg.content}</p>
                )}
              </div>

              {isUser ? (
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--bg-surface-hover)', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '0.25rem' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>person</span>
                </div>
              ) : null}
            </div>
          );
        })}

        {isLoading ? (
          <div className="animate-fade-in" style={{ display: 'flex', gap: '0.75rem' }}>
             <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(139, 92, 246, 0.15)', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '0.25rem', animation: 'pulse 1.5s infinite' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>model_training</span>
              </div>
              <div style={{
                background: 'var(--bg-surface-solid)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-secondary)',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-md)',
                borderTopLeftRadius: '2px',
                fontSize: '0.875rem'
              }}>
                Refining structure...
              </div>
          </div>
        ) : null}

        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} style={{ padding: '1rem', borderTop: '1px solid var(--border-subtle)', background: 'rgba(0, 0, 0, 0.2)' }}>
        <div style={{ position: 'relative', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="input-base hide-scrollbar"
            style={{ 
              minHeight: '80px', border: 'none', background: 'transparent', resize: 'none', padding: '1rem 3.5rem 1rem 1rem', fontSize: '0.875rem'
            }}
            placeholder="e.g., Add a section for pricing model..."
            disabled={isLoading}
            rows={1}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            style={{
              position: 'absolute', bottom: '0.75rem', right: '0.75rem',
              width: '36px', height: '36px',
              borderRadius: 'var(--radius-sm)',
              background: (!input.trim() || isLoading) ? 'rgba(255,255,255,0.1)' : 'var(--accent-primary)',
              color: 'white',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: (!input.trim() || isLoading) ? 'none' : 'var(--shadow-neon)',
              transition: 'var(--transition-fast)',
              cursor: (!input.trim() || isLoading) ? 'not-allowed' : 'pointer'
            }}
            title="Send message"
          >
            <span className="material-symbols-outlined" style={{ fontSize: '18px', transform: 'translate(1px, -1px)' }}>send</span>
          </button>
        </div>
      </form>
    </div>
  );
}
