import Photo from '../components/Photo';
import { Button, Pill } from '../components/ui';

const STEPS = [
  { tone: 'teal', photo: '/photos/step-1.png', alt: 'Someone reflecting quietly' },
  { tone: 'peach', photo: '/photos/step-2.png', alt: 'Reviewing results together' },
  { tone: 'lav', photo: '/photos/step-3.png', alt: 'A coaching conversation' },
];
const LEVEL_TONES = [
  ['card--teal', 'var(--teal-deep)'],
  ['card--peach', 'var(--peach-deep)'],
  ['card--lav', '#4a5288'],
];

export default function Overview({ D, go }) {
  const ov = D.overview || {};
  const scrollHow = () => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <main className="page page--home">
      <section className="hero">
        <div className="hero__photo">
          <Photo slot="hero-photo" src="/photos/skill-inclusion.png" alt="A team celebrating together" />
        </div>
        <div className="hero__panel-wrap">
          <div className="hero__panel">
            <Pill tone="teal">{ov.eyebrow}</Pill>
            <h1 className="hero__title">
              {ov.headline1} <span className="serif-accent">{ov.headline2}</span>
            </h1>
            {ov.intro && <p style={{ fontSize: 17.5, lineHeight: 1.6, color: 'var(--muted)', margin: '0 0 26px' }}>{ov.intro}</p>}
            <Button onClick={scrollHow} style={{ fontSize: 16 }}>{ov.ctaHow}</Button>
            {ov.metaA && <div style={{ fontSize: 14, color: 'var(--subtle)', marginTop: 16 }}>{ov.metaA}</div>}
          </div>
        </div>
      </section>

      <section id="how-it-works" style={{ padding: '80px 8px 40px', scrollMarginTop: 90 }}>
        <h2 className="h-section" style={{ marginBottom: 30 }}>{ov.howTitle}</h2>
        <div className="grid" style={{ '--gap': '28px' }}>
          {(ov.steps || []).map((s, i) => {
            const meta = STEPS[i % STEPS.length];
            return (
              <div key={i} className="stack">
                <div className="step-card__photo" style={{ background: `var(--${meta.tone}-tint)` }}>
                  <Photo src={meta.photo} alt={meta.alt} />
                </div>
                <Pill tone={meta.tone}>Step {i + 1}</Pill>
                <span className="step-card__title">{s.title}</span>
                <span className="body">{s.desc}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section style={{ padding: '56px 8px 40px' }}>
        <h2 className="h-section" style={{ marginBottom: 24 }}>{ov.levelsTitle}</h2>
        <div className="grid">
          {(ov.levels || []).map((l, i) => {
            const [cls, color] = LEVEL_TONES[i % LEVEL_TONES.length];
            return (
              <div key={i} className={`level-card ${cls}`}>
                <div className="level-card__title">{l.title}</div>
                <div className="level-card__text" style={{ color }}>{l.desc}</div>
              </div>
            );
          })}
        </div>
      </section>

      <section style={{ padding: '40px 8px 96px' }}>
        <div className="stack">
          <Button size="block" onClick={() => go('assess', { mode: null, memberDone: false })}>{ov.ctaStart} →</Button>
          {ov.metaA && <span className="body" style={{ textAlign: 'center', fontSize: 15 }}>{ov.metaA}</span>}
        </div>
      </section>
    </main>
  );
}
