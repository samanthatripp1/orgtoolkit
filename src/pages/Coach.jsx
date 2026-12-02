import Photo from '../components/Photo';
import { Button, Chip, LinkButton } from '../components/ui';

const FORMATS = ['1:1 coaching · 60 min', 'Team session · 90 min', 'Assessment debrief · 2 hrs'];
const TIMES = ['Early morning', 'Mornings', 'Afternoons', 'Any time'];
const toggleIn = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

export default function Coach({ D, st, set, results }) {
  const coachFirst = D.coach.name.split(' ')[0];
  const suggestion = results.ranked[0] && results.ranked[0].name;
  const hasResults = !!(results.selfS || results.teamAgg);

  const submit = () => {
    if (!st.cFocus.length) return set({ focusMissing: true });
    const date = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    set((s) => ({
      requests: [{ id: Date.now(), format: s.cFormat, focus: s.cFocus.join(', '), times: s.cTimes.length ? s.cTimes.join(', ') : 'Any time', note: s.cNote, date }, ...s.requests],
      coachSent: true,
      cFocus: [],
      cTimes: [],
      cNote: '',
    }));
  };

  return (
    <main className="page">
      <div className="grid" style={{ '--min': '360px', '--gap': '28px', alignItems: 'start' }}>
        <div className="stack" style={{ '--gap': '20px' }}>
          <div className="card card--lav stack" style={{ borderRadius: 30, padding: 32, '--gap': '18px' }}>
            <div style={{ width: 120, height: 120, borderRadius: '50%', overflow: 'hidden', background: '#fff' }}>
              <Photo circle src="/photos/coach-samantha-2.jpg" alt={D.coach.name} />
            </div>
            <div>
              <h1 style={{ fontSize: 'clamp(32px,4vw,42px)', lineHeight: 1.08, fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 8 }}>
                Work it through with <span className="serif-accent">{coachFirst}</span>
              </h1>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--lav-ink)' }}>{D.coach.name} · {D.coach.title}</div>
            </div>
            <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--navy)' }}>
              The toolkit shows you where to grow. Coaching helps you do it. Sessions are confidential and are not shared with Larkspur.
            </p>
            {hasResults && suggestion && (
              <div style={{ background: '#fff', borderRadius: 16, padding: '14px 16px', fontSize: 15, lineHeight: 1.5 }}>
                Based on your results, start with <strong>{suggestion}</strong>.
              </div>
            )}
          </div>
          {st.requests.length > 0 && (
            <div className="card" style={{ padding: '24px 26px' }}>
              <h3 style={{ fontSize: 17, fontWeight: 800, marginBottom: 6 }}>Your requests</h3>
              {st.requests.map((rq) => (
                <div key={rq.id} className="row row--between" style={{ padding: '14px 0', borderTop: '1px solid var(--divider)' }}>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 700 }}>{rq.format}</div>
                    <div style={{ fontSize: 13, color: 'var(--muted)' }}>{rq.focus} · {rq.times}</div>
                  </div>
                  <div className="row">
                    <span className="pill pill--teal" style={{ fontSize: 12.5, padding: '5px 10px' }}>Requested {rq.date}</span>
                    <LinkButton onClick={() => set((s) => ({ requests: s.requests.filter((x) => x.id !== rq.id) }))}>Cancel</LinkButton>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card" style={{ borderRadius: 30, padding: '34px 32px' }}>
          {st.coachSent ? (
            <div className="stack" style={{ '--gap': '14px', alignItems: 'flex-start', padding: '12px 0' }}>
              <span style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--teal-tint)', color: 'var(--teal-ink)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 800 }}>✓</span>
              <h2 className="h-section">Request sent</h2>
              <p style={{ fontSize: 15.5, lineHeight: 1.6, color: 'var(--muted)' }}>{coachFirst} will reply within two working days with times that fit.</p>
              <Button variant="sand" size="sm" onClick={() => set({ coachSent: false })} style={{ marginTop: 6, fontSize: 15, padding: '12px 20px' }}>New request</Button>
            </div>
          ) : (
            <>
              <h2 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 22 }}>Request a session</h2>
              <div className="stack" style={{ '--gap': '22px' }}>
                <fieldset className="stack" style={{ '--gap': '10px', border: 0, padding: 0, margin: 0 }}>
                  <legend style={{ fontSize: 14.5, fontWeight: 700, marginBottom: 10 }}>Session type</legend>
                  <div className="stack" style={{ '--gap': '6px' }}>
                    {FORMATS.map((f) => (
                      <button key={f} type="button" role="radio" aria-checked={st.cFormat === f} className={'radio-row' + (st.cFormat === f ? ' is-on' : '')} onClick={() => set({ cFormat: f })}>
                        <span>{f}</span>
                        <span className="radio-row__dot" />
                      </button>
                    ))}
                  </div>
                </fieldset>
                <div className="stack" style={{ '--gap': '10px' }}>
                  <span style={{ fontSize: 14.5, fontWeight: 700 }}>Focus</span>
                  <div className="row" style={{ '--gap': '6px' }}>
                    {[...D.themes.map((t) => t.name), 'Not sure yet'].map((n) => (
                      <Chip key={n} on={st.cFocus.includes(n)} onClick={() => set((s) => ({ cFocus: toggleIn(s.cFocus, n), focusMissing: false }))}>{n}</Chip>
                    ))}
                  </div>
                  {st.focusMissing && <span className="error-text">Choose at least one focus.</span>}
                </div>
                <div className="stack" style={{ '--gap': '10px' }}>
                  <span style={{ fontSize: 14.5, fontWeight: 700 }}>Preferred times</span>
                  <div className="row" style={{ '--gap': '6px' }}>
                    {TIMES.map((n) => (
                      <Chip key={n} tone="teal" on={st.cTimes.includes(n)} onClick={() => set((s) => ({ cTimes: toggleIn(s.cTimes, n) }))}>{n}</Chip>
                    ))}
                  </div>
                </div>
                <label className="stack" style={{ '--gap': '10px' }}>
                  <span style={{ fontSize: 14.5, fontWeight: 700 }}>What would you like to work on?</span>
                  <textarea
                    className="input input--soft"
                    rows={4}
                    value={st.cNote}
                    onChange={(e) => set({ cNote: e.target.value })}
                    placeholder="e.g. My team rated psychological safety lower than I did. I want to understand why."
                  />
                </label>
                <Button onClick={submit} style={{ alignSelf: 'flex-start' }}>Send request</Button>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
