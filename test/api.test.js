import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { createApp } from '../server.js';

test('api: auth required, locked lesson hides body, sequence enforced', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'afs-'));
  const server = createApp({ AUTH_MODE: 'dev', DATA_DIR: dir }).listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    assert.equal((await fetch(base + '/api/course')).status, 401);
    const { token } = await (await fetch(base + '/auth/session', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })).json();
    const H = { authorization: 'Bearer ' + token, 'content-type': 'application/json' };
    const course = await (await fetch(base + '/api/course', { headers: H })).json();
    assert.equal(course.lessons[0].status, 'todo');
    assert.equal(course.lessons[1].status, 'locked');
    assert.equal(course.lessons[1].sections, undefined);
    const op = await fetch(base + '/api/lessons/1/parts/0/open', { method: 'POST', headers: H });
    assert.equal(op.status, 200); assert.deepEqual((await op.json()).lessons[0].opened, [0]);
    const tk = await (await fetch(base + '/api/lessons/1/parts/0/tick', { method: 'POST', headers: H })).json(); assert.ok(tk.lessons[0].secs[0] >= 0 && tk.lessons[0].secs[0] <= 10);
    assert.equal((await fetch(base + '/api/lessons/1/links', { method: 'POST', headers: H, body: '{"url":"https://evil.example/"}' })).status, 409);
    assert.equal((await fetch(base + '/api/lessons/1/checks/0', { method: 'PUT', headers: H, body: '{"status":"ok"}' })).status, 409);
    const r = await fetch(base + '/api/lessons/2/checks/0', { method: 'PUT', headers: H, body: '{"status":"ok"}' });
    assert.equal(r.status, 409);
    assert.equal((await fetch(base + '/api/reset', { method: 'POST', headers: H })).status, 200);
    assert.deepEqual((await (await fetch(base + '/api/course', { headers: H })).json()).lessons[0].opened, []);
    const bad = await fetch(base + '/auth/session', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
    assert.equal(bad.status, 200);
  } finally { server.close(); }
});
test('api: gateway mode keeps real portal identities and lets everyone else in as guest', async () => {
  const server = createApp({ AUTH_MODE: 'gateway', ALLOWED_PORTAL_IDS: 'p-1', DATA_DIR: fs.mkdtempSync(path.join(os.tmpdir(), 'afs-')) }).listen(0);
  const url = `http://127.0.0.1:${server.address().port}/auth/session`;
  const post = h => fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...h }, body: '{}' });
  try {
    for (const h of [{}, { 'x-vibe-user-id': 'share:abc', 'x-vibe-portal-id': 'p-1' }, { 'x-vibe-user-id': '42', 'x-vibe-portal-id': 'other' }]) {
      const r = await post(h); assert.equal(r.status, 200);
      const { user } = await r.json(); assert.equal(user.name, 'guest'); assert.equal(user.portal, 'guest'); assert.equal(user.role, 'MEMBER');
    }
    const ok = await post({ 'x-vibe-user-id': '42', 'x-vibe-portal-id': 'P-1', 'x-vibe-user-name-encoded': 'J%C3%BCrgen%20M%C3%BCller' });
    assert.equal(ok.status, 200);
    assert.equal((await ok.json()).user.name, 'Jürgen Müller');
  } finally { server.close(); }
});
