// Pure course rules: sequential locking, checklist states, completion and XP.
// No I/O here, so it is easy to test and to reuse on the client if needed.
export const XP_LESSON = 100;
export const XP_FINAL = 100;
export const CHECK = { OK: 'ok', REVIEW: 'review' };

export const emptyState = () => ({ lessons: {}, confirmed: false });
const L = (s, id) => (s.lessons[id] ??= { checks: {}, done: false });

export function isUnlocked(state, id) {
  return id === 1 || !!state.lessons[id - 1]?.done;
}
export function lessonStatus(state, id) {
  const l = state.lessons[id];
  if (!isUnlocked(state, id)) return 'locked';
  if (l?.done) return 'done';
  return Object.keys(l?.checks || {}).length || Object.keys(l?.opened || {}).length ? 'in_progress' : 'todo';
}
// A lesson is cut into parts; the check opens only after every part was opened.
// A part counts as read once the learner scrolled to its end (the client reports it); progress saved
// under the old 10-second rule (`secs`) still counts, so nobody loses what they had.
const LEGACY_MIN_SECS = 10;
export const partCount = lesson => (lesson.parts || [1]).length;
export const openedParts = (state, id) => Object.keys(state.lessons[id]?.opened || {}).map(Number).sort((a, b) => a - b);
export const isRead = (state, id, i) => !!state.lessons[id]?.read?.[i] || (state.lessons[id]?.secs?.[i] || 0) >= LEGACY_MIN_SECS;
export const readParts = (state, lesson) => Array.from({ length: partCount(lesson) }, (_, i) => i).filter(i => isRead(state, lesson.id, i));
export const allPartsOpened = (state, lesson) => readParts(state, lesson).length >= partCount(lesson);
export function readPart(state, lessons, id, index) {   // the learner reached the end of the part
  const lesson = lessons.find(l => l.id === id);
  if (!lesson) throw new RuleError('lesson_not_found');
  if (!isUnlocked(state, id)) throw new RuleError('lesson_locked');
  if (!Number.isInteger(index) || index < 0 || index >= partCount(lesson)) throw new RuleError('bad_index');
  const next = structuredClone(state); const l = L(next, id); (l.read ??= {})[index] = true; (l.opened ??= {})[index] = true;
  return withBadges(next, lessons);
}

