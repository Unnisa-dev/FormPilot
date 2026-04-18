import FormRenderer from '../FormRenderer/FormRenderer.jsx';

export default function BuilderView({ schema }) {
  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', gap: '1.5rem', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem', flexWrap: 'wrap' }}>
        <div>
           <h2 className="font-headline" style={{ fontSize: '2.25rem', fontWeight: '800', margin: '0 0 0.5rem 0' }}>Schema Builder</h2>
           <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', lineHeight: '1.5' }}>
             Manually tweak constraints, types, and conditions for your current schema.
           </p>
        </div>
        <button className="btn-primary">Save Changes</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) minmax(300px, 1.2fr)', gap: '1.5rem', flex: 1, minHeight: 0 }}>
        {/* Editor Side */}
        <section className="glass-panel" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <header className="panel-header">
             <h4 className="font-headline" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
               <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--accent-primary)' }}>code</span>
               JSON Editor
             </h4>
          </header>
          <div style={{ flex: 1, background: 'var(--bg-input)' }}>
            <textarea
              className="input-base hide-scrollbar"
              readOnly
              value={JSON.stringify(schema || { message: "No schema generated yet." }, null, 2)}
              style={{ width: '100%', height: '100%', resize: 'none', border: 'none', fontFamily: "'JetBrains Mono', Courier, monospace", fontSize: '0.8rem', padding: '1.5rem' }}
            />
          </div>
        </section>

        {/* Live Preview */}
        <section style={{ display: 'flex', flexDirection: 'column' }}>
           <FormRenderer schema={schema} />
        </section>
      </div>
    </div>
  );
}
