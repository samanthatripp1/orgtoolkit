import { Bar, Button, Dot, LinkButton, Pill, ScorePair } from '../components/ui';
import { pct } from '../lib/scoring';

function HumanBreakdown({ D, results }) {
  const human = D.themes.find((t) => t.id === 'human');
  if (!human || !human.subs) return null;
  const { selfS, teamAgg } = results;
  const subs = human.subs.map((sb) => {
    const sa = selfS ? selfS.human.subs[sb.key] || 0 : 0;
    const ta = teamAgg ? teamAgg.human.subs[sb.key] || 0 : 0;
    return { ...sb, sa, ta };
  });
  const lowest = subs.slice().sort((a, b) => a.sa - b.sa)[0];
  return (
    <span className="result-row__subs">
      <span style={{ fontSize: 14, lineHeight: 1.5, color: 'var(--muted)' }}>
        <strong style={{ color: 'var(--ink)' }}>By behavior.</strong> Your lowest behavior is <strong style={{ color: 'var(--ink)' }}>{lowest.name}</strong>, and its practice is the best place for you to start.
      </span>
      {subs.map((h) => (
        <span key={h.key} className="sub-row">
          <span style={{ fontSize: 14, fontWeight: 700 }}>{h.name}</span>
          <span className="stack" style={{ '--gap': '3px' }}>
            <Bar value={pct(h.sa)} small />
            {teamAgg && <Bar value={pct(h.ta)} kind="team" small />}
          </span>
          <span style={{ fontSize: 13, textAlign: 'right', color: 'var(--muted)', whiteSpace: 'nowrap' }}>
            {teamAgg ? `${h.sa.toFixed(1)} · ${h.ta.toFixed(1)}` : `${h.sa.toFixed(1)} / 5`}
          </span>
        </span>
      ))}
    </span>
  );
}