/* ---------- links and lesson badges ---------- */
const hrefs = html => [...String(html || '').matchAll(/href="(https?:\/\/[^"]+)"/g)].map(m => m[1]);
const ESSENTIAL_KINDS = new Set(['Store', 'Portal', 'PDF', 'Profile']);
const ESSENTIAL_RE = /(partner[-_ ]?policy|level|bronze|silver|gold|pricing|partner_pricing|nível|nivel|stufe|nivel|poziom)/i;
// Every unique http(s) link of a lesson with the part it appears in and its weight (essential = 2, support = 1).
export function lessonLinks(lesson) {
  const parts = lesson.parts || [{ sec: (lesson.sections || []).map((_, i) => i) }], out = new Map();
  const lastPart = parts.length - 1;
  (lesson.sections || []).forEach((sec, si) => {
    const pi = Math.max(0, parts.findIndex(p => p.sec.includes(si)));
    for (const u of hrefs(JSON.stringify(sec).replace(/\\"/g, '"'))) if (!out.has(u)) out.set(u, { url: u, part: pi, essential: ESSENTIAL_RE.test(u) });
  });
  for (const r of lesson.resources || []) if (/^https?:\/\//.test(r.u || '')) {
    const e = ESSENTIAL_KINDS.has(r.k) || ESSENTIAL_RE.test(r.u) || ESSENTIAL_RE.test(r.t || '');
    out.set(r.u, { url: r.u, part: lastPart, essential: e || out.get(r.u)?.essential || false });
  }
  return [...out.values()];
}
export const TIERS = ['bronze', 'silver', 'gold', 'platinum'];
export const tierRank = t => TIERS.indexOf(t);
export function linkStats(state, lesson) {
  const links = lessonLinks(lesson), opened = state.lessons[lesson.id]?.links || {};
  const valid = links.filter(k => opened[k.url] && isRead(state, lesson.id, k.part));   // a click only counts once its part was really read
  const total = links.length, w = k => (k.essential ? 2 : 1);
  const ess = links.filter(k => k.essential), essOpen = ess.filter(k => valid.includes(k));
  const minLinks = Math.min(total, Math.max(3, Math.ceil(total * 0.3)));
  return { total, opened: valid.length, essTotal: ess.length, essOpened: essOpen.length, minLinks, weighted: links.reduce((a, k) => a + w(k), 0) ? valid.reduce((a, k) => a + w(k), 0) / links.reduce((a, k) => a + w(k), 0) : 1 };
}
// Bronze: lesson done. Silver: + at least the minimum number of links. Gold: + every essential link and 80% of the weighted links. Platinum: every link.
export function tierFor(state, lesson) {
  if (!state.lessons[lesson.id]?.done) return null;
  const k = linkStats(state, lesson);
  if (k.opened >= k.total) return 'platinum';
  if (k.essOpened >= k.essTotal && k.weighted >= 0.8) return 'gold';
  if (k.opened >= k.minLinks) return 'silver';
  return 'bronze';
}
export function withBadges(state, lessons) {   // tiers only go up
  const next = structuredClone(state); next.badges ??= {};
  for (const lesson of lessons) { const t = tierFor(next, lesson); if (t && tierRank(t) > tierRank(next.badges[lesson.id])) next.badges[lesson.id] = t; }
  return next;
}
export function recordLink(state, lessons, id, url) {
  const lesson = lessons.find(l => l.id === id);
  if (!lesson) throw new RuleError('lesson_not_found');
  if (!isUnlocked(state, id)) throw new RuleError('lesson_locked');
  if (!lessonLinks(lesson).some(k => k.url === url)) throw new RuleError('unknown_link');
  const next = structuredClone(state); (L(next, id).links ??= {})[url] = Date.now();
  return withBadges(next, lessons);
}
export function openPart(state, lessons, id, index) {
  const lesson = lessons.find(l => l.id === id);
  if (!lesson) throw new RuleError('lesson_not_found');
  if (!isUnlocked(state, id)) throw new RuleError('lesson_locked');
  if (!Number.isInteger(index) || index < 0 || index >= partCount(lesson)) throw new RuleError('bad_index');
  const next = structuredClone(state); (L(next, id).opened ??= {})[index] = true; return next;
}
export function xp(state, total) {
  const done = Object.values(state.lessons).filter(l => l.done).length;
  return done * XP_LESSON + (state.confirmed ? XP_FINAL : 0);
}
export class RuleError extends Error {
  constructor(code, message) { super(message || code); this.code = code; }
}
// lessons: [{id, checks:[...]}] from content. Returns a new state.
export function setCheck(state, lessons, id, index, status) {
  const lesson = lessons.find(l => l.id === id);
  if (!lesson) throw new RuleError('lesson_not_found');
  if (!isUnlocked(state, id)) throw new RuleError('lesson_locked');
  if (!allPartsOpened(state, lesson)) throw new RuleError('parts_pending');
  if (!Number.isInteger(index) || index < 0 || index >= lesson.checks.length) throw new RuleError('bad_index');
  if (!Object.values(CHECK).includes(status)) throw new RuleError('bad_status');
  const next = structuredClone(state);
  L(next, id).checks[index] = status;
  if (next.lessons[id].done && status !== CHECK.OK) { next.lessons[id].done = false; next.confirmed = false; }
  return next;
}
export function completeLesson(state, lessons, id) {
  const lesson = lessons.find(l => l.id === id);
  if (!lesson) throw new RuleError('lesson_not_found');
  if (!isUnlocked(state, id)) throw new RuleError('lesson_locked');
  if (!allPartsOpened(state, lesson)) throw new RuleError('parts_pending');
  const checks = state.lessons[id]?.checks || {};
  const pending = lesson.checks.map((_, i) => i).filter(i => checks[i] !== CHECK.OK);
  if (pending.length) throw new RuleError('checks_pending', `Pending checks: ${pending.join(',')}`);
  const next = structuredClone(state);
  const l = L(next, id);
  if (!l.done) { l.done = true; l.doneAt = new Date().toISOString(); }
  return withBadges(next, lessons);
}
export function confirmFinal(state, lessons) {
  if (!lessons.every(l => state.lessons[l.id]?.done)) throw new RuleError('lessons_incomplete');
  const next = structuredClone(state);
  next.confirmed = true; next.confirmedAt ??= new Date().toISOString();
  return next;
}

/* ---------- self-assessment quiz (lesson 2): optional, can be retaken, never blocks anything ---------- */
export const QUIZ_LESSON = 2;
export function recordQuiz(state, record) {
  if (!isUnlocked(state, QUIZ_LESSON)) throw new RuleError('lesson_locked');
  const next = structuredClone(state); next.quiz = record; return next;
}
