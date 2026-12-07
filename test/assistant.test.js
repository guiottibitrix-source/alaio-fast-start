import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { createApp } from '../server.js';
import { createFaq, htmlToText, keywords } from '../lib/faq.js';
import { createAssistant } from '../lib/assistant.js';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'afs-'));
const json = (body, init = {}) => new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' }, ...init });

test('htmlToText strips tags, entities and portal markers', () => {
  assert.equal(htmlToText('<p>Hello&nbsp;&amp; welcome [w]</p><p>Line&#33;[/w]</p>'), 'Hello & welcome\nLine!');
  assert.deepEqual(keywords('How do I register a purchase for my client?'), ['how', 'register', 'purchase', 'client'].filter(w => !['how'].includes(w)));
});

test('FAQ sync stores active articles per language, skips unchanged, and stores nothing on failure', async () => {
  const dir = tmp(); let fail = false, calls = 0;
  const arts = [{ id: '1', code: '1', name: 'Register purchases to the client', status: 'active', needsId: false, url: 'https://x/1/', sections: ['Sales'], updatedAt: 'x', html: '<p>Always register the purchase to the end client account.</p>' },
    { id: '2', name: 'Old', status: 'archived', url: 'https://x/2/', html: '<p>old</p>' }, { id: 'n-1', name: 'Draft', status: 'active', needsId: true, url: '', html: '' }];
  const fetchImpl = async url => { calls++; const u = String(url);
    if (u.endsWith('/api/mirror')) return json({ format: 1, langs: [{ lang: 'en', rev: 5, total: 3, urlBase: 'https://x/' }] });
    if (fail) return new Response('{}', { status: 500 });
    return json({ lang: 'en', rev: 5, generatedAt: 'g', next: null, articles: arts, allIds: ['1', '2'] }); };
  const faq = createFaq({ dir, key: 'k', appId: 'a', fetchImpl });
  fail = true; await assert.rejects(faq.sync()); assert.equal(fs.existsSync(path.join(dir, 'en.json')), false);
  fail = false; const r = await faq.sync(); assert.equal(r.report[0].total, 1);
  const hits = await faq.search('en', 'register purchase client'); assert.equal(hits[0].id, '1'); assert.match(hits[0].excerpt, /end client/);
  const again = await faq.sync(); assert.equal(again.report[0].skipped, true);
});

const fakeFaq = { configured: () => true, search: async (l) => [{ title: 'A1', url: 'https://faq/1/', sections: [], excerpt: 'e1', similarity: 0.8 }, { title: 'A2', url: 'https://faq/2/', sections: [], excerpt: 'e2', similarity: 0.7 }] };
const mk = out => createAssistant({ faq: fakeFaq, ai: { configured: true, chatJson: async () => out }, getLesson: () => null, helpdesk: async () => [{ title: 'H', url: 'https://helpdesk.bitrix24.com/open/1/' }] });

test('assistant keeps only valid source numbers, cleans leaked fields, shows Helpdesk only when needed', async () => {
  const a = await mk({ answer: 'Use the Partner Store.\n"sources": [1, 2], "technical": false}', sources: [2, 9, 2], technical: false, covered: true }).answer({ lang: 'en', message: 'q' });
  assert.equal(a.answer, 'Use the Partner Store.'); assert.deepEqual(a.sources.map(s => s.url), ['https://faq/2/']); assert.equal(a.helpdesk, null);
  const b = await mk({ answer: 'This is a product question.', sources: [], technical: true, covered: false }).answer({ lang: 'de', message: 'q' });
  assert.deepEqual(b.sources, []); assert.equal(b.helpdesk.home, 'https://helpdesk.bitrix24.de/'); assert.equal(b.helpdesk.results.length, 1);
});

