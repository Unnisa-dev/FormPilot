export default function AnalyticsView() {
  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h2 className="font-headline" style={{ fontSize: '2.25rem', fontWeight: '800', margin: '0 0 0.5rem 0' }}>Analytics Dashboard</h2>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', lineHeight: '1.5' }}>
          Real-time metrics on your schema generation, conversational API usage, and token consumption.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
        <MetricCard icon="monitoring" label="Total Forms Generated" value="1,284" glow="var(--accent-primary)" />
        <MetricCard icon="api" label="API Requests (30d)" value="45.2k" glow="var(--accent-cyan)" />
        <MetricCard icon="memory" label="Tokens Consumed" value="1.8M" glow="#10b981" />
      </div>

      <section className="glass-panel" style={{ minHeight: '300px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '3rem', textAlign: 'center' }}>
         <div style={{ marginBottom: '1.5rem', display: 'flex', height: '64px', width: '64px', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', background: 'rgba(255,255,255,0.03)', color: 'var(--text-muted)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '32px' }}>bar_chart</span>
         </div>
         <h4 className="font-headline" style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem' }}>Visualizer Coming Soon</h4>
         <p style={{ color: 'var(--text-secondary)', maxWidth: '400px', lineHeight: '1.6' }}>
           Detailed time-series graphs for conversational requests and error rates are being wired up to the aggregation backend.
         </p>
      </section>
    </div>
  );
}

function MetricCard({ icon, label, value, glow }) {
  return (
    <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', borderLeft: `3px solid ${glow}` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{ background: 'rgba(255,255,255,0.05)', padding: '0.5rem', borderRadius: 'var(--radius-sm)', display: 'flex', color: glow }}>
          <span className="material-symbols-outlined">{icon}</span>
        </div>
        <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</span>
      </div>
      <div style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--text-primary)', fontFamily: "'Outfit', sans-serif" }}>
        {value}
      </div>
    </div>
  );
}
