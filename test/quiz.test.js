import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { createApp } from '../server.js';
import { loadQuiz } from '../lib/content.js';
import { grade, levelFor, publicQuiz, studyList } from '../lib/quiz.js';

const quiz = loadQuiz();
const pick = w => quiz.questions.map(q => q.o.findIndex(o => o.w === w));      // answers with the first option of weight w
const mix = (n, w) => quiz.questions.map((q, i) => q.o.findIndex(o => o.w === (i < n ? w : 0)));

test('quiz content: 20 questions, 4 options each with weights 1, 0.5, 0, 0', () => {
  assert.equal(quiz.questions.length, 20);
  for (const q of quiz.questions) {
    assert.equal(q.o.length, 4, 'q' + q.id);
    assert.deepEqual(q.o.map(o => o.w).sort((a, b) => b - a), [1, 0.5, 0, 0], 'q' + q.id);
    assert.ok(quiz.topics[q.topic], 'topic of q' + q.id);
  }
});
test('levels follow the thresholds: 30 / 40 / 60 / below 95 / 95 and up', () => {
  const at = p => levelFor(p).name;
  assert.equal(at(0), 'Cold Boot'); assert.equal(at(30), 'Cold Boot'); assert.equal(at(30.5), 'Sandbox'); assert.equal(at(40), 'Sandbox');
  assert.equal(at(45), 'Power User'); assert.equal(at(60), 'Power User'); assert.equal(at(65), 'System Architect'); assert.equal(at(94.5), 'System Architect');
  assert.equal(at(95), 'Root Access'); assert.equal(at(100), 'Root Access');
});
test('grading: full marks, half marks, zero, and invalid input', () => {
  assert.equal(grade(quiz, pick(1)).score, 20); assert.equal(grade(quiz, pick(1)).level.name, 'Root Access');
  assert.equal(grade(quiz, pick(0.5)).score, 10); assert.equal(grade(quiz, pick(0.5)).level.name, 'Power User');
  assert.equal(grade(quiz, pick(0)).pct, 0);
  assert.equal(grade(quiz, mix(8, 1)).pct, 40);
  assert.throws(() => grade(quiz, [0, 1]), { code: 'bad_answers' });
  assert.throws(() => grade(quiz, quiz.questions.map(() => 9)), { code: 'bad_answers' });
});
test('the public quiz never carries the weights', () => {
  assert.ok(!JSON.stringify(publicQuiz(quiz)).includes('"w"'));
});
test('study list covers only what was missed, worst topic first, with live Helpdesk links', async () => {
  const g = grade(quiz, pick(0));
  const list = await studyList(quiz, g.review, { helpdesk: async (_l, q) => [{ title: 'H ' + q, url: 'https://helpdesk.bitrix24.com/open/1/' }], max: 3 });
  assert.equal(list.length, 3); assert.ok(list[0].missed.length >= list[2].missed.length);
  assert.ok(list.every(t => t.youtube.startsWith('https://www.youtube.com/results?') && t.web.startsWith('https://www.google.com/search?')));
  assert.equal((await studyList(quiz, grade(quiz, pick(1)).review)).length, 0);
});
test('API: quiz needs lesson 2 unlocked, saves the result, and returns the last one', async () => {
  const server = createApp({ AUTH_MODE: 'dev', DATA_DIR: fs.mkdtempSync(path.join(os.tmpdir(), 'q-')), helpdesk: async () => [] }).listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const { token } = await (await fetch(base + '/auth/session', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })).json();
    const H = { authorization: 'Bearer ' + token, 'content-type': 'application/json' };
    assert.equal((await fetch(base + '/api/quiz', { headers: H })).status, 409);        // lesson 2 still locked
    assert.equal((await fetch(base + '/api/quiz', { method: 'POST', headers: H, body: JSON.stringify({ answers: pick(1) }) })).status, 409);
    // unlock lesson 2 by finishing lesson 1
    const lessons = (await (await fetch(base + '/api/course', { headers: H })).json()).lessons;
    for (let i = 0; i < lessons[0].checkTexts.length; i++) assert.equal((await fetch(base + '/api/lessons/1/checks/' + i, { method: 'PUT', headers: H, body: '{"status":"ok"}' })).status, 409);   // parts not read yet
    for (let i = 0; i < lessons[0].parts.length; i++) await fetch(base + `/api/lessons/1/parts/${i}/read`, { method: 'POST', headers: H });
    for (let i = 0; i < lessons[0].checkTexts.length; i++) await fetch(base + '/api/lessons/1/checks/' + i, { method: 'PUT', headers: H, body: '{"status":"ok"}' });
    assert.equal((await fetch(base + '/api/lessons/1/complete', { method: 'POST', headers: H })).status, 200);
    const q = await (await fetch(base + '/api/quiz', { headers: H })).json();
    assert.equal(q.questions.length, 20); assert.equal(q.result, null); assert.ok(!JSON.stringify(q).includes('"w"'));
    assert.equal((await fetch(base + '/api/quiz', { method: 'POST', headers: H, body: '{"answers":[1]}' })).status, 400);
    const r = await (await fetch(base + '/api/quiz', { method: 'POST', headers: H, body: JSON.stringify({ answers: mix(12, 1) }) })).json();
    assert.equal(r.pct, 60); assert.equal(r.level.name, 'Power User'); assert.ok(r.study.length > 0);
    const again = await (await fetch(base + '/api/quiz', { headers: H })).json();
    assert.equal(again.result.score, 12);
  } finally { server.close(); }
});