test('scope guard: off-topic questions get a refusal with no sources, Helpdesk or web links', async () => {
  const a = await mk({ onTopic: false, answer: '', sources: [1], helpdesk: [1], web: [], technical: true, covered: true }).answer({ lang: 'pt-BR', message: 'receita de carbonara' });
  assert.equal(a.onTopic, false); assert.match(a.answer, /Alaio/); assert.deepEqual(a.sources, []); assert.equal(a.helpdesk, null); assert.equal(a.web, null);
});
test('assistant reads Helpdesk articles, mentions them and offers web results and search links', async () => {
  let seen = '';
  const asst = createAssistant({ faq: fakeFaq, getLesson: () => null,
    ai: { configured: true, chatJson: async m => { seen = m.at(-1).content; return { onTopic: true, answer: 'See the Helpdesk article "H".', sources: [], helpdesk: [1], web: [1, 9], technical: true, covered: true }; } },
    helpdesk: async () => [{ title: 'H', url: 'https://helpdesk.bitrix24.com/open/1/' }], article: async () => 'Step one: open CRM.',
    web: { search: async () => [{ title: 'W', url: 'https://www.bitrix24.com/x', snippet: 's' }] } });
  const r = await asst.answer({ lang: 'en', message: 'how do I set up automation rules?' });
  assert.match(seen, /\[H1\] H\nStep one: open CRM\./); assert.match(seen, /\[W1\] W/);
  assert.deepEqual(r.helpdesk.results.map(x => x.title), ['H']); assert.deepEqual(r.web.results.map(x => x.title), ['W']);
  assert.ok(r.web.links.some(l => l.kind === 'youtube' && l.url.startsWith('https://www.youtube.com/results?')));
});

test('API: assistant validates input, requires auth, is rate limited; FAQ sync is admin-only', async () => {
  const assistant = { ready: () => true, answer: async () => ({ answer: 'ok', sources: [], helpdesk: null }) };
  let synced = 0; const faq = { configured: () => true, status: async () => ({ configured: true, syncing: false, langs: {} }), sync: async () => { synced++; }, hasData: async () => true, stale: async () => false };
  const mkApp = (mode) => createApp({ AUTH_MODE: mode, DATA_DIR: tmp(), assistant, faq }).listen(0);
  // dev mode user is ADMIN
  let server = mkApp('dev'); const base = () => `http://127.0.0.1:${server.address().port}`;
  try {
    const { token } = await (await fetch(base() + '/auth/session', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })).json();
    const H = { authorization: 'Bearer ' + token, 'content-type': 'application/json' };
    assert.equal((await fetch(base() + '/api/assistant', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"message":"x"}' })).status, 401);
    assert.equal((await fetch(base() + '/api/assistant', { method: 'POST', headers: H, body: '{"message":"  "}' })).status, 400);
    assert.equal((await fetch(base() + '/api/faq/sync', { method: 'POST', headers: H, body: '{}' })).status, 202);
    let last; for (let i = 0; i < 13; i++) last = await fetch(base() + '/api/assistant', { method: 'POST', headers: H, body: JSON.stringify({ message: 'hi ' + i }) });
    assert.equal(last.status, 429);
  } finally { server.close(); }
  server = mkApp('gateway');
  try {
    const s = await fetch(base() + '/auth/session', { method: 'POST', headers: { 'content-type': 'application/json', 'x-vibe-user-id': '5', 'x-vibe-portal-id': 'p', 'x-vibe-user-role': 'MEMBER' }, body: '{}' });
    const { token } = await s.json();
    assert.equal((await fetch(base() + '/api/faq/sync', { method: 'POST', headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' }, body: '{}' })).status, 403);
  } finally { server.close(); }
});

test('API: /api/version is public and never cached', async () => {
  const server = createApp({ AUTH_MODE: 'dev', DATA_DIR: tmp() }).listen(0);
  try {
    const r = await fetch(`http://127.0.0.1:${server.address().port}/api/version`);
    assert.equal(r.status, 200); assert.equal(r.headers.get('cache-control'), 'no-store'); assert.ok('commit' in await r.json());
  } finally { server.close(); }
});
