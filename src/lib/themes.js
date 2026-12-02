// Per-skill colour and photo assignments.
import crops from '../data/photo-crops.json';

const TEAL = { tint: 'var(--teal-tint)', ink: 'var(--teal-ink)', tone: 'teal' };
const LAV = { tint: 'var(--lav-tint)', ink: 'var(--lav-ink)', tone: 'lav' };
const PEACH = { tint: 'var(--peach-tint)', ink: 'var(--peach-ink)', tone: 'peach' };

export const SKILL_TINT = {
  self: TEAL,
  purpose: LAV,
  inclusion: PEACH,
  paradox: TEAL,
  safety: LAV,
  human: PEACH,
};

export const SKILL_PHOTO = {
  self: '/photos/skill-self.png',
  purpose: '/photos/skill-purpose.png',
  inclusion: '/photos/step-2.png',
  paradox: '/photos/skill-paradox.png',
  safety: '/photos/skill-safety.png',
  human: '/photos/skill-human.png',
};

export const SKILL_PHOTO_ALT = {
  self: 'A quiet moment of reflection',
  purpose: 'A team connected to its mission',
  inclusion: 'A diverse team in conversation',
  paradox: 'A leader weighing a decision',
  safety: 'Someone speaking up in a meeting',
  human: 'A leader listening closely',
};

export const TEAM_BG = ['var(--teal-tint)', 'var(--peach-tint)', 'var(--lav-tint)'];

/** Saved framing for a photo slot, from the design: { s, x, y, src? }. */
export const cropFor = (id) => crops[id] || null;
