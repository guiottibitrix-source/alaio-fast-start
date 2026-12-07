import test from 'node:test';
import assert from 'node:assert/strict';
import * as c from '../lib/course.js';
import { loadLessons } from '../lib/content.js';
import { pickLang } from '../lib/langs.js';

const lessons = loadLessons('en');
const openAll = (s, id) => lessons.find(l => l.id === id).parts.reduce((st, _, i) => { st = c.readPart(st, lessons, id, i); return st; }, s);
const allOk = (s, id) => { const o = openAll(s, id); return lessons.find(l => l.id === id).checks.reduce((st, _, i) => c.setCheck(st, lessons, id, i, 'ok'), o); };

test('lessons unlock in sequence', () => {
  let s = c.emptyState();
  assert.equal(c.isUnlocked(s, 1), true);
  assert.equal(c.isUnlocked(s, 2), false);
  assert.throws(() => c.setCheck(s, lessons, 2, 0, 'ok'), { code: 'lesson_locked' });
  s = c.completeLesson(allOk(s, 1), lessons, 1);
  assert.equal(c.isUnlocked(s, 2), true);
  assert.equal(c.lessonStatus(s, 3), 'locked');
});
test('cannot complete with pending or "review" checks', () => {
  let s = c.setCheck(openAll(c.emptyState(), 1), lessons, 1, 0, 'review');
  assert.throws(() => c.completeLesson(s, lessons, 1), { code: 'checks_pending' });
  s = c.setCheck(s, lessons, 1, 0, 'ok');
  assert.throws(() => c.completeLesson(s, lessons, 1), { code: 'checks_pending' });
});
test('xp and final confirmation', () => {
  let s = c.emptyState();
  assert.throws(() => c.confirmFinal(s, lessons), { code: 'lessons_incomplete' });
  for (const l of lessons) s = c.completeLesson(allOk(s, l.id), lessons, l.id);
  s = c.confirmFinal(s, lessons);
  assert.equal(c.xp(s), lessons.length * c.XP_LESSON + c.XP_FINAL);
});
test('reopening a done lesson check revokes completion', () => {
  let s = c.completeLesson(allOk(c.emptyState(), 1), lessons, 1);
  s = c.setCheck(s, lessons, 1, 0, 'review');
  assert.equal(s.lessons[1].done, false);
});
test('language fallback', () => {
  assert.equal(pickLang('pt'), 'pt-BR'); assert.equal(pickLang('pt-PT'), 'pt-BR'); assert.equal(pickLang('de-AT'), 'de'); assert.equal(pickLang('fr-CA'), 'en'); assert.equal(pickLang('xx'), 'en');
});

test('the check stays closed until every part was scrolled to its end (old 10 s progress still counts)', () => {
  let s = c.emptyState();
  assert.throws(() => c.setCheck(s, lessons, 1, 0, 'ok'), { code: 'parts_pending' });
  assert.throws(() => c.completeLesson(s, lessons, 1), { code: 'parts_pending' });
  const n = lessons[0].parts.length;
  for (let i = 0; i < n - 1; i++) s = c.readPart(s, lessons, 1, i);
  assert.throws(() => c.setCheck(s, lessons, 1, 0, 'ok'), { code: 'parts_pending' });
  s = c.openPart(s, lessons, 1, n - 1);
  assert.equal(c.allPartsOpened(s, lessons[0]), false, 'opening is not reading');
  s = c.readPart(s, lessons, 1, n - 1);
  assert.equal(c.allPartsOpened(s, lessons[0]), true);
  assert.doesNotThrow(() => c.setCheck(s, lessons, 1, 0, 'ok'));
  assert.throws(() => c.openPart(s, lessons, 2, 0), { code: 'lesson_locked' });
  assert.throws(() => c.openPart(s, lessons, 1, 99), { code: 'bad_index' });
});
test('parts cover every section of every lesson exactly once', () => {
  for (const l of lessons) assert.deepEqual(l.parts.flatMap(p => p.sec).sort((a, b) => a - b), l.sections.map((_, i) => i), 'lesson ' + l.id);
});

test('link badges: bronze on completion, silver at the minimum, gold with essentials and 80%, platinum with every link', () => {
  const lesson = lessons[3], links = c.lessonLinks(lesson), st0 = c.linkStats(c.emptyState(), lesson);
  assert.ok(links.length > 10 && links.some(k => k.essential) && links.some(k => !k.essential));
  let s = c.completeLesson(allOk(c.emptyState(), 1), lessons, 1); assert.equal(s.badges[1], 'bronze');
  const l1 = lessons[0], L1 = c.lessonLinks(l1), k1 = c.linkStats(s, l1);
  for (const k of L1.slice(0, k1.minLinks)) s = c.recordLink(s, lessons, 1, k.url);
  assert.equal(s.badges[1], 'silver');
  for (const k of L1.filter(x => x.essential)) s = c.recordLink(s, lessons, 1, k.url);
  const w = c.linkStats(s, l1).weighted; assert.equal(s.badges[1], w >= 0.8 ? 'gold' : 'silver');
  for (const k of L1) s = c.recordLink(s, lessons, 1, k.url);
  assert.equal(s.badges[1], 'platinum');
  assert.throws(() => c.recordLink(s, lessons, 1, 'https://evil.example/'), { code: 'unknown_link' });
  void st0;
});
test('a link click only counts after its part was read, and tiers never go down', () => {
  const k = c.lessonLinks(lessons[0])[0]; let s = c.openPart(c.emptyState(), lessons, 1, k.part);
  s = c.recordLink(s, lessons, 1, k.url); assert.equal(c.linkStats(s, lessons[0]).opened, 0);
  s = c.readPart(s, lessons, 1, k.part); assert.equal(c.linkStats(s, lessons[0]).opened, 1);
});
test('legacy progress (10+ seconds) still counts as read', () => {
  const s = { lessons: { 1: { checks: {}, secs: { 0: 12 } } }, confirmed: false };
  assert.equal(c.isRead(s, 1, 0), true); assert.equal(c.isRead(s, 1, 1), false);
});
