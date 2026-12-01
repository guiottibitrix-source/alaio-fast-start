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
export const partCount = lesson => (lesson.parts || [1]).length;
export const openedParts = (state, id) => Object.keys(state.lessons[id]?.opened || {}).map(Number).sort((a, b) => a - b);
export const allPartsOpened = (state, lesson) => openedParts(state, lesson.id).length >= partCount(lesson);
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
  return next;
}
export function confirmFinal(state, lessons) {
  if (!lessons.every(l => state.lessons[l.id]?.done)) throw new RuleError('lessons_incomplete');
  const next = structuredClone(state);
  next.confirmed = true; next.confirmedAt ??= new Date().toISOString();
  return next;
}
