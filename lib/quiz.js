// "How well do you know Alaio?": 20 multiple-choice questions, 4 options each, weights 1 / 0.5 / 0 / 0.
// Grading and the learning list are computed on the server; the browser never receives the weights before answering.
import { helpdeskSearch } from './helpdesk.js';
import { RuleError } from './course.js';

// Upper bound of each level, in % correct (inclusive). Professional covers everything above 60% up to 94%.
export const LEVELS = [
  { id: 1, name: 'Cold Boot', upTo: 30 },
  { id: 2, name: 'Sandbox', upTo: 40 },
  { id: 3, name: 'Power User', upTo: 60 },
  { id: 4, name: 'System Architect', upTo: 94.99 },
  { id: 5, name: 'Root Access', upTo: 100 }
];
export const levelFor = pct => LEVELS.find(l => pct <= l.upTo + 1e-9) || LEVELS.at(-1);
export const publicQuiz = quiz => ({
  questions: quiz.questions.map(q => { const t = quiz.topics[q.topic] || {}; return { id: q.id, q: q.q, o: q.o.map(x => x.t), tool: { title: t.title, color: t.color, ink: t.ink, icon: t.icon } }; }),
  levels: LEVELS
});

export function grade(quiz, answers) {
  const qs = quiz.questions;
  if (!Array.isArray(answers) || answers.length !== qs.length || !answers.every((a, i) => Number.isInteger(a) && a >= 0 && a < qs[i].o.length)) throw new RuleError('bad_answers');
  const review = qs.map((q, i) => ({ id: q.id, topic: q.topic, chosen: answers[i], best: q.o.findIndex(x => x.w === 1), weight: q.o[answers[i]].w }));
  const score = review.reduce((a, r) => a + r.weight, 0), pct = Math.round((score / qs.length) * 1000) / 10;
  return { score, max: qs.length, pct, level: levelFor(pct), review };
}

// Where to learn more about what was missed: our lessons, curated pages, live Helpdesk articles, YouTube and web searches.
export async function studyList(quiz, review, { helpdesk = helpdeskSearch, max = 4 } = {}) {
  const lost = new Map();
  for (const r of review) if (r.weight < 1) lost.set(r.topic, (lost.get(r.topic) || 0) + (1 - r.weight));
  const topics = [...lost].sort((a, b) => b[1] - a[1]).slice(0, max).map(([id, pts]) => ({ id, pts, ...quiz.topics[id] })).filter(t => t.title);
  return Promise.all(topics.map(async t => ({
    id: t.id, title: t.title, color: t.color, ink: t.ink, icon: t.icon, missed: review.filter(r => r.topic === t.id && r.weight < 1).map(r => r.id), lesson: t.lesson ? { id: t.lesson[0], label: t.lesson[1] } : null,
    links: (t.links || []).map(([u, title, kind]) => ({ url: u, title, kind })),
    helpdesk: t.hd ? await helpdesk('en', t.hd, { k: 1 }) : [],
    youtube: `https://www.youtube.com/results?search_query=${encodeURIComponent('Bitrix24 ' + (t.yt || t.title))}`,
    web: `https://www.google.com/search?q=${encodeURIComponent('Bitrix24 ' + (t.yt || t.title))}`
  })));
}
