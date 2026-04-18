import { useState } from 'react';
import { getApiUrl } from '../../utils/api.js';

export default function ExportPanel({ schema, lastPrompt }) {
  const [toast, setToast] = useState(null);

  if (!schema) return null;

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  };

  const handleExportJson = () => {
    try {
      const blob = new Blob([JSON.stringify(schema, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'form-schema.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Schema downloaded as JSON');
    } catch {
      showToast('Failed to export', 'error');
    }
  };

  const handleCopyCode = async () => {
    try {
      const code = JSON.stringify(schema, null, 2);
      await navigator.clipboard.writeText(code);
      showToast('Schema JSON copied to clipboard');
    } catch {
      showToast('Failed to copy', 'error');
    }
  };

  const handleCopyCurl = async () => {
    try {
      const apiUrl = getApiUrl();
      const body = JSON.stringify({ prompt: lastPrompt || 'Your prompt here' });
      const curl = `curl -X POST ${apiUrl}/api/form/generate \\\n  -H "Content-Type: application/json" \\\n  -d '${body}'`;
      await navigator.clipboard.writeText(curl);
      showToast('cURL command copied to clipboard');
    } catch {
      showToast('Failed to copy', 'error');
    }
  };

  return (
    <>
      <section className="glass-panel" data-testid="export-panel">
        <header className="panel-header">
          <h4 className="font-headline" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--accent-primary)' }}>integration_instructions</span>
            Export Integration
          </h4>
        </header>

        <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <p style={{ fontSize: '0.75rem', lineHeight: '1.5', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
            Generate shareable outputs and integration-ready snippets for your frontend or API flow.
          </p>
          
          <button
            onClick={handleExportJson}
            data-testid="export-json-button"
            title="Download schema as JSON file"
            style={{
              display: 'flex', width: '100%', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', background: 'var(--bg-input)',
              color: 'var(--text-primary)', fontSize: '0.875rem', fontWeight: '500', transition: 'var(--transition-fast)'
            }}
            onMouseOver={(e) => { e.currentTarget.style.borderColor = 'var(--accent-primary)'; e.currentTarget.style.background = 'var(--bg-surface-hover)' }}
            onMouseOut={(e) => { e.currentTarget.style.borderColor = 'var(--border-subtle)'; e.currentTarget.style.background = 'var(--bg-input)' }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--accent-primary)' }}>download</span>
            Download JSON
          </button>

          <button
            onClick={handleCopyCode}
            data-testid="copy-code-button"
            title="Copy schema to clipboard"
            style={{
              display: 'flex', width: '100%', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', background: 'var(--bg-input)',
              color: 'var(--text-primary)', fontSize: '0.875rem', fontWeight: '500', transition: 'var(--transition-fast)'
            }}
            onMouseOver={(e) => { e.currentTarget.style.borderColor = 'var(--accent-primary)'; e.currentTarget.style.background = 'var(--bg-surface-hover)' }}
            onMouseOut={(e) => { e.currentTarget.style.borderColor = 'var(--border-subtle)'; e.currentTarget.style.background = 'var(--bg-input)' }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--accent-primary)' }}>content_copy</span>
            Copy Schema JSON
          </button>

          <button
            onClick={handleCopyCurl}
            data-testid="copy-curl-button"
            title="Copy cURL command to clipboard"
             style={{
              display: 'flex', width: '100%', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', background: 'var(--bg-input)',
              color: 'var(--text-primary)', fontSize: '0.875rem', fontWeight: '500', transition: 'var(--transition-fast)'
            }}
            onMouseOver={(e) => { e.currentTarget.style.borderColor = 'var(--accent-primary)'; e.currentTarget.style.background = 'var(--bg-surface-hover)' }}
            onMouseOut={(e) => { e.currentTarget.style.borderColor = 'var(--border-subtle)'; e.currentTarget.style.background = 'var(--bg-input)' }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--accent-primary)' }}>terminal</span>
            Copy cURL Command
          </button>
        </div>
      </section>

      {toast ? (
        <div className="animate-fade-in" style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 9999 }}>
          <div style={{
            background: toast.type === 'success' ? '#064e3b' : '#7f1d1d',
            border: `1px solid ${toast.type === 'success' ? '#10b981' : '#ef4444'}`,
            color: 'white', padding: '0.75rem 1.25rem', borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-neon)', fontSize: '0.875rem', fontWeight: '500'
          }}>
            {toast.message}
          </div>
        </div>
      ) : null}
    </>
  );
}
