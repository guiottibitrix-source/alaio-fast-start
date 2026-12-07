import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import { readFileSync } from 'node:fs';
import { LANGS, pickLang } from './lib/langs.js';
import { loadLessons, loadPlaybook, loadPartners, loadUiData, loadShared, loadStrings } from './lib/content.js';
import { createFileStore } from './lib/store.js';
import * as course from './lib/course.js';
import { signToken, verifyToken, gatewayUser } from './lib/auth.js';
import { createFaq } from './lib/faq.js';
import { createAi } from './lib/ai.js';
import { createAssistant } from './lib/assistant.js';
import { loadQuiz } from './lib/content.js';
import * as quizLib from './lib/quiz.js';
import { createWebSearch } from './lib/websearch.js';

export function createApp(opts = {}) {
  const env = { ...process.env, ...opts };
  const authMode = env.AUTH_MODE || 'gateway';
  const secret = env.SESSION_SECRET || (authMode === 'dev' ? 'dev-secret' : crypto.randomBytes(32).toString('hex'));
  if (authMode !== 'dev' && !env.SESSION_SECRET) console.warn('SESSION_SECRET not set: sessions reset on restart');
  const allowedPortalIds = (env.ALLOWED_PORTAL_IDS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  const store = opts.store || createFileStore(env.DATA_DIR || './data');
  const here = path.dirname(fileURLToPath(import.meta.url));
  const frameAncestors = env.FRAME_ANCESTORS || "'self' https://*.bitrix24.com https://*.bitrix24.com.br https://*.bitrix24.es https://*.bitrix24.eu";

  // FAQ base + AI assistant (keys come from the environment and never reach the browser)
  const dataDir = env.DATA_DIR || './data';
  const ai = opts.ai || createAi({ key: env.AI_API_KEY, model: env.AI_MODEL || 'bitrix/bitrixgpt-5.5' });
  const faq = opts.faq || createFaq({ dir: path.join(dataDir, 'faq'), key: env.FAQ_SOURCE_KEY, appId: env.FAQ_SOURCE_APP_ID, embed: ai.configured ? t => ai.embed(t) : null });
  const assistant = opts.assistant || createAssistant({ faq, ai, web: createWebSearch({ key: env.WEB_SEARCH_KEY }), getLesson: (id, lang) => loadLessons(pickLang(lang)).find(l => l.id === id) });
  const hits = new Map();   // per-user rate limit for the assistant (it costs AI credits)
  const limited = (key, max = 12) => { const now = Date.now(), a = (hits.get(key) || []).filter(t => now - t < 60000); a.push(now); hits.set(key, a); return a.length > max; };
  if (!opts.faq && faq.configured()) {
    const refresh = async () => { try { if (await faq.hasData() === false || await faq.stale(24)) await faq.sync(); } catch (e) { console.warn('FAQ refresh failed:', e.code || e.message); } };
    setTimeout(refresh, 4000).unref?.(); setInterval(refresh, 6 * 3600e3).unref?.();
  }

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));
  app.use((req, res, next) => {
    res.set('Content-Security-Policy', `frame-ancestors ${frameAncestors}`);
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Referrer-Policy', 'no-referrer');
    next();
  });
  const today = new Date(); let build = { commit: 'dev', version: 'dev', date: `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}/${today.getFullYear()}` }; try { build = { ...build, ...JSON.parse(readFileSync(path.join(here, 'BUILD'), 'utf8')) }; } catch {}
  app.get('/healthz', (_q, r) => r.json({ ok: true }));
  app.get('/api/version', (_q, r) => { r.set('Cache-Control', 'no-store'); r.json(build); });

  // --- session ---
  app.post('/auth/session', async (req, res) => {
    try {
      let user;
      if (authMode === 'dev') {
        user = { portal: 'dev', id: '1', name: 'Dev Partner', role: 'ADMIN', photo: null, company: 'Demo Partner Co', level: 'Bronze', lang: null };
      } else {
        user = gatewayUser(req.headers, { allowedPortalIds, guestId: req.body?.guestId });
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
        opened: course.openedParts(state, l.id),
        read: course.readParts(state, l),
        badge: state.badges?.[l.id] || null,
        links: course.linkStats(state, l),
        // Locked lessons expose only the outline, never the body.
        ...(course.isUnlocked(state, l.id) ? { sections: l.sections, resources: l.resources, checkTexts: l.checks, parts: l.parts || [{ t: l.short, d: '', sec: l.sections.map((_, i) => i), vis: 'motif' }] } : {})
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
  app.get('/api/ui/:lang', (req, res) => res.json({ lang: pickLang(req.params.lang), ...loadUiData(pickLang(req.params.lang)), strings: loadStrings(pickLang(req.params.lang)), shared: loadShared(), playbook: loadPlaybook(pickLang(req.params.lang)), partners: loadPartners(pickLang(req.params.lang)) }));
  app.get('/api/me', needUser, (req, res) => res.json(req.user));
  app.get('/api/course', needUser, async (req, res) => {
    const lang = pickLang(req.query.lang);
    res.json(view((await store.get(req.key)) ?? course.emptyState(), lang));
  });
  app.put('/api/lessons/:id/checks/:index', needUser, mutate((s, lessons, req) =>
    course.setCheck(s, lessons, +req.params.id, +req.params.index, req.body?.status)));
  app.post('/api/lessons/:id/parts/:index/open', needUser, mutate((s, lessons, req) =>
    course.openPart(s, lessons, +req.params.id, +req.params.index)));
  app.post('/api/lessons/:id/parts/:index/read', needUser, mutate((s, lessons, req) =>
    course.readPart(s, lessons, +req.params.id, +req.params.index)));
  // Self-assessment quiz (lesson 2): questions without weights; grading, level and the study list are computed here.
  const quizResult = async (quiz, answers, at) => { const g = quizLib.grade(quiz, answers); return { ...g, at, answers, study: g.pct < 100 ? await quizLib.studyList(quiz, g.review, { helpdesk: opts.helpdesk }) : [] }; };
  app.get('/api/quiz', needUser, async (req, res) => {
    const state = (await store.get(req.key)) ?? course.emptyState(), quiz = loadQuiz();
    if (!course.isUnlocked(state, course.QUIZ_LESSON)) return res.status(409).json({ error: 'lesson_locked' });
    const last = state.quiz; res.json({ ...quizLib.publicQuiz(quiz), result: last ? await quizResult(quiz, last.answers, last.at).catch(() => null) : null });
  });
  app.post('/api/quiz', needUser, async (req, res) => {
    const quiz = loadQuiz();
    try {
      const r = await quizResult(quiz, req.body?.answers, new Date().toISOString());
      await store.update(req.key, cur => course.recordQuiz(cur ?? course.emptyState(), { score: r.score, pct: r.pct, level: r.level.id, at: r.at, answers: r.answers }));
      res.json(r);
    } catch (e) {
      if (e instanceof course.RuleError) return res.status(e.code === 'bad_answers' ? 400 : 409).json({ error: e.code });
      console.error(e); res.status(500).json({ error: 'server_error' });
    }
  });
  app.post('/api/lessons/:id/links', needUser, mutate((s, lessons, req) => course.recordLink(s, lessons, +req.params.id, String(req.body?.url || ''))));
  app.post('/api/reset', needUser, (req, res, next) => {            // test helper: administrators reset only their own progress
    if (req.user.role !== 'ADMIN' && !req.user.guest) return res.status(403).json({ error: 'admin_only' });
    next();
  }, mutate(() => course.emptyState()));
  app.post('/api/lessons/:id/complete', needUser, mutate((s, lessons, req) =>
    course.completeLesson(s, lessons, +req.params.id)));
  app.post('/api/confirm', needUser, mutate((s, lessons) => course.confirmFinal(s, lessons)));

  // AI assistant: FAQ retrieval + AI summary, links to the full articles, Helpdesk suggestions.
  app.post('/api/assistant', needUser, async (req, res) => {
    const b = req.body || {}, mode = b.mode === 'explain' ? 'explain' : 'ask';
    const message = typeof b.message === 'string' ? b.message.trim().slice(0, 500) : '', point = typeof b.point === 'string' ? b.point.trim().slice(0, 500) : '';
    if (mode === 'ask' && !message) return res.status(400).json({ error: 'empty_message' });
    if (mode === 'explain' && !point) return res.status(400).json({ error: 'empty_point' });
    if (!assistant.ready()) return res.status(503).json({ error: 'assistant_not_configured' });
    if (limited(req.key) || (req.user.guest && limited('guests:all', 40))) return res.status(429).json({ error: 'rate_limited' });
    const history = Array.isArray(b.history) ? b.history.slice(-6).filter(h => h && (h.role === 'user' || h.role === 'assistant') && typeof h.content === 'string') : [];
    const lessonId = Number.isInteger(b.lessonId) ? b.lessonId : null;
    try { res.json(await assistant.answer({ lang: pickLang(b.lang), mode, message, point, lessonId, history })); }
    catch (e) { console.warn('assistant failed:', e.code || e.message); res.status(502).json({ error: 'assistant_failed' }); }
  });
  app.get('/api/faq/status', needUser, async (_q, res) => res.json({ ...(await faq.status()), assistant: assistant.ready() }));
  app.post('/api/faq/sync', needUser, async (req, res) => {          // changes data for everyone: portal administrators only
    if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'admin_only' });
    if (!faq.configured()) return res.status(503).json({ error: 'faq_not_configured' });
    const st = await faq.status(); if (st.syncing) return res.status(202).json({ started: false, syncing: true });
    faq.sync({ force: req.body?.force === true }).catch(e => console.warn('FAQ sync failed:', e.code || e.message));
    res.status(202).json({ started: true });
  });

  // Everything except fonts is revalidated (ETag): a new deploy always shows up, and unchanged files cost only a 304.
  app.use(express.static(path.join(here, 'public'), { etag: true, setHeaders: (res, file) => { res.setHeader('Cache-Control', /\.(woff2?)$/.test(file) ? 'public, max-age=604800' : 'no-cache'); } }));
  app.post('/', (_q, r) => r.sendFile(path.join(here, 'public', 'index.html')));
  return app;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = process.env.PORT || 3000;
  createApp().listen(port, () => console.log(`Alaio Fast Start on :${port}`));
}
