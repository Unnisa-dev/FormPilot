import SchemaDiffPanel from '../SchemaDiffPanel/SchemaDiffPanel.jsx';

export default function SchemaView({ previousSchema, currentSchema }) {
  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem', flexWrap: 'wrap' }}>
        <div>
           <h2 className="font-headline" style={{ fontSize: '2.25rem', fontWeight: '800', margin: '0 0 0.5rem 0' }}>Schema Versioning</h2>
           <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', lineHeight: '1.5' }}>
             Track your schema evolution over time. View deep property diffs and raw artifacts.
           </p>
        </div>
      </div>

      <SchemaDiffPanel previousSchema={previousSchema} currentSchema={currentSchema} />

      <section className="glass-panel" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <header className="panel-header">
             <h4 className="font-headline" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
               <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--text-secondary)' }}>data_object</span>
               Current Payload
             </h4>
          </header>
          <div style={{ background: 'var(--bg-input)', padding: '1.5rem', maxHeight: '500px', overflowY: 'auto' }}>
            <pre style={{ margin: 0, fontFamily: "'JetBrains Mono', Courier, monospace", fontSize: '0.8rem', color: 'var(--text-primary)' }}>
               {JSON.stringify(currentSchema || { status: 'Awaiting Generation' }, null, 2)}
            </pre>
          </div>
      </section>
    </div>
  );
}
