import Photo from '../components/Photo';
import { Dot, Pill } from '../components/ui';
import { SKILL_PHOTO, SKILL_PHOTO_ALT, SKILL_TINT } from '../lib/themes';

export default function Skills({ D, results, plan, actions }) {
  const pg = (D.pages && D.pages.themes) || {};
  const cards = D.themes
    .map((t, i) => ({ t, row: results.rows[i], p: plan[t.id] }))
    .sort((a, b) => a.p.month - b.p.month);

  return (
    <main className="page">
      <h1 className="h-display" style={{ marginBottom: 12 }}>{pg.title}</h1>
      <p className="lead" style={{ marginBottom: 10 }}>{pg.intro}</p>

      <section className="card card--lav" style={{ borderRadius: 28, padding: '28px 30px', marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, lineHeight: 1.2, fontWeight: 800, marginBottom: 6 }}>{pg.howTitle}</h2>
        <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--navy)', margin: '0 0 18px', maxWidth: '46em' }}>{pg.howIntro}</p>
        <div className="grid" style={{ '--min': '220px', '--gap': '12px' }}>
          {(pg.howSteps || []).map((hs) => (
            <div key={hs.title} className="stack" style={{ background: '#fff', borderRadius: 18, padding: '18px 20px', '--gap': '6px' }}>
              <Pill tone="lav" style={{ fontSize: 12, padding: '4px 10px' }}>{hs.when}</Pill>
              <span style={{ fontSize: 17, fontWeight: 800, lineHeight: 1.3 }}>{hs.title}</span>
              <span style={{ fontSize: 14.5, lineHeight: 1.55, color: 'var(--ink-2)' }}>{hs.text}</span>
            </div>
          ))}
        </div>
        {pg.howFooter && <p style={{ fontSize: 14.5, lineHeight: 1.55, color: 'var(--navy)', marginTop: 16 }}>{pg.howFooter}</p>}
      </section>

      <div className="grid" style={{ '--min': '330px', gap: '40px 18px', marginTop: 28 }}>
        {cards.map(({ t, row, p }) => {
          const tint = SKILL_TINT[t.id];
          return (
            <div key={t.id} className="skill-card-wrap">
              {p.isCurrent && <div className="floating-badge">{p.month === 1 ? 'Start here ↓' : 'This month ↓'}</div>}
              <div className={'skill-card' + (p.isCurrent ? ' is-current' : '')}>
                <div className="skill-card__photo" style={{ background: tint.tint }}>
                  <Photo src={SKILL_PHOTO[t.id]} alt={SKILL_PHOTO_ALT[t.id]} />
                </div>
                <button type="button" className="btn-reset skill-card__body" onClick={() => actions.openTheme(t.id)}>
                  <div className="row row--between" style={{ flexWrap: 'nowrap' }}>
                    <span className="stack" style={{ '--gap': '5px' }}>
                      <Pill size="sm" style={{ background: tint.tint, color: tint.ink }}>Month {p.month}</Pill>
                      <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--muted)' }}>
                        {p.range}
                        {p.isLocked && ` · Opens ${p.opens}`}
                        {p.isDone && ' · Done ✓'}
                      </span>
                    </span>
                    {row.hasSelf && (
                      <span className="result-row__band"><Dot color={row.bandColor} />{row.selfText}</span>
                    )}
                  </div>
                  <span className="skill-card__name">{t.name}</span>
                  <span style={{ fontSize: 15, lineHeight: 1.55, color: 'var(--muted)' }}>{t.short}</span>
                  <span className="skill-card__open">Open →</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}
