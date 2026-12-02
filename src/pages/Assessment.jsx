import { useState } from 'react';
import { Button, LinkButton } from '../components/ui';
import { genAnswers } from '../lib/scoring';

const INVITE_URL = 'https://larkspur.ioandco.co/360/EMEA-OPS';

function Intro({ D, st, set, actions, isExample, totalItems }) {
  const [copied, setCopied] = useState(false);
  const startTeam = () => set({ mode: 'team', step: 0, draft: {}, memberName: '', memberDone: false, showMissing: false, example: false });
  const copyInvite = () => {
    navigator.clipboard?.writeText(INVITE_URL).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <>
      <h1 className="h-display" style={{ marginBottom: 14 }}>Who's taking the assessment?</h1>
      <p className="lead" style={{ maxWidth: '34em', marginBottom: 32 }}>
        {totalItems} statements, rated 1–5, about 15 minutes. Answer for how things usually are, not how you'd like them to be. Your progress is saved.
      </p>
      <div className="grid">
        <button type="button" className="choice-card choice-card--teal" onClick={actions.startSelf}>
          <span className="choice-card__title">I'm a leader</span>
          <span className="body" style={{ color: 'var(--teal-deep)' }}>Assess yourself and get your 6-month growth plan.</span>
          <span className="choice-card__cta">Begin →</span>
        </button>
        <button type="button" className="choice-card choice-card--peach" onClick={startTeam}>
          <span className="choice-card__title">I'm giving 360 feedback</span>
          <span className="body" style={{ color: 'var(--peach-deep)' }}>Give your leader anonymous 360 feedback. Your answers stay private.</span>
          <span className="choice-card__cta">Begin →</span>
        </button>
      </div>
      {!st.example && (
        <section className="card card--lav row row--between" style={{ marginTop: 24, borderRadius: 28, padding: '30px 34px', '--gap': '24px' }}>
          <div className="stack" style={{ '--gap': '6px', maxWidth: '36em' }}>
            <h3 className="h-3">Invite 360 feedback</h3>
            <span style={{ fontSize: 15, lineHeight: 1.55, color: 'var(--navy)' }}>
              Share this link with your team. Their answers are anonymous, and the team view unlocks after three responses. Only you see the results.{' '}
              <strong>{st.team.length} so far.</strong>
            </span>
          </div>
          <div className="row" style={{ '--gap': '14px' }}>
            <Button variant="white" onClick={copyInvite} aria-live="polite" style={{ padding: '13px 20px', fontSize: 15 }}>
              {copied ? 'Link copied ✓' : 'Copy invite link'}
            </Button>
            {st.team.length > 0 && (
              <LinkButton onClick={() => set({ team: [] })} style={{ fontSize: 13.5, color: 'var(--navy)' }}>Clear responses</LinkButton>
            )}
          </div>
        </section>
      )}
    </>
  );
}

