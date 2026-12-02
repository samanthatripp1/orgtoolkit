function Citation({ r, muted }) {
  return (
    <p style={{ fontSize: 14.5, lineHeight: 1.6, margin: '0 0 12px', paddingLeft: '1.6em', textIndent: '-1.6em', overflowWrap: 'anywhere', color: muted ? 'var(--ink-2)' : undefined }}>
      {r.a}
      <em>{r.i}</em>
      {r.b}
    </p>
  );
}

export default function References({ D }) {
  return (
    <main className="page">
      <h1 className="h-display" style={{ marginBottom: 12 }}>References</h1>
      <p className="lead" style={{ maxWidth: '40em', marginBottom: 32 }}>
        The research behind each skill, how the assessment was built, and where to go deeper. Assessment statements are adapted for development use and are not a validated diagnostic instrument.
      </p>
      <div className="stack" style={{ '--gap': '18px' }}>
        {(D.references || []).map((g) => (
          <section key={g.name} className="card grid" style={{ padding: '28px 32px', '--min': '300px', gap: '12px 36px' }}>
            <div className="stack" style={{ gridColumn: '1 / -1', '--gap': '6px' }}>
              <h2 className="h-3">{g.name}</h2>
              {g.measure && (
                <p style={{ fontSize: 14, lineHeight: 1.55, color: 'var(--muted)' }}>
                  <strong style={{ color: 'var(--ink)' }}>Assessment:</strong> {g.measure}
                </p>
              )}
            </div>
            <div>
              <h3 className="eyebrow" style={{ color: 'var(--peach-ink)', margin: '10px 0 8px' }}>Sources</h3>
              {g.sources.map((r, i) => <Citation key={i} r={r} />)}
            </div>
            {g.deeper && g.deeper.length > 0 && (
              <div>
                <h3 className="eyebrow" style={{ color: 'var(--peach-ink)', margin: '10px 0 8px' }}>Go deeper</h3>
                {g.deeper.map((r, i) => <Citation key={i} r={r} muted />)}
              </div>
            )}
          </section>
        ))}
      </div>
    </main>
  );
}
