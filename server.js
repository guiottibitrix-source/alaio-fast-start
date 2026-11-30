import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import { LANGS, pickLang } from './lib/langs.js';
import { loadLessons, loadUiData, loadShared, loadStrings } from './lib/content.js';
import { createFileStore } from './lib/store.js';
import * as course from './lib/course.js';
import { signToken, verifyToken, verifyPortalUser } from './lib/auth.js';

export function createApp(opts = {}) {
  const env = { ...process.env, ...opts };
  const authMode = env.AUTH_MODE || 'bitrix';
  const secret = env.SESSION_SECRET || (authMode === 'dev' ? 'dev-secret' : crypto.randomBytes(32).toString('hex'));
  if (authMode !== 'dev' && !env.SESSION_SECRET) console.warn('SESSION_SECRET not set: sessions reset on restart');
  const allowedPortals = (env.ALLOWED_PORTALS || 'partnerportal.bitrix24.com').split(',').map(s => s.trim().toLowerCase());
  const store = opts.store || createFileStore(env.DATA_DIR || './data');
  const here = path.dirname(fileURLToPath(import.meta.url));
  const frameAncestors = env.FRAME_ANCESTORS || "'self' https://*.bitrix24.com https://*.bitrix24.com.br https://*.bitrix24.es https://*.bitrix24.eu";

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));
  app.use((req, res, next) => {
    res.set('Content-Security-Policy', `frame-ancestors ${frameAncestors}`);
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Referrer-Policy', 'no-referrer');
    next();
  });
  app.get('/healthz', (_q, r) => r.json({ ok: true }));

  // --- session ---
  app.post('/auth/session', async (req, res) => {
    try {
      let user;
      if (authMode === 'dev') {
        user = { portal: 'dev', id: '1', name: 'Dev Partner', photo: null, company: 'Demo Partner Co', level: 'Bronze', lang: null };
      } else {
        user = await (opts.verifyPortalUser || verifyPortalUser)(
          { domain: req.body?.domain, authId: req.body?.authId }, { allowedPortals });
      }
      res.json({ token: signToken(user, secret), user });
    } catch (e) { res.status(e.status || 401).json({ error: e.message }); }
  });
  const needUser = (req, res, next) => {
    const t = (req.get('authorization') || '').replace(/^Bearer /, '');
    const u = verifyToken(t, secret);
    if (!u) return res.status(401).json({ error: 'unauthorized' });
    req.user = u; req.key = `${u.portal}:${u.id}`; next();
  };

  const view = (state, lang) => {
    const lessons = loadLessons(lang);
    return {
      lessons: lessons.map(l => ({
        id: l.id, short: l.short, title: l.title, min: l.min, img: l.img, objective: l.objective,
        status: course.lessonStatus(state, l.id),
        checks: state.lessons[l.id]?.checks || {},
        // Locked lessons expose only the outline, never the body.
        ...(course.isUnlocked(state, l.id) ? { sections: l.sections, resources: l.resources, checkTexts: l.checks } : {})
      })),
      confirmed: state.confirmed,
      xp: course.xp(state), xpMax: lessons.length * course.XP_LESSON + course.XP_FINAL
    };
  };
  const mutate = (fn) => async (req, res) => {
    const lang = pickLang(req.query.lang);
    const lessons = loadLessons(lang);
    try {
      const next = await store.update(req.key, cur => fn(cur ?? course.emptyState(), lessons, req));
      res.json(view(next, lang));
    } catch (e) {
      if (e instanceof course.RuleError) return res.status(409).json({ error: e.code, message: e.message });
      console.error(e); res.status(500).json({ error: 'server_error' });
    }
  };

  app.get('/api/config', (_q, r) => r.json({ authMode }));
  app.get('/api/languages', (_q, r) => r.json(LANGS));
  app.get('/api/ui/:lang', (req, res) => res.json({ lang: pickLang(req.params.lang), ...loadUiData(pickLang(req.params.lang)), strings: loadStrings(pickLang(req.params.lang)), shared: loadShared() }));
  app.get('/api/me', needUser, (req, res) => res.json(req.user));
  app.get('/api/course', needUser, async (req, res) => {
    const lang = pickLang(req.query.lang);
    res.json(view((await store.get(req.key)) ?? course.emptyState(), lang));
  });
  app.put('/api/lessons/:id/checks/:index', needUser, mutate((s, lessons, req) =>
    course.setCheck(s, lessons, +req.params.id, +req.params.index, req.body?.status)));
  app.post('/api/lessons/:id/complete', needUser, mutate((s, lessons, req) =>
    course.completeLesson(s, lessons, +req.params.id)));
  app.post('/api/confirm', needUser, mutate((s, lessons) => course.confirmFinal(s, lessons)));

  // AI assistant: wired once the Bitrix24 AI / FAQ / Helpdesk credentials are provided.
  app.post('/api/assistant', needUser, (_q, res) => res.status(503).json({ error: 'assistant_not_configured' }));

  app.use(express.static(path.join(here, 'public'), { maxAge: '1h' }));
  // Bitrix24 opens embedded apps with a POST to the handler URL.
  app.post('/', express.urlencoded({ extended: false, limit: '32kb' }), async (req, res) => {
    const boot = { domain: String(req.body?.DOMAIN || req.query.DOMAIN || ''), authId: String(req.body?.AUTH_ID || req.query.AUTH_ID || '') };
    const html = await fs.readFile(path.join(here, 'public', 'index.html'), 'utf8');
    const json = JSON.stringify(boot).replace(/</g, '\\u003c');
    res.type('html').send(html.replace('<!--BOOT-->', `<script>window.__BOOT=${json}</script>`));
  });
  return app;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = process.env.PORT || 3000;
  createApp().listen(port, () => console.log(`Alaio Fast Start on :${port}`));
}
