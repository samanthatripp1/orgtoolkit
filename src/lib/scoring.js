// Scoring, sample data and the 6-month plan for the Inside Out Leadership Toolkit.

/** Seeded PRNG (mulberry32), so sample answers are stable between renders. */
function rng(seed) {
  return function next() {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Generate plausible answers around a per-skill mean. */
export function genAnswers(D, means, seed) {
  const r = rng(seed);
  const a = {};
  D.themes.forEach((th) =>
    th.items.forEach((it) => {
      let v = Math.round(means[th.id] + (r() - 0.5) * 1.8);
      v = Math.max(1, Math.min(5, v));
      a[it.id] = it.rev ? 6 - v : v;
    }),
  );
  return a;
}

/** Score one set of answers: per-skill sum, average and behavior (sub) averages. */
export function score(D, ans) {
  const out = {};
  D.themes.forEach((th) => {
    let sum = 0;
    let n = 0;
    const subs = {};
    th.items.forEach((it) => {
      const raw = ans[it.id];
      if (!raw) return;
      const v = it.rev ? 6 - raw : raw;
      sum += v;
      n++;
      if (it.sub) {
        subs[it.sub] = subs[it.sub] || [0, 0];
        subs[it.sub][0] += v;
        subs[it.sub][1]++;
      }
    });
    const subAvg = {};
    Object.keys(subs).forEach((k) => (subAvg[k] = subs[k][0] / subs[k][1]));
    out[th.id] = { sum, max: th.items.length * 5, avg: n ? sum / n : 0, n, subs: subAvg };
  });
  return out;
}

export const BANDS = { strength: 4.2, developing: 3.4 };

export function bandOf(avg) {
  if (avg >= BANDS.strength) return ['Strength', 'var(--teal)'];
  if (avg >= BANDS.developing) return ['Developing', 'var(--peach)'];
  return ['Growth edge', 'var(--lav)'];
}

export const pct = (a) => ((a / 5) * 100).toFixed(1) + '%';

/**
 * Build the results model from a leader's answers and a list of 360 responses.
 * The team view only unlocks with three or more responses.
 */
export function buildResults(D, selfAns, teamList, display = 'Sum') {
  const teamCount = teamList.length;
  const teamReady = teamCount >= 3;
  const selfS = selfAns ? score(D, selfAns) : null;

  let teamAgg = null;
  if (teamReady) {
    const ss = teamList.map((m) => score(D, m.answers));
    teamAgg = {};
    D.themes.forEach((th) => {
      const avg = ss.reduce((a, s) => a + s[th.id].avg, 0) / ss.length;
      const sum = ss.reduce((a, s) => a + s[th.id].sum, 0) / ss.length;
      const subs = {};
      (th.subs || []).forEach((sb) => {
        subs[sb.key] = ss.reduce((a, s) => a + (s[th.id].subs[sb.key] || 0), 0) / ss.length;
      });
      teamAgg[th.id] = { avg, sum, max: th.items.length * 5, subs };
    });
  }

  const fmtS = (s) => (display === 'Sum' ? `${s.sum} / ${s.max}` : `${s.avg.toFixed(1)} / 5`);
  const fmtT = (t) => (display === 'Sum' ? `${t.sum.toFixed(1)} / ${t.max}` : `${t.avg.toFixed(1)} / 5`);

  const rows = D.themes.map((th) => {
    const s = selfS && selfS[th.id];
    const t = teamAgg && teamAgg[th.id];
    // Rank by the lower of the two views, so blind spots come first.
    const key = s && t ? Math.min(s.avg, t.avg) : s ? s.avg : t ? t.avg : 0;
    const [band, bandColor] = bandOf(s ? s.avg : t ? t.avg : 0);
    let gapText = '';
    let d = 0;
    if (s && t) {
      d = t.avg - s.avg;
      if (Math.abs(d) < 0.3) gapText = 'Aligned';
      else if (d < 0) gapText = `Blind spot · team ${Math.abs(d).toFixed(1)} lower`;
      else gapText = `Hidden strength · team ${d.toFixed(1)} higher`;
    }
    return {
      id: th.id,
      name: th.name,
      key,
      d,
      band,
      bandColor,
      s,
      t,
      hasSelf: !!s,
      hasTeam: !!t,
      hasGap: !!(s && t),
      selfPct: s ? pct(s.avg) : '0%',
      teamPct: t ? pct(t.avg) : '0%',
      selfText: s ? fmtS(s) : '—',
      teamText: t ? fmtT(t) : '—',
      gapText,
    };
  });

  const ranked = rows.slice().sort((a, b) => a.key - b.key);
  const totalItems = D.themes.reduce((a, t) => a + t.items.length, 0);
  return {
    selfS,
    teamAgg,
    teamCount,
    teamReady,
    rows,
    ranked,
    totalItems,
    totalMax: totalItems * 5,
    selfTotal: selfS ? D.themes.reduce((a, t) => a + selfS[t.id].sum, 0) : 0,
    teamTotal: teamAgg ? D.themes.reduce((a, t) => a + teamAgg[t.id].sum, 0) : 0,
  };
}

const fmtDate = (d) => d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
const addMonths = (d, n) => new Date(d.getFullYear(), d.getMonth() + n, d.getDate());

/**
 * One skill a month, in ranked order (most room to grow first).
 * Returns a map of skill id -> { month, range, opens, ends, isCurrent, isDone, isLocked }.
 */
export function buildPlan(ranked, planStart, now = new Date()) {
  const ps = new Date(planStart);
  ps.setHours(0, 0, 0, 0);
  let cur = 1;
  for (let m = 1; m <= 6; m++) if (addMonths(ps, m - 1) <= now) cur = m;
  if (addMonths(ps, 6) <= now) cur = 7;

  const plan = {};
  ranked.forEach((r, i) => {
    const month = i + 1;
    const start = addMonths(ps, month - 1);
    const end = new Date(addMonths(ps, month).getTime() - 86400000);
    plan[r.id] = {
      month,
      range: `${fmtDate(start)} – ${fmtDate(end)}`,
      opens: fmtDate(start),
      ends: fmtDate(end),
      isCurrent: month === cur,
      isDone: month < cur,
      isLocked: month > cur,
    };
  });
  return plan;
}

export { fmtDate };
