import { useEffect, useMemo } from 'react';
import D from './data/content.json';
import { buildPlan, buildResults, genAnswers } from './lib/scoring';
import { useToolkit } from './lib/useToolkit';
import Header from './components/Header';
import Footer from './components/Footer';
import Presentation from './components/Presentation';
import Overview from './pages/Overview';
import Assessment from './pages/Assessment';
import Results from './pages/Results';
import Skills from './pages/Skills';
import Skill from './pages/Skill';
import Coach from './pages/Coach';
import OrgHealth from './pages/OrgHealth';
import Team from './pages/Team';
import References from './pages/References';

// The example leader ("Jordan") and their team, generated once from fixed seeds.
const SAMPLE_TEAM = D.sampleTeamNames.map((name, i) => ({ name, sample: true, answers: genAnswers(D, D.sampleTeamMeans, 101 + i * 17) }));
const SAMPLE_SELF = genAnswers(D, D.sampleSelf, 7);
const EXAMPLE = buildResults(D, SAMPLE_SELF, SAMPLE_TEAM);

export default function App() {
  const { st, set, go } = useToolkit();

  // Show the example until the leader has taken the assessment themselves.
  const isExample = st.example || !st.selfAnswers;
  const results = useMemo(() => (isExample ? EXAMPLE : buildResults(D, st.selfAnswers, st.team)), [isExample, st.selfAnswers, st.team]);

  const plan = useMemo(() => {
    let start;
    if (isExample) {
      start = new Date();
      start.setDate(start.getDate() - 10);
    } else start = st.planStart ? new Date(st.planStart) : new Date();
    return buildPlan(results.ranked, start);
  }, [isExample, st.planStart, results]);

  const ctx = { D, st, set, go, results, plan, isExample };

  const openTheme = (id, tab = 'solo') => go('theme', { themeId: id, tab });
  const openCoach = (focus = [], format) => go('coach', { cFocus: focus, coachSent: false, focusMissing: false, ...(format ? { cFormat: format } : {}) });
  const startSelf = () => {
    const resume = st.draftMode === 'self' && Object.keys(st.draft).length ? st.draft : st.selfAnswers ? { ...st.selfAnswers } : {};
    go('assess', { mode: 'self', step: 0, draft: resume, memberDone: false, showMissing: false, example: false });
  };
  const actions = { openTheme, openCoach, startSelf };

  // Present mode: each step can point at a page, or be a full-screen card.
  const presentGo = (i) => {
    const P = D.present || [];
    if (!P.length) return;
    if (i < 0) i = 0;
    if (i >= P.length) return set({ presenting: false, example: false });
    const v = (P[i].view || '').trim();
    const base = { presenting: true, pStep: i };
    if (v.startsWith('theme:')) go('theme', { ...base, themeId: v.slice(6), tab: 'solo', example: true });
    else if (v === 'assess') go('assess', { ...base, mode: null, memberDone: false });
    else if (v === 'results' || v === 'themes') go(v, { ...base, example: true });
    else if (v) go(v, base);
    else set(base);
  };

  useEffect(() => {
    if (!st.presenting) return undefined;
    const onKey = (e) => {
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        presentGo(st.pStep + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        presentGo(st.pStep - 1);
      } else if (e.key === 'Escape') set({ presenting: false, example: false });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const pages = {
    home: Overview,
    assess: Assessment,
    results: Results,
    themes: Skills,
    theme: Skill,
    coach: Coach,
    org: OrgHealth,
    people: Team,
    refs: References,
  };
  const Page = pages[st.view] || Overview;

  return (
    <div className={'app' + (st.presenting ? ' pres-on' : '')}>
      <Header view={st.view} go={go} onPresent={() => presentGo(0)} onCoach={() => go('coach', { coachSent: false })} />
      <Page {...ctx} actions={actions} />
      {st.presenting && <Presentation steps={D.present || []} index={st.pStep} onGo={presentGo} onExit={() => set({ presenting: false, example: false })} />}
      <Footer onRefs={() => go('refs')} onPresent={() => presentGo(0)} />
    </div>
  );
}