export default function Results(props) {
  const { D, st, results, isExample, actions } = props;
  const { selfS, teamAgg, ranked, teamCount } = results;

  if (!selfS) {
    return (
      <main className="page">
        <div className="card stack" style={{ borderRadius: 30, padding: '48px 44px', maxWidth: 680, alignItems: 'flex-start', '--gap': '14px' }}>
          <h1 style={{ fontSize: 44, lineHeight: 1.05, fontWeight: 800, letterSpacing: '-0.025em' }}>No results yet</h1>
          <p style={{ fontSize: 16.5, lineHeight: 1.6, color: 'var(--muted)' }}>Take the assessment to see your profile, or look at an example first.</p>
          <div className="row" style={{ marginTop: 8 }}>
            <Button onClick={actions.startSelf}>Start the assessment</Button>
            <Button variant="peach" onClick={() => props.set({ example: true })}>See an example</Button>
          </div>
        </div>
      </main>
    );
  }

  const top = ranked[ranked.length - 1];
  let topWhy = top.s ? `This is your highest-scoring skill, at ${top.s.avg.toFixed(1)} out of 5 per statement.` : 'This is your highest-scoring skill.';
  if (top.s && top.t) {
    topWhy +=
      Math.abs(top.d) < 0.3
        ? ' Your team sees it the same way. Celebrate it, and lean on it as you grow your other skills.'
        : top.d > 0
          ? ' Your team rates it even higher than you do. Celebrate it, and lean on it as you grow your other skills.'
          : ' Your team rates it a little lower than you do, so there is still room to grow it.';
  }
  const focus = ranked[0];
  let focusWhy = `This is where you have the most room to grow, at ${focus.s ? focus.s.avg.toFixed(1) : '—'} out of 5 per statement.`;
  if (focus.s && focus.t && focus.d <= -0.3) {
    focusWhy = `Your team rates this ${Math.abs(focus.d).toFixed(1)} points lower than you rate yourself. That's a blind spot, and the best place for you to start.`;
  }

  return (
    <main className="page">
      <div className="row row--between row--end" style={{ '--gap': '24px', marginBottom: 28 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--faint)', marginBottom: 8 }}>{isExample ? D.sampleExampleLeader : 'Your results'}</div>
          <h1 className="h-display">Inside Out Leadership Profile</h1>
        </div>
        <div className="row">
          <div className="stat-box">
            <div className="stat-box__label" style={{ color: 'var(--indigo)' }}>Your total</div>
            <div className="stat-box__value">{results.selfTotal}<small> / {results.totalMax}</small></div>
          </div>
          {teamAgg && (
            <div className="stat-box">
              <div className="stat-box__label" style={{ color: 'var(--error)' }}>Your team's total ({teamCount})</div>
              <div className="stat-box__value">{results.teamTotal.toFixed(0)}<small> / {results.totalMax}</small></div>
            </div>
          )}
        </div>
      </div>

      <div className="grid" style={{ '--min': '380px', '--gap': '20px', marginBottom: 48 }}>
        <section className="highlight card--teal">
          <Pill tone="white" size="lg" style={{ color: 'var(--teal-ink)' }}>Top Strength</Pill>
          <div className="highlight__name">{top.name}</div>
          <div style={{ fontSize: 16, lineHeight: 1.55, color: 'var(--teal-deep)' }}>{topWhy}</div>
          <ScorePair selfText={top.selfText} teamText={top.teamText} hasTeam={top.hasTeam} />
        </section>
        <section className="highlight card--peach">
          <Pill tone="white" size="lg" style={{ color: 'var(--peach-ink)' }}>Skill to Build</Pill>
          <div className="highlight__name">{focus.name}</div>
          <div style={{ fontSize: 16, lineHeight: 1.55, color: 'var(--peach-deep)' }}>{focusWhy}</div>
          <ScorePair selfText={focus.selfText} teamText={focus.teamText} hasTeam={focus.hasTeam} />
          <Button size="md" onClick={() => actions.openTheme(focus.id)} style={{ alignSelf: 'flex-start', marginTop: 'auto' }}>Start building {focus.name} →</Button>
        </section>
      </div>

      <div className="row row--between row--baseline" style={{ '--gap': '16px', marginBottom: 14 }}>
        <div>
          <h2 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 6 }}>Your results</h2>
          <p style={{ fontSize: 15, lineHeight: 1.55, color: 'var(--muted)', maxWidth: '44em' }}>
            {isExample
              ? "Here's how you rated yourself on each skill, next to how your team sees you, from where you have the most room to grow to your greatest strength. Your month-by-month plan is waiting on the Grow skills page."
              : "How you rated each skill compared with your team's view, from the most room to grow to the strongest. Your month-by-month plan is on the Grow skills page."}
          </p>
        </div>
        <div className="legend">
          <span><Dot color="var(--indigo)" />You</span>
          {teamAgg && <span><Dot color="var(--team)" />Team</span>}
        </div>
      </div>

      <div className="stack" style={{ '--gap': '10px', marginBottom: 48 }}>
        {ranked.map((r) => (
          <button key={r.id} type="button" className="result-row" onClick={() => actions.openTheme(r.id)}>
            <span className="stack" style={{ '--gap': '5px' }}>
              <span className="result-row__name">{r.name}</span>
              <span className="result-row__band"><Dot color={r.bandColor} />{r.band}</span>
            </span>
            <span className="stack" style={{ '--gap': '5px' }}>
              <Bar value={r.selfPct} />
              {r.hasTeam && <Bar value={r.teamPct} kind="team" />}
            </span>
            <span className="result-row__nums">
              <span style={{ fontSize: 15.5, fontWeight: 800 }}>{r.selfText}</span>
              {r.hasTeam && <span style={{ fontSize: 13.5, color: 'var(--error)', fontWeight: 700 }}>Your team {r.teamText}</span>}
              {r.hasGap && <span style={{ fontSize: 12, color: 'var(--faint)' }}>{r.gapText}</span>}
            </span>
            {r.id === 'human' && <HumanBreakdown D={D} results={results} />}
          </button>
        ))}
      </div>

      <div className="row" style={{ '--gap': '24px', marginTop: 24, fontSize: 13.5, color: 'var(--faint)' }}>
        <span>Strength 4.2+ · Developing 3.4–4.1 · Growth edge under 3.4 (average per statement)</span>
        {!st.example && <LinkButton onClick={actions.startSelf} style={{ fontSize: 13.5 }}>Retake assessment</LinkButton>}
      </div>
    </main>
  );
}
