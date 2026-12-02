import { Button, LinkButton, Pill } from './ui';

const toPoints = (s) => String(s || '').split('\n').map((t) => t.trim()).filter(Boolean);

/** Present mode: a full-screen card when a step has no page, plus a control bar. */
export default function Presentation({ steps, index, onGo, onExit }) {
  if (!steps.length) return null;
  const i = Math.min(index, steps.length - 1);
  const step = steps[i];
  const full = !(step.view || '').trim();
  const points = toPoints(step.points);
  const isLast = i >= steps.length - 1;

  return (
    <>
      {full && (
        <div className="present-full" role="dialog" aria-label="Presentation">
          <div className="present-full__inner">
            <span className="pill" style={{ background: 'rgba(255,255,255,0.14)', color: 'var(--lav-tint)', fontSize: 15, padding: '7px 16px' }}>{step.item}</span>
            <h2 className="present-full__title">{step.title}</h2>
            <div className="stack" style={{ '--gap': '14px' }}>
              {points.map((p) => (
                <div key={p} className="present-full__point">{p}</div>
              ))}
            </div>
          </div>
        </div>
      )}
      <div className="present-bar">
        <div className="stack" style={{ flex: 1, minWidth: 260, '--gap': '6px' }}>
          <span className="row" style={{ '--gap': '10px' }}>
            <Pill tone="lav" size="sm" style={{ padding: '4px 11px' }}>{step.item}</Pill>
            <span className="fine">Step {i + 1} of {steps.length}</span>
          </span>
          {!full && (
            <>
              <span style={{ fontSize: 18, fontWeight: 800, lineHeight: 1.25 }}>{step.title}</span>
              {points.map((p) => (
                <span key={p} style={{ fontSize: 14, lineHeight: 1.45, color: 'var(--ink-2)' }}>• {p}</span>
              ))}
            </>
          )}
        </div>
        <div className="row" style={{ '--gap': '8px', flexWrap: 'nowrap' }}>
          <Button variant="outline" onClick={() => onGo(i - 1)} aria-label="Previous step" style={{ padding: '10px 14px', borderRadius: 12, fontSize: 15 }}>← Back</Button>
          <Button onClick={() => onGo(i + 1)} aria-label="Next step" style={{ padding: '12px 18px', borderRadius: 12, fontSize: 15 }}>{isLast ? 'Finish' : 'Next →'}</Button>
          <LinkButton onClick={onExit} aria-label="Exit presentation" style={{ fontSize: 13.5, color: 'var(--subtle)', padding: '6px 4px' }}>Exit</LinkButton>
        </div>
      </div>
    </>
  );
}
