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
    const r = await fetch(base + '/api/lessons/2/checks/0', { method: 'PUT', headers: H, body: '{"status":"ok"}' });
    assert.equal(r.status, 409);
    const bad = await fetch(base + '/auth/session', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
    assert.equal(bad.status, 200);
  } finally { server.close(); }
});
test('api: bitrix mode rejects unknown portal', async () => {
  const server = createApp({ AUTH_MODE: 'bitrix', DATA_DIR: fs.mkdtempSync(path.join(os.tmpdir(), 'afs-')) }).listen(0);
  try {
    const r = await fetch(`http://127.0.0.1:${server.address().port}/auth/session`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ domain: 'evil.example.com', authId: 'x' }) });
    assert.equal(r.status, 403);
  } finally { server.close(); }
});
