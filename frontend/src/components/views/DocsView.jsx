export default function DocsView() {
  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h2 className="font-headline" style={{ fontSize: '2.25rem', fontWeight: '800', margin: '0 0 0.5rem 0' }}>Documentation</h2>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', lineHeight: '1.5' }}>
          Learn how to integrate the Conversational Form Engine into your own application or trigger generations via the API.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <section className="glass-panel" style={{ padding: '2rem' }}>
          <h3 className="font-headline" style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1rem', color: 'var(--text-primary)' }}>API Integration</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: '1.6' }}>
            To generate forms programmatically, send a POST request with your JSON prompt to the generation endpoint.
          </p>
          <div style={{ background: 'var(--bg-input)', padding: '1.25rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.85rem' }}>
            <span style={{ color: 'var(--accent-primary)' }}>POST</span> /api/form/generate<br/><br/>
            {`{
  "prompt": "Create an onboarding form for enterprise clients...",
  "conversationId": "optional-uuid"
}`}
          </div>
        </section>

        <section className="glass-panel" style={{ padding: '2rem' }}>
          <h3 className="font-headline" style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1rem', color: 'var(--text-primary)' }}>Supported Field Types</h3>
          <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', color: 'var(--text-secondary)', listStylePosition: 'inside' }}>
            <li><strong>String</strong> - Text inputs, textareas, emails, dates.</li>
            <li><strong>Number/Integer</strong> - Numeric steppers and validation.</li>
            <li><strong>Boolean</strong> - Toggles and checkboxes.</li>
            <li><strong>Enums</strong> - Select dropdowns.</li>
            <li><strong>Conditionals</strong> - `showWhen` logic evaluated on the client.</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
