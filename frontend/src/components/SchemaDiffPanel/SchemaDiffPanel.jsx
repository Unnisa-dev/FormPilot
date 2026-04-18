import { computeSchemaDiff, formatDiffLines } from '../../utils/schemaUtils.js';

export default function SchemaDiffPanel({ previousSchema, currentSchema }) {
  if (!previousSchema || !currentSchema) {
    return null;
  }

  const diff = computeSchemaDiff(previousSchema, currentSchema);
  const lines = formatDiffLines(diff);

  if (lines.length === 0) {
    return null;
  }

  return (
    <section className="glass-panel" data-testid="schema-diff-panel">
      <header className="panel-header">
        <h4 className="font-headline" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--accent-cyan)' }}>data_object</span>
          Schema Diff
        </h4>
        <span className="badge badge-cyan">
          {lines.length} change{lines.length !== 1 ? 's' : ''}
        </span>
      </header>

      <div style={{ maxHeight: '320px', overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {lines.map((line, idx) => (
          <div
            key={idx}
            className={`diff-${line.type}`}
            style={{
              padding: '0.5rem 0.75rem',
              borderRadius: 'var(--radius-sm)',
              fontFamily: "'JetBrains Mono', Courier, monospace",
              fontSize: '0.75rem',
              lineHeight: '1.6'
            }}
          >
            {line.text}
          </div>
        ))}
      </div>
    </section>
  );
}
