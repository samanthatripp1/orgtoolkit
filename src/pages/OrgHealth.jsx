// Org health: anonymized cohort results by assessment round.

const num = (v) => +v || 0;
const normWave = (w) => ({
  ...w,
  leaders: num(w.leaders),
  responses: num(w.responses),
  skills: Object.fromEntries(Object.entries(w.skills || {}).map(([k, x]) => [k, { self: num(x.self), team: num(x.team), b: num(x.b), a: num(x.a), h: num(x.h) }])),
});

/** Position on the 2.5–5.0 axis as a percentage. */
const pos = (v) => Math.max(0, Math.min(100, ((v - 2.5) / 2.5) * 100));
const share = (n, of) => Math.round((n / of) * 100);
const totals = (w) => Object.values(w.skills).reduce((a, x) => ({ a: a.a + x.a, b: a.b + x.b, h: a.h + x.h, n: a.n + x.a + x.b + x.h }), { a: 0, b: 0, h: 0, n: 0 });
const meanOf = (w, f) => {
  const v = Object.values(w.skills);
  return v.reduce((a, x) => a + x[f], 0) / v.length;
};
const signed = (n, unit = '') => `${n >= 0 ? '+' : '−'}${Math.abs(n)}${unit}`;

function LevelBox({ level, meaning, value, outOf, unit, color }) {
  return (
    <div className="level-box">
      <span className="stack" style={{ '--gap': '2px', marginBottom: 8 }}>
        <span className="eyebrow" style={{ fontSize: 12.5, color }}>{level}</span>
        <span style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.4, color: 'var(--ink-2)' }}>{meaning}</span>
      </span>
      <span className="row row--baseline" style={{ '--gap': '8px' }}>
        <span className="level-box__value">{value}{outOf && <small>{outOf}</small>}</span>
        <span style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.4 }}>{unit}</span>
      </span>
    </div>
  );
}

function Legend({ items }) {
  return (
    <div className="legend" style={{ fontSize: 14, color: 'var(--ink-2)', gap: 18 }}>
      {items.map(([label, color, square]) => (
        <span key={label} style={{ gap: 7 }}>
          <span className={square ? 'swatch' : 'dot'} style={{ background: color, width: 12, height: 12 }} />
          {label}
        </span>
      ))}
    </div>
  );
}

