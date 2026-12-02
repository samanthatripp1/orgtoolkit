import { useState } from 'react';
import Photo from '../components/Photo';
import { Button, Check, Dot, Field, LinkButton, Pill, SectionHeading } from '../components/ui';
import { SKILL_PHOTO, SKILL_PHOTO_ALT, SKILL_TINT } from '../lib/themes';

const TABS = [
  ['solo', 'On your own'],
  ['team', 'With your team'],
  ['coach', 'With your coach'],
];
const LIB_TYPES = ['Book', 'Article', 'Video', 'Podcast', 'Course', 'Other'];
const EMPTY_LIB = { type: 'Book', title: '', by: '', link: '', note: '' };

function LearningLibrary({ T, st, set, toggle, locked }) {
  const [form, setForm] = useState(EMPTY_LIB);
  const [missing, setMissing] = useState(false);
  const mine = st.lib[T.id] || [];
  const explored = T.media.filter((m, i) => st.done[`${T.id}-m${i}`]).length + mine.length;
  const upd = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (k === 'title') setMissing(false);
  };
  const add = () => {
    const title = form.title.trim();
    if (!title) return setMissing(true);
    let link = form.link.trim();
    if (link && !/^https?:\/\//i.test(link)) link = 'https://' + link;
    const entry = { id: Date.now(), type: form.type, title, by: form.by.trim(), note: form.note.trim(), link };
    set((s) => ({ lib: { ...s.lib, [T.id]: [...(s.lib[T.id] || []), entry] } }));
    setForm(EMPTY_LIB);
  };
  const remove = (id) => set((s) => ({ lib: { ...s.lib, [T.id]: (s.lib[T.id] || []).filter((x) => x.id !== id) } }));

  return (
    <div className="card" style={{ padding: '28px 30px', marginTop: 28 }}>
      <div className="row row--between" style={{ alignItems: 'flex-start', '--gap': '16px', marginBottom: 18 }}>
        <div>
          <h3 className="h-3" style={{ marginBottom: 4 }}>Learning library</h3>
          <p style={{ fontSize: 14, color: 'var(--subtle)' }}>Open a resource, check it off once you've explored it, and add your own. Saved on this device.</p>
        </div>
        <Pill tone="teal" style={{ fontSize: 14, padding: '8px 14px' }}>{explored === 1 ? '1 explored' : `${explored} explored`}</Pill>
      </div>
      <div className="grid" style={{ '--min': '320px', gap: '12px 40px', alignItems: 'start' }}>
        <div>
          <h4 className="eyebrow" style={{ color: 'var(--peach-ink)', marginBottom: 4 }}>Recommended</h4>
          {T.media.map((m, i) => {
            const k = `${T.id}-m${i}`;
            return (
              <div key={k} className="lib-item">
                <Check on={!!st.done[k]} onToggle={toggle(k)} label={`Mark as explored: ${m.title}`} disabled={locked} />
                <span className="stack" style={{ '--gap': '4px' }}>
                  <Pill tone="peach" size="xs">{m.type}</Pill>
                  <a className="lib-item__title" href={m.url} target="_blank" rel="noopener noreferrer">
                    {m.title} <span aria-hidden="true">↗</span>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                  <span style={{ fontSize: 13, color: 'var(--subtle)' }}>{m.by}</span>
                </span>
              </div>
            );
          })}
        </div>
        <div>
          <h4 className="eyebrow" style={{ color: 'var(--peach-ink)', marginBottom: 4 }}>Already explored</h4>
          <p style={{ fontSize: 14, lineHeight: 1.55, color: 'var(--muted)', marginBottom: 6 }}>Anything you've already read, watched or listened to that builds this skill counts.</p>
          {mine.map((e) => (
            <div key={e.id} className="lib-item">
              <span className="check is-on" aria-hidden="true"><span className="check__mark">✓</span></span>
              <span className="stack" style={{ flex: 1, '--gap': '4px' }}>
                <Pill tone="teal" size="xs">{e.type}</Pill>
                {e.link ? (
                  <a className="lib-item__title" href={e.link} target="_blank" rel="noopener noreferrer">{e.title} <span aria-hidden="true">↗</span></a>
                ) : (
                  <span className="lib-item__title">{e.title}</span>
                )}
                {e.by && <span style={{ fontSize: 13, color: 'var(--subtle)' }}>{e.by}</span>}
                {e.note && <span style={{ fontSize: 14, lineHeight: 1.55, color: 'var(--ink-2)', fontStyle: 'italic' }}>“{e.note}”</span>}
              </span>
              <LinkButton onClick={() => remove(e.id)} aria-label={`Remove ${e.title}`} style={{ color: 'var(--subtle)', padding: '2px 0' }}>Remove</LinkButton>
            </div>
          ))}
          <div className="card card--sand stack" style={{ borderRadius: 18, padding: 20, marginTop: 14 }}>
            <div className="grid" style={{ '--min': '150px', '--gap': '12px' }}>
              <Field id="lib-type" label="Type">
                <select id="lib-type" className="input" value={form.type} onChange={upd('type')}>
                  {LIB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </Field>
              <Field id="lib-by" label="By (optional)">
                <input id="lib-by" className="input" value={form.by} onChange={upd('by')} placeholder="Author, host or speaker" />
              </Field>
            </div>
            <Field id="lib-title" label="Title">
              <input id="lib-title" className="input" value={form.title} onChange={upd('title')} placeholder="e.g. Atomic Habits" />
              {missing && <span className="error-text">Add a title.</span>}
            </Field>
            <Field id="lib-link" label="Link (optional)">
              <input id="lib-link" type="url" className="input" value={form.link} onChange={upd('link')} placeholder="Paste a link to share" />
            </Field>
            <Field id="lib-note" label="What stuck with you? (optional)">
              <textarea id="lib-note" className="input" rows={2} value={form.note} onChange={upd('note')} placeholder="One idea you took away" />
            </Field>
            <Button size="sm" onClick={add} style={{ alignSelf: 'flex-start', padding: '12px 20px' }}>Add to my library</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SoloTab({ T, st, set, toggle, locked }) {
  const tried = T.practice.filter((p, i) => st.done[`${T.id}-p${i}`]).length;
  return (
    <>
      <div className="grid" style={{ '--min': '360px', '--gap': '28px', alignItems: 'start' }}>
        <div className="card">
          <h3 className="h-3" style={{ marginBottom: 4 }}>Reflect</h3>
          <p className="small" style={{ marginBottom: 20 }}>Private journal, saved on this device.</p>
          <div className="stack" style={{ '--gap': '20px' }}>
            {T.reflect.map((prompt, i) => {
              const k = `${T.id}-${i}`;
              return (
                <label key={k} className="stack" style={{ '--gap': '10px' }}>
                  <span className="quote" style={{ fontSize: 18 }}>{prompt}</span>
                  <textarea
                    className="input input--soft"
                    rows={3}
                    placeholder="Start writing…"
                    value={st.journal[k] || ''}
                    onChange={(e) => {
                      const v = e.target.value;
                      set((s) => ({ journal: { ...s.journal, [k]: v } }));
                    }}
                  />
                </label>
              );
            })}
          </div>
        </div>
        <div className="card">
          <h3 className="h-3" style={{ marginBottom: 4 }}>Practice</h3>
          <p className="small" style={{ marginBottom: 16 }}>{tried} of {T.practice.length} tried. Check them off as you go.</p>
          <div className="stack" style={{ '--gap': '10px' }}>
            {T.practice.map((p, i) => {
              const k = `${T.id}-p${i}`;
              return (
                <div key={k} className="task">
                  <Check on={!!st.done[k]} onToggle={toggle(k)} label={`Mark as tried: ${p.title}`} disabled={locked} />
                  <div className="stack" style={{ '--gap': '5px' }}>
                    <div className="row row--between row--baseline">
                      <span className="task__title">{p.title}</span>
                      <span className="task__time">{p.time}</span>
                    </div>
                    {p.sub && <Pill tone="peach" size="xs">{p.sub}</Pill>}
                    <span className="task__desc">{p.desc}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <LearningLibrary T={T} st={st} set={set} toggle={toggle} locked={locked} />
    </>
  );
}

function TeamTab({ T, st, toggle, locked }) {
  return (
    <div className="grid" style={{ '--min': '360px', '--gap': '28px', alignItems: 'start' }}>
      <div className="card">
        <h3 className="h-3" style={{ marginBottom: 4 }}>Team rituals</h3>
        <p className="small" style={{ marginBottom: 16 }}>Pick one. Run it for a quarter, then review it together.</p>
        <div className="stack" style={{ '--gap': '10px' }}>
          {T.team.map((p, i) => {
            const k = `${T.id}-t${i}`;
            return (
              <div key={k} className="task task--teal">
                <Check deep on={!!st.done[k]} onToggle={toggle(k)} label={`Mark as run: ${p.title}`} disabled={locked} />
                <div className="stack" style={{ '--gap': '5px' }}>
                  <div className="row row--between row--baseline">
                    <span className="task__title">{p.title}</span>
                    <span className="task__time" style={{ color: 'var(--teal-ink)' }}>{p.time}</span>
                  </div>
                  <span className="task__desc" style={{ color: 'var(--teal-deep)' }}>{p.desc}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="card">
        <h3 className="h-3" style={{ marginBottom: 4 }}>1:1 conversation guide</h3>
        <p className="small" style={{ marginBottom: 16 }}>Choose one or two for your next 1:1. Listen more than you speak.</p>
        <div className="stack" style={{ '--gap': '10px' }}>
          {T.oneone.map((q) => (
            <div key={q} className="quote bubble">“{q}”</div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CoachTab({ D, T, actions }) {
  return (
    <div className="card grid" style={{ borderRadius: 30, padding: 36, '--min': '300px', '--gap': '32px', alignItems: 'center' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '110px minmax(0,1fr)', gap: 20, alignItems: 'center' }}>
        <div style={{ width: 110, height: 110, borderRadius: '50%', overflow: 'hidden', background: 'var(--lav-tint)' }}>
          <Photo circle src="/photos/coach-samantha-2.jpg" alt={D.coach.name} />
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--lav-ink)', marginBottom: 6 }}>Suggested coaching focus</div>
          <div style={{ fontSize: 22, fontWeight: 800, lineHeight: 1.25 }}>{T.coach}</div>
        </div>
      </div>
      <div className="stack" style={{ '--gap': '10px', alignItems: 'flex-start' }}>
        <div style={{ fontSize: 15, lineHeight: 1.55, color: 'var(--muted)' }}>
          Bring your score, a journal note, and one practice you tried. {D.coach.name} will help you plan what's next.
        </div>
        <div className="row" style={{ '--gap': '10px', marginTop: 6 }}>
          <Button size="md" onClick={() => actions.openCoach([T.name], '1:1 coaching · 60 min')}>Book a 1:1 session</Button>
          <Button size="md" variant="teal" onClick={() => actions.openCoach([T.name], 'Team session · 90 min')}>Book a team session</Button>
        </div>
      </div>
    </div>
  );
}

export default function Skill(props) {
  const { D, st, set, go, results, plan, actions } = props;
  const ti = Math.max(0, D.themes.findIndex((t) => t.id === st.themeId));
  const T = D.themes[ti];
  const row = results.rows[ti];
  const P = plan[T.id];
  const tint = SKILL_TINT[T.id];
  const locked = P.isLocked;
  const toggle = (k) => () => {
    if (!locked) set((s) => ({ done: { ...s.done, [k]: !s.done[k] } }));
  };

  // Previous / next follow the plan order, wrapping around.
  const order = results.ranked.map((r) => r.id);
  const pi = order.indexOf(T.id);
  const prevT = D.themes.find((t) => t.id === order[(pi + order.length - 1) % order.length]);
  const nextT = D.themes.find((t) => t.id === order[(pi + 1) % order.length]);

  // Check-in reminder for the current month.
  const curId = order.find((id) => plan[id].isCurrent);
  const nextId = curId ? order.find((id) => plan[id].month === plan[curId].month + 1) : null;
  const coachFirst = D.coach.name.split(' ')[0];
  const nameOf = (id) => D.themes.find((t) => t.id === id).name;
  const checkinText = P.isCurrent
    ? nextId
      ? `Make sure your check-in with ${coachFirst} is booked for on or before ${P.ends}, so you can talk through ${T.name} before ${nameOf(nextId)} opens on ${plan[nextId].opens}.`
      : `Make sure your wrap-up session with ${coachFirst} is booked for on or before ${P.ends}, so you can look back on all six months together.`
    : '';

  const tab = st.tab === 'team' || st.tab === 'coach' ? st.tab : 'solo';
  const hasScore = row.hasSelf || row.hasTeam;

  return (
    <main className="page page--detail">
      <button type="button" className="back-link" onClick={() => go('themes')}>← All skills</button>

      <section className="skill-hero" style={{ background: tint.tint }}>
        <div className="stack">
          <Pill tone="white" style={{ color: tint.ink, padding: '6px 13px' }}>Month {P.month} of 6 · {P.range}</Pill>
          <h1 className="h-display">{T.name}</h1>
          <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--ink-2)' }}>{T.intro}</p>
          {hasScore && (
            <div className="row" style={{ '--gap': '10px', marginTop: 6 }}>
              <span className="chip-stat"><span style={{ color: 'var(--muted)' }}>Score</span> <strong>{row.hasSelf ? row.selfText : row.teamText}</strong></span>
              {row.hasTeam && row.hasSelf && (
                <span className="chip-stat"><span style={{ color: 'var(--teal-ink)' }}>Team</span> <strong>{row.teamText}</strong></span>
              )}
              <span className="chip-stat"><Dot color={row.bandColor} /><strong>{row.band}</strong></span>
            </div>
          )}
        </div>
        <div className="skill-hero__photo">
          <Photo src={SKILL_PHOTO[T.id]} alt={SKILL_PHOTO_ALT[T.id]} />
        </div>
      </section>

      <section className="grid" style={{ '--min': '340px', '--gap': '28px', alignItems: 'stretch', marginBottom: 64 }}>
        <div className="card stack" style={{ padding: 32, '--gap': '16px' }}>
          <SectionHeading n={1}>What it is</SectionHeading>
          <p className="prose">{T.what}</p>
          {Array.isArray(T.tensions) && T.tensions.length > 0 && (
            <div className="stack" style={{ '--gap': '10px' }}>
              <span className="eyebrow" style={{ color: 'var(--lav-ink)' }}>The five tensions</span>
              {T.tensions.map((tn) => (
                <div key={tn.name} className="tile">
                  <div className="tile__title">{tn.name}</div>
                  <div className="tile__text">{tn.desc}</div>
                </div>
              ))}
            </div>
          )}
          {T.subs && (
            <div className="grid" style={{ '--min': '190px', '--gap': '10px' }}>
              {T.subs.map((sb) => (
                <div key={sb.key} className="tile">
                  <div className="tile__title">{sb.name}</div>
                  <div className="tile__text">{sb.desc}</div>
                </div>
              ))}
            </div>
          )}
          <p className="fine" style={{ marginTop: 'auto', paddingTop: 4 }}>Source: {T.whatSrc}</p>
        </div>
        <div className="card stack" style={{ padding: 32, '--gap': '16px' }}>
          <SectionHeading n={2}>Why it matters</SectionHeading>
          <p className="prose">{T.why}</p>
          <div className="big-stat">
            <div className="big-stat__num">{T.stat.big}</div>
            <p style={{ fontSize: 16, lineHeight: 1.55, margin: '0 0 10px', color: 'var(--navy)' }}>{T.stat.text}</p>
            <div style={{ fontSize: 12.5, color: 'var(--lav-ink)' }}>{T.stat.src}</div>
          </div>
          <p className="fine" style={{ marginTop: 'auto', paddingTop: 4 }}>Sources: {T.whySrc}</p>
        </div>
      </section>

      {locked && (
        <div className="notice card--muted" style={{ color: 'var(--ink-2)' }}>
          <strong style={{ color: 'var(--ink)' }}>Opens {P.opens}.</strong> This is Month {P.month} of the plan. Read ahead if you like; the practices, rituals and check-offs open when the month starts.
        </div>
      )}
      {P.isCurrent && (
        <div className="notice card--lav row row--between" style={{ '--gap': '16px' }}>
          <span style={{ color: 'var(--navy)' }}><strong>This month's skill.</strong> {checkinText}</span>
          <Button size="sm" onClick={() => actions.openCoach([T.name])}>Book by {P.ends}</Button>
        </div>
      )}

      <div style={{ marginBottom: 8 }}>
        <SectionHeading n={3}>How to build it</SectionHeading>
      </div>
      <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--muted)', margin: '0 0 20px', maxWidth: '40em' }}>Start on your own, bring it to your team, then take it to your coach.</p>
      <div className="tabs" role="tablist">
        {TABS.map(([k, label], i) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={'tab' + (tab === k ? ' is-on' : '')} onClick={() => set({ tab: k })}>
            <span className="tab__n">{i + 1}</span>
            {label}
          </button>
        ))}
      </div>

      {tab === 'solo' && <SoloTab T={T} st={st} set={set} toggle={toggle} locked={locked} />}
      {tab === 'team' && <TeamTab T={T} st={st} toggle={toggle} locked={locked} />}
      {tab === 'coach' && <CoachTab D={D} T={T} actions={actions} />}

      <div className="row row--between" style={{ '--gap': '16px', marginTop: 56 }}>
        <button type="button" className="pager" onClick={() => actions.openTheme(prevT.id)}>
          <span className="pager__dir">← Previous</span>
          <span className="pager__name">{prevT.name}</span>
        </button>
        <button type="button" className="pager" style={{ textAlign: 'right' }} onClick={() => actions.openTheme(nextT.id)}>
          <span className="pager__dir">Next →</span>
          <span className="pager__name">{nextT.name}</span>
        </button>
      </div>
    </main>
  );
}