function Running({ D, st, set, go, totalItems }) {
  const cur = D.themes[st.step];
  const isTeam = st.mode === 'team';
  const isLast = st.step === D.themes.length - 1;
  const answered = Object.keys(st.draft).filter((k) => st.draft[k]).length;
  const top = () => window.scrollTo(0, 0);

  const onNext = () => {
    if (cur.items.some((it) => !st.draft[it.id])) return set({ showMissing: true });
    if (!isLast) {
      set({ step: st.step + 1, showMissing: false });
      return top();
    }
    const gap = D.themes.findIndex((t) => t.items.some((it) => !st.draft[it.id]));
    if (gap >= 0) return set({ step: gap, showMissing: true });
    if (isTeam) {
      set((s) => ({ team: [...s.team, { name: s.memberName || 'Anonymous', answers: { ...s.draft }, date: new Date().toISOString() }], mode: null, draft: {}, memberDone: true }));
      top();
    } else {
      go('results', { selfAnswers: { ...st.draft }, planStart: new Date().toISOString(), mode: null, draft: {}, example: false });
    }
  };
  const onBack = () => {
    if (st.step === 0) return set({ mode: null });
    set({ step: st.step - 1, showMissing: false });
    top();
  };

  return (
    <>
      <div className="row row--between" style={{ '--gap': '16px', marginBottom: 14 }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--muted)' }}>
          {isTeam ? '360 feedback' : 'Leader'} · Part {st.step + 1} of 6 · {answered}/{totalItems} answered
        </span>
        <div className="row" style={{ '--gap': '16px' }}>
          <LinkButton onClick={() => set({ draft: genAnswers(D, isTeam ? D.sampleTeamMeans : D.sampleSelf, Date.now() % 9973), showMissing: false })}>Fill with sample answers</LinkButton>
          <LinkButton onClick={() => go('home', { mode: null, draftMode: isTeam ? null : 'self' })}>Save &amp; exit</LinkButton>
        </div>
      </div>
      <div className="steps-bar">
        {D.themes.map((t, i) => {
          const complete = t.items.every((it) => st.draft[it.id]);
          const cls = i === st.step ? 'is-active' : complete ? 'is-done' : '';
          return <button key={t.id} type="button" className={cls} title={`Part ${i + 1}`} aria-label={`Go to part ${i + 1}`} onClick={() => set({ step: i, showMissing: false })} />;
        })}
      </div>
      <h2 style={{ fontSize: 40, lineHeight: 1.08, fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 10 }}>Part {st.step + 1} of 6</h2>
      <p className="lead" style={{ fontSize: 16.5, maxWidth: '38em', marginBottom: 30 }}>
        {isTeam ? 'Rate how your leader usually shows up. There are no right or wrong answers.' : 'Rate how each statement describes you most of the time. There are no right or wrong answers.'}
      </p>
      {isTeam && <p style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 26 }}>Rate how your leader and team usually show up. Your answers are anonymous.</p>}

      <div className="stack">
        {cur.items.map((it) => (
          <div key={it.id} className="question">
            <span className="question__text">{isTeam ? it.t : it.s}</span>
            <div className="scale" role="radiogroup" aria-label={isTeam ? it.t : it.s}>
              {[1, 2, 3, 4, 5].map((v) => {
                const on = st.draft[it.id] === v;
                return (
                  <button key={v} type="button" role="radio" aria-checked={on} className={on ? 'is-on' : ''} title={D.scaleLabels[v - 1]} onClick={() => set((s) => ({ draft: { ...s.draft, [it.id]: v } }))}>
                    <span className="scale__v">{v}</span>
                    <span className="scale__l">{D.scaleLabels[v - 1]}</span>
                  </button>
                );
              })}
            </div>
            {st.showMissing && !st.draft[it.id] && <span className="error-text">Please choose a rating.</span>}
          </div>
        ))}
      </div>

      <div className="row row--between" style={{ marginTop: 28 }}>
        <Button variant="quiet" onClick={onBack} style={{ padding: '14px 22px' }}>← Back</Button>
        <Button onClick={onNext}>{isLast ? (isTeam ? 'Submit responses' : 'See my results') : 'Next part →'}</Button>
      </div>
      <p className="fine" style={{ marginTop: 28 }}>
        Statements adapted from published research.{' '}
        <LinkButton tone="teal" onClick={() => go('refs')} style={{ fontSize: 12.5 }}>See References</LinkButton>
      </p>
    </>
  );
}

function Thanks({ st, go }) {
  const last = st.team[st.team.length - 1];
  const name = last && last.name !== 'Anonymous' ? `, ${last.name}` : '';
  return (
    <div className="card card--teal stack" style={{ borderRadius: 28, padding: '48px 44px', alignItems: 'flex-start', '--gap': '14px' }}>
      <h2 style={{ fontSize: 40, lineHeight: 1.08, fontWeight: 800, letterSpacing: '-0.02em' }}>Thank you{name}.</h2>
      <p style={{ fontSize: 16.5, lineHeight: 1.6, color: 'var(--teal-deep)', maxWidth: '32em' }}>
        Your feedback was added anonymously. Your leader sees only the combined average from three or more people, never individual answers.
      </p>
      <Button onClick={() => go('home')} style={{ marginTop: 8 }}>Done</Button>
    </div>
  );
}

export default function Assessment(props) {
  const { st, results } = props;
  return (
    <main className="page page--narrow">
      {st.mode ? <Running {...props} totalItems={results.totalItems} /> : st.memberDone ? <Thanks {...props} /> : <Intro {...props} totalItems={results.totalItems} />}
    </main>
  );
}