export default function OrgHealth({ D, st, set }) {
  const PO = (D.pages && D.pages.org) || {};
  const waves = D.org.waves.map(normWave);
  const wi = Math.min(st.wave ?? waves.length - 1, waves.length - 1);
  const W = waves[wi];
  const W0 = waves[0];
  const cmp = wi > 0;

  const T = totals(W);
  const T0 = totals(W0);
  const aligned = share(T.a, T.n);
  const aligned0 = share(T0.a, T0.n);
  const blind = share(T.b, T.n);
  const blind0 = share(T0.b, T0.n);

  const kpis = [
    { label: PO.kpi1, value: aligned + '%', note: PO.kpi1Note, change: `${signed(aligned - aligned0)} pts since baseline` },
    { label: PO.kpi3, value: blind + '%', note: PO.kpi3Note, change: `${blind - blind0 <= 0 ? '−' : '+'}${Math.abs(blind - blind0)} pts since baseline` },
    { label: PO.kpi4, value: String(W.responses), note: `from the teams of your ${W.leaders} leaders`, change: `+${W.responses - W0.responses} responses since baseline` },
  ];

  let topName = '';
  let topShare = -1;
  D.themes.forEach((t) => {
    const x = W.skills[t.id];
    if (!x) return;
    const p = x.b / (x.a + x.b + x.h || 1);
    if (p > topShare) {
      topShare = p;
      topName = t.name;
    }
  });
  const blindDrop = blind0 - blind;
  const bsBoxes = [
    {
      level: PO.bs1,
      meaning: PO.bs1Meaning,
      value: cmp ? `${blindDrop >= 0 ? '−' : '+'}${Math.abs(blindDrop)} pts` : '—',
      unit: cmp ? (blindDrop >= 0 ? PO.bs1Unit : PO.bs1UnitUp) : PO.bs1UnitFirst,
    },
    { level: PO.bs2, meaning: PO.bs2Meaning, value: Math.round(topShare * 100) + '%', unit: `${PO.bs2Unit || ''} ${topName}` },
    { level: PO.bs3, meaning: PO.bs3Meaning, value: share(T.h, T.n || 1) + '%', unit: PO.bs3Unit },
  ];

  const rows = D.themes.map((t) => {
    const x = W.skills[t.id];
    const n = x.b + x.a + x.h;
    const g = x.team - x.self;
    const g0 = W0.skills[t.id].team - W0.skills[t.id].self;
    const dg = Math.abs(g0) - Math.abs(g);
    const lo = Math.min(x.self, x.team);
    const hi = Math.max(x.self, x.team);
    const b = share(x.b, n);
    const a = share(x.a, n);
    return {
      id: t.id,
      name: t.name,
      self: x.self.toFixed(1),
      team: x.team.toFixed(1),
      gap: (g > 0 ? '+' : g < 0 ? '−' : '') + Math.abs(g).toFixed(1),
      selfPos: pos(x.self),
      teamPos: pos(x.team),
      lo: pos(lo),
      span: pos(hi) - pos(lo),
      change: cmp && Math.abs(dg) >= 0.05 ? (dg > 0 ? `Narrowed ${dg.toFixed(1)} since baseline` : `Widened ${Math.abs(dg).toFixed(1)} since baseline`) : '',
      b,
      a,
      h: 100 - b - a,
    };
  });

  return (
    <main className="page">
      <div className="row row--between row--end" style={{ '--gap': '20px', marginBottom: 28 }}>
        <div style={{ maxWidth: '44em' }}>
          <span className="pill pill--lav" style={{ padding: '6px 13px', marginBottom: 14 }}>{D.org.cohort}</span>
          <h1 className="h-display" style={{ marginBottom: 12 }}>{PO.title}</h1>
          <p className="lead" style={{ maxWidth: 'none' }}>{PO.intro}</p>
        </div>
        <div className="segmented" role="group" aria-label="Assessment round">
          {waves.map((w, i) => (
            <button key={w.label} type="button" aria-pressed={i === wi} className={i === wi ? 'is-on' : ''} onClick={() => set({ wave: i })}>
              {w.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid" style={{ '--min': '230px', marginBottom: 28 }}>
        {kpis.map((k) => (
          <div key={k.label} className="kpi">
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--muted)' }}>{k.label}</span>
            <span className="kpi__value">{k.value}</span>
            <span style={{ fontSize: 13.5, lineHeight: 1.45, color: 'var(--muted)' }}>{k.note}</span>
            {cmp && <span className="pill pill--teal" style={{ marginTop: 'auto', fontSize: 12.5, padding: '4px 10px', color: '#2b5452' }}>{k.change}</span>}
          </div>
        ))}
      </div>

      <section className="panel card--teal">
        <h2 className="h-2" style={{ marginBottom: 10 }}>{PO.scheinTitle}</h2>
        <p style={{ fontSize: 16, lineHeight: 1.65, color: '#2f4442', margin: '0 0 22px', maxWidth: '46em' }}>{PO.scheinText}</p>
        <div className="grid" style={{ '--min': '240px', '--gap': '14px' }}>
          <LevelBox level={PO.lvl2} meaning={PO.lvl2Meaning} value={meanOf(W, 'self').toFixed(1)} outOf=" / 5" unit={PO.lvl2Unit} color="#2b5452" />
          <LevelBox level={PO.lvl3} meaning={PO.lvl3Meaning} value={meanOf(W, 'team').toFixed(1)} outOf=" / 5" unit={PO.lvl3Unit} color="#2b5452" />
        </div>
        <p className="fine" style={{ color: '#3d5452', marginTop: 16 }}>{PO.scheinSource}</p>
      </section>

      <section className="panel card">
        <div className="row row--between row--end" style={{ '--gap': '16px', marginBottom: 22 }}>
          <div>
            <h2 className="h-2" style={{ marginBottom: 6 }}>{PO.gapTitle}</h2>
            <p style={{ fontSize: 14, lineHeight: 1.55, color: 'var(--muted)' }}>{PO.gapText}</p>
          </div>
          <Legend items={[[PO.legSelf, 'var(--indigo)'], [PO.legTeam, 'var(--team)']]} />
        </div>
        <div>
          {rows.map((r) => (
            <div key={r.id} className="gap-row">
              <span style={{ fontSize: 15, fontWeight: 700 }}>{r.name}</span>
              <div className="dumbbell" title={`${r.name}: leaders ${r.self}, teams ${r.team}`}>
                <span className="dumbbell__track" />
                <span className="dumbbell__span" style={{ left: r.lo + '%', width: r.span + '%' }} />
                <span className="dumbbell__dot" style={{ left: r.teamPos + '%', background: 'var(--team)' }} />
                <span className="dumbbell__dot" style={{ left: r.selfPos + '%', background: 'var(--indigo)' }} />
              </div>
              <span className="stack" style={{ '--gap': '2px', fontSize: 13.5, color: 'var(--ink-2)' }}>
                <span><strong style={{ color: 'var(--ink)' }}>{r.gap}</strong> gap · {r.self} vs {r.team}</span>
                {r.change && <span style={{ color: '#2b5452', fontWeight: 600 }}>{r.change}</span>}
              </span>
            </div>
          ))}
          <div className="gap-row" style={{ borderBottom: 0, padding: '8px 0 0' }}>
            <span />
            <div className="row row--between" style={{ fontSize: 12, color: 'var(--subtle)', flexWrap: 'nowrap' }}>
              {['2.5', '3.0', '3.5', '4.0', '4.5', '5.0'].map((t) => <span key={t}>{t}</span>)}
            </div>
            <span />
          </div>
        </div>
      </section>

      <section className="panel card--lav">
        <h2 className="h-2" style={{ marginBottom: 10 }}>{PO.bsTitle}</h2>
        <p style={{ fontSize: 16, lineHeight: 1.65, color: 'var(--navy)', margin: '0 0 22px', maxWidth: '46em' }}>{PO.bsText}</p>
        <div className="grid" style={{ '--min': '240px', '--gap': '14px' }}>
          {bsBoxes.map((b) => <LevelBox key={b.level} {...b} color="var(--lav-ink)" />)}
        </div>
        <p className="fine" style={{ color: 'var(--lav-ink)', marginTop: 16 }}>{PO.bsSource}</p>
      </section>

      <section className="panel card" style={{ marginBottom: 20 }}>
        <div className="row row--between row--end" style={{ '--gap': '16px', marginBottom: 22 }}>
          <div>
            <h2 className="h-2" style={{ marginBottom: 6 }}>{PO.alignTitle}</h2>
            <p style={{ fontSize: 14, lineHeight: 1.55, color: 'var(--muted)' }}>{PO.alignText}</p>
          </div>
          <Legend items={[[PO.legBlind, '#7b86c9', true], [PO.legAligned, '#d6d1c9', true], [PO.legHidden, 'var(--teal)', true]]} />
        </div>
        <div className="stack" style={{ '--gap': '14px' }}>
          {rows.map((r) => (
            <div key={r.id} className="align-row">
              <span style={{ fontSize: 15, fontWeight: 700 }}>{r.name}</span>
              <div className="stacked">
                <span title={`Blind spot: ${r.b}% of leaders`} style={{ width: r.b + '%', background: '#7b86c9', borderRadius: '6px 0 0 6px', paddingLeft: 10, color: '#1f2550' }}>{r.b}%</span>
                <span title={`Aligned: ${r.a}% of leaders`} style={{ width: r.a + '%', background: '#d6d1c9', justifyContent: 'center', color: 'var(--ink)' }}>{r.a}%</span>
                <span title={`Hidden strength: ${r.h}% of leaders`} style={{ width: r.h + '%', background: 'var(--teal)', borderRadius: '0 6px 6px 0', justifyContent: 'flex-end', paddingRight: 6, fontSize: 12, color: '#173b3a' }}>{r.h}%</span>
              </div>
            </div>
          ))}
        </div>
      </section>
      <p className="fine">{PO.privacy}</p>
    </main>
  );
}
