import { useCallback, useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'iot-larkspur-v2';

function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

const VIEWS = ['home', 'assess', 'results', 'themes', 'theme', 'coach', 'org', 'people', 'refs'];

// Plain "#name" hashes, e.g. #results or #skill-safety.
function parseHash() {
  const h = (window.location.hash || '').replace(/^#/, '');
  if (h.startsWith('skill-')) return { view: 'theme', themeId: h.slice(6) };
  return VIEWS.includes(h) ? { view: h } : { view: 'home' };
}

const toHash = (view, themeId) => (view === 'theme' ? `#skill-${themeId}` : view === 'home' ? '' : `#${view}`);

/**
 * App state with class-style merging (`set({ ... })` or `set(s => ({ ... }))`).
 * Progress that should survive a reload is saved to localStorage on this device.
 */
export function useToolkit() {
  const saved = useRef(loadSaved()).current;
  const [st, setSt] = useState(() => ({
    view: 'home',
    themeId: 'self',
    ...parseHash(),
    example: false,
    tab: 'solo',
    wave: 1,
    // assessment
    mode: null,
    step: 0,
    draft: saved.draft || {},
    draftMode: saved.draftMode || null,
    memberName: '',
    showMissing: false,
    memberDone: false,
    // saved progress
    selfAnswers: saved.selfAnswers || null,
    planStart: saved.planStart || null,
    team: saved.team || [],
    journal: saved.journal || {},
    done: saved.done || {},
    lib: saved.lib || {},
    requests: saved.requests || [],
    // coach form
    coachSent: false,
    cFocus: [],
    cFormat: '1:1 coaching · 60 min',
    cTimes: [],
    cNote: '',
    focusMissing: false,
    // presentation
    presenting: false,
    pStep: 0,
  }));

  const set = useCallback((patch) => setSt((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) })), []);

  const go = useCallback(
    (view, extra) => {
      set({ view, ...(extra || {}) });
      window.scrollTo(0, 0);
    },
    [set],
  );

  // Keep the address bar in step with the current page, and follow back/forward.
  useEffect(() => {
    const h = toHash(st.view, st.themeId);
    if ((window.location.hash || '') !== h) {
      window.location.hash = h;
    }
  }, [st.view, st.themeId]);
  useEffect(() => {
    const onHash = () => set(parseHash());
    window.addEventListener('hashchange', onHash);
    window.addEventListener('popstate', onHash);
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('popstate', onHash);
    };
  }, [set]);

  useEffect(() => {
    const { selfAnswers, team, journal, done, requests, lib, planStart, mode, draft } = st;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          selfAnswers,
          team,
          journal,
          done,
          requests,
          lib,
          planStart,
          draft: mode === 'self' ? draft : saved.draft || {},
          draftMode: mode === 'self' ? 'self' : null,
        }),
      );
    } catch {
      /* storage full or unavailable */
    }
  }, [st, saved]);

  return { st, set, go };
}
