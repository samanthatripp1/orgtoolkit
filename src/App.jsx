import { useMemo } from 'react';
import D from './data/content.json';
import { buildPlan, buildResults, genAnswers } from './lib/scoring';
import { useToolkit } from './lib/useToolkit';
import Header from './components/Header';
import Footer from './components/Footer';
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
    <div className="app">
      <Header view={st.view} go={go} onCoach={() => go('coach', { coachSent: false })} />
      <Page {...ctx} actions={actions} />
      <Footer onRefs={() => go('refs')} />
    </div>
  );
}
