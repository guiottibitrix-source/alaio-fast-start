// Alaio Fast Start client. Vanilla ES module, no build step.
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const XP_LESSON = 100, XP_FINAL = 100;
const S = { lang: 'en', langs: {}, strings: {}, ui: {}, shared: {}, user: null, token: null, course: null, region: 'EN', q: null, finalOk: false, railW: '0%', prevDone: new Set(),
  calc: { market: 'USD', line: 'E', bill: 0, on: new Set([1, 3, 4, 6, 8, 16]), users: 50 } };
const t = (k, v) => { let s = S.strings[k] ?? k; if (v) for (const [a, b] of Object.entries(v)) s = s.replaceAll('{' + a + '}', b); return s; };

/* ---------- theme: auto (browser preference or night time, by the browser's timezone) / light / dark ---------- */
const THEMES = ['auto', 'light', 'dark'];
const themeMode = () => { const m = LS.get('afs-theme'); return THEMES.includes(m) ? m : 'auto'; };
const resolveTheme = m => { if (m !== 'auto') return m; const h = new Date().getHours(); return (matchMedia('(prefers-color-scheme: dark)').matches || h >= 19 || h < 6) ? 'dark' : 'light'; };
function applyTheme() {
  const th = resolveTheme(themeMode()); document.documentElement.dataset.theme = th;
  const logo = $('#logo img'); if (logo) logo.src = th === 'dark' ? '/assets/brand/logo-horizontal-gradient-white.svg' : '/assets/brand/logo-horizontal-gradient-dark.svg';
  const b = $('#themebtn'); if (b) { const lbl = t('theme' + { auto: 'Auto', light: 'Light', dark: 'Dark' }[themeMode()]); b.title = b.ariaLabel = t('themeLabel') + ': ' + lbl; b.innerHTML = themeIcon(themeMode()); }
}
const themeIcon = m => ({
  light: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  dark: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/></svg>',
  auto: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 010 18z" fill="currentColor"/></svg>'
}[m]);
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { if (themeMode() === 'auto') applyTheme(); });
setInterval(() => { if (themeMode() === 'auto') applyTheme(); }, 10 * 60 * 1000);

/* ---------- api ---------- */
async function api(path, { method = 'GET', body } = {}) {
  const r = await fetch(path, { method, headers: { ...(S.token ? { authorization: 'Bearer ' + S.token } : {}), ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(data.error || r.status), { status: r.status, data });
  return data;
}
async function login() {
  const cfg = await (await fetch('/api/config')).json();
  const q = new URLSearchParams(location.search);
  const boot = window.__BOOT?.authId ? window.__BOOT : { domain: q.get('DOMAIN') || '', authId: q.get('AUTH_ID') || '' };
  if (cfg.authMode !== 'dev' && !(boot.domain && boot.authId)) throw Object.assign(new Error('no_portal'), { code: 'no_portal' });
  const r = await fetch('/auth/session', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(cfg.authMode === 'dev' ? {} : boot) });
  if (!r.ok) throw Object.assign(new Error('login_failed'), { code: 'login_failed' });
  const { token, user } = await r.json();
  S.token = token; S.user = user;
}

/* ---------- i18n ---------- */
const FONT_LINKS = { ar: 'Noto+Sans+Arabic:wght@400;500;600', zh: 'Noto+Sans+SC:wght@400;500;600', ja: 'Noto+Sans+JP:wght@400;500;600' };
const REGION_BY_LANG = { 'pt-BR': 'BR', es: 'LATAM' };
async function loadLang(lang) {
  const ui = await api('/api/ui/' + encodeURIComponent(lang));
  S.lang = ui.lang; S.strings = ui.strings; S.shared = ui.shared;
  S.ui = { TEAM: ui.TEAM || [], MENTORS: ui.MENTORS || [], REGIONS: ui.REGIONS || {}, RULES: ui.RULES || [] };
  document.documentElement.lang = S.lang;
  document.documentElement.dir = S.langs[S.lang]?.rtl ? 'rtl' : 'ltr';
  if (FONT_LINKS[S.lang] && !$('#font-' + S.lang)) {
    const l = document.createElement('link'); l.id = 'font-' + S.lang; l.rel = 'stylesheet';
    l.href = `https://fonts.googleapis.com/css2?family=${FONT_LINKS[S.lang]}&display=swap`; document.head.appendChild(l);
  }
  LS.set('afs-lang', S.lang);
  const rg = LS.get('afs-region'); S.region = rg && S.ui.REGIONS[rg] ? rg : (REGION_BY_LANG[S.lang] || 'EN');
  $('#skip').textContent = t('skip'); $('#logo').setAttribute('aria-label', t('brandAria')); $('#logoSub').textContent = t('fastStart');
  $('#track').setAttribute('aria-label', t('navCourse')); document.title = t('appName');
}
const loadCourse = async () => { S.course = await api('/api/course?lang=' + encodeURIComponent(S.lang)); };

/* ---------- icons / helpers ---------- */
const svg = (n, c = 'currentColor', s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${S.shared.ICON[n] || ''}</svg>`;
const lockSvg = (s = 16) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>`;
const img = k => `/assets/${k}.${S.shared.imgExt[k] || 'webp'}`;
const L = (url, text) => `<a class="ext" href="${esc(url)}" target="_blank" rel="noopener">${text}</a>`;
const lessons = () => S.course.lessons;
const lessonById = id => lessons().find(l => l.id === id);
const doneCount = () => lessons().filter(l => l.status === 'done').length;
const allDone = () => doneCount() === lessons().length;
const nextLesson = () => lessons().find(l => l.status !== 'done');
const safePhoto = u => { try { const x = new URL(u); return x.protocol === 'https:' ? x.href : ''; } catch { return ''; } };
const initials = n => String(n || '?').split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase();
const statusPill = st => ({ done: `<span class="stage-pill pill-accent">${t('stDone')}</span>`, in_progress: `<span class="stage-pill pill-info">${t('stProgress')}</span>`, locked: `<span class="stage-pill pill-muted">${t('stLocked')}</span>` }[st] || `<span class="stage-pill pill-muted">${t('stTodo')}</span>`);
const kpi = (icon, color, val, label) => `<div class="kpi-card"><div class="kpi-icon" style="background:color-mix(in srgb,${color} 15%,transparent)">${svg(icon, color)}</div><div><div class="stat-big">${val}</div><div class="stat-label">${label}</div></div></div>`;
let tt; function toast(html) { const el = $('#toast'); el.innerHTML = html; el.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('show'), 2600); }
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div'); box.className = 'confetti'; const cols = ['#7438E3', '#A677FC', '#FF8AF3', '#FFD972'];
  box.style.top = '35vh';
  for (let i = 0; i < 36; i++) {
    const p = document.createElement('i'); const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 260;
    p.style.cssText = `left:${50 + (Math.random() - .5) * 20}%;background:${cols[i % 4]};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d + 160}px;--rot:${Math.random() * 720 - 360}deg;animation-delay:${Math.random() * .15}s`;
    box.appendChild(p);
  }
  document.body.appendChild(box); setTimeout(() => box.remove(), 1800);
}

/* ---------- header ---------- */
function renderHeader(route) {
  const total = lessons().length, N = total + 1;
  const xpNow = doneCount() * XP_LESSON + (S.course.confirmed ? XP_FINAL : 0), xpMax = S.course.xpMax;
  const pct = Math.round(xpNow / xpMax * 100);
  const u = S.user, ph = safePhoto(u.photo);
  const langOpts = Object.entries(S.langs).map(([k, v]) => `<option value="${esc(k)}"${k === S.lang ? ' selected' : ''}>${esc(v.name)}</option>`).join('');
  $('#stats').innerHTML = `<span class="chip pct">${pct}% ${t('complete')}</span><span class="chip">${svg('bolt', 'var(--accent)', 14)}<strong>${xpNow}</strong> / ${xpMax} XP</span>
    <button class="themebtn" id="themebtn" type="button"></button><select class="langsel" id="lang" aria-label="${esc(t('langLabel'))}">${langOpts}</select>
    <div class="userbox">${ph ? `<img class="avatar" src="${esc(ph)}" alt="" referrerpolicy="no-referrer">` : `<div class="avatar" aria-hidden="true">${esc(initials(u.name))}</div>`}
      <div class="ut"><span class="un">${esc(u.name)}</span><span class="uc">${esc(u.company || '')}</span></div>${u.level ? `<span class="chip level" title="${esc(t('partnerLevel'))}">${esc(u.level)}</span>` : ''}</div>`;
  const node = (href, cls, inner, label, aria, locked) => `<a class="node ${cls}${locked ? ' locked' : ''}" ${locked ? 'aria-disabled="true" data-locked="1"' : `href="#${href}"`} aria-label="${esc(aria)}"${cls.includes('current') ? ' aria-current="page"' : ''}><span class="dot">${inner}</span><span class="node-label">${esc(label)}</span></a>`;
  let h = `<div class="rail"><div class="rail-fill" id="fill"></div></div>`;
  h += node('home', 'done' + (route === 'home' ? ' current' : ''), svg('home', 'currentColor', 16), t('navStart'), t('courseHome'));
  lessons().forEach(l => {
    const st = l.status, locked = st === 'locked';
    const cls = (st === 'in_progress' ? 'partial' : st === 'todo' ? '' : st) + (route === 'lesson-' + l.id ? ' current' : '') + (S.prevDone && st === 'done' && !S.prevDone.has(l.id) ? ' pop-in' : '');
    h += node('lesson-' + l.id, cls, st === 'done' ? svg('check', 'currentColor', 16) : locked ? lockSvg(14) : l.id, l.short, t('qLesson', { id: l.id, short: l.short }), locked);
  });
  const rl = !allDone();
  h += node('review', 'trophy' + (S.course.confirmed ? ' won done' : '') + (route === 'review' ? ' current' : ''), rl ? lockSvg(15) : svg('trophy', 'currentColor', 17), S.course.confirmed ? t('navReviewDone') : t('navReview'), t('finalTitle'), rl);
  applyTheme();
  const track = $('#track'); track.style.gridTemplateColumns = `repeat(${N + 1},1fr)`; track.innerHTML = h;
  const rail = $('.rail', track); rail.style.left = `calc(100%/${(N + 1) * 2})`; rail.style.right = rail.style.left;
  const idx = S.course.confirmed ? N : Math.min(N, doneCount() + 1), w = (idx / N * 100) + '%', fill = $('#fill');
  fill.style.width = S.railW; requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = w; })); S.railW = w;
  S.prevDone = new Set(lessons().filter(l => l.status === 'done').map(l => l.id));
}

/* ---------- content sections (ported from the draft) ---------- */
const itemHTML = it => typeof it === 'string' ? `<li>${it}</li>` : `<li class="${it.k ? 'key' : ''}">${it.t}</li>`;
const RICON = { Page: 'globe', PDF: 'file', Helpdesk: 'buoy', FAQ: 'help', Store: 'bag', Tool: 'spark', Portal: 'users', Email: 'mail', Profile: 'user' };
const KIND = { Page: 'pill-info', PDF: 'pill-danger', Helpdesk: 'pill-violet', FAQ: 'pill-accent', Store: 'pill-warn', Tool: 'pill-accent', Portal: 'pill-info', Email: 'pill-muted', Profile: 'pill-info' };
const CONTACT_ICONS = {
  b24: '<svg viewBox="1.5 3 21 17" width="23" height="19" aria-hidden="true"><path fill="#fff" d="M6.5 19h11a4.5 4.5 0 0 0 .9-8.91A6.5 6.5 0 0 0 5.9 9.6 4.75 4.75 0 0 0 6.5 19z"/><text x="12.2" y="17.1" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="800" font-size="7.6" letter-spacing="-0.2" fill="#251E49">24</text></svg>',
  wa: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round" d="M12 3.2a8.8 8.8 0 0 0-7.6 13.2L3.3 20.7l4.4-1.1A8.8 8.8 0 1 0 12 3.2z"/><path fill="#fff" d="M9.2 7.6c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.3.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.9 4.5 4 2.2.9 2.7.7 3.1.6.5 0 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3l-1.7-.8c-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.8 6.8 0 0 1-3.4-3c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.9z"/></svg>',
  li: '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path fill="#fff" d="M4.5 3h15A1.5 1.5 0 0 1 21 4.5v15a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19.5v-15A1.5 1.5 0 0 1 4.5 3zm2.2 6.8V18h2.6V9.8H6.7zM8 5.6a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM10.9 9.8V18h2.6v-4.4c0-1.1.4-2 1.6-2 1.1 0 1.3 1 1.3 2.1V18H19v-4.9c0-2.4-.6-3.5-2.8-3.5-1.3 0-2.1.6-2.6 1.3V9.8h-2.7z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/></svg>'
};
const contactsHTML = m => `<div class="tcontacts">${[['b24', 'cPortal'], ['wa', 'cWa'], ['li', 'cLi'], ['mail', 'cMail']].map(([k, tk]) => `<button type="button" class="tc" title="${esc(t(tk))}" aria-label="${esc(t(tk))}: ${esc(m.n.split(' ')[0])}">${CONTACT_ICONS[k]}</button>`).join('')}</div>`;
const regionSel = () => `<label class="regsel">${t('region')} <select id="region">${Object.entries(S.ui.REGIONS).map(([k, v]) => `<option value="${esc(k)}"${S.region === k ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select></label>`;
const infoBox = (title, text, mt) => `<div class="callout info" style="margin-top:${mt || 0}"><span class="ci">${svg('info', 'var(--info)')}</span><div><b>${title}</b><span>${text}</span></div></div>`;
function mentorsHTML() {
  const list = S.ui.MENTORS.filter(m => m.regions.includes(S.region)), rn = S.ui.REGIONS[S.region];
  if (!list.length) return regionSel() + infoBox(t('mentorsIn', { region: rn }), t('mentorsTbd'));
  return regionSel() + `<div class="mgrid">${list.map(m => `<div class="mcard"><img src="${img(m.img)}" alt=""><span class="stage-pill pill-accent">${t('mentor', { region: rn })}</span><div class="tn">${esc(m.n)}</div><a class="mco" href="${esc(m.u)}" target="_blank" rel="noopener">${esc(m.c)} ${svg('ext', 'currentColor', 12)}</a><p>${m.d}</p></div>`).join('')}</div>`;
}
function teamHTML() {
  const mine = S.ui.TEAM.filter(m => m.regions.includes(S.region)), rest = S.ui.TEAM.filter(m => !m.regions.includes(S.region)), rn = S.ui.REGIONS[S.region];
  const feat = mine.length ? `<div class="tfeat">${mine.map(m => `<div class="tm big"><img src="${img(m.img)}" alt=""><div><span class="stage-pill pill-accent">${t('yourManager')}</span><div class="tn">${esc(m.n)}</div><div class="tr">${esc(m.r)}${m.reg ? ' · ' + esc(m.reg) : ''}</div><p>${m.d}</p>${contactsHTML(m)}</div></div>`).join('')}</div>`
    : infoBox(t('managerTbdT'), t('managerTbd', { region: rn })).replace('margin-top:0', 'margin-top:0;margin-bottom:14px');
  return regionSel() + feat + `<div class="tgrid">${rest.map(m => `<div class="tm"><img src="${img(m.img)}" alt=""><div><div class="tn">${esc(m.n)}</div><div class="tr">${esc(m.r)}${m.reg ? ' · ' + esc(m.reg) : ''}</div><p>${m.d}</p>${contactsHTML(m)}</div></div>`).join('')}</div>`;
}
function sectionHTML(s) {
  let b = ''; const FIG = S.shared.FIG;
  (s.text || []).forEach(x => { b += `<p class="body">${x}</p>`; });
  if (s.gc) b += `<div class="gcm">${s.gc.map(([n, ti, sub, x, r]) => `<div class="gm"><span class="stage-pill pill-violet">${t('module', { n })}</span><div class="gt">${ti}</div><div class="gs">${sub}</div><p>${x}</p><div class="gr">${svg('check', 'var(--accent)', 13)} ${r}</div></div>`).join('')}</div>`;
  if (s.fig) b += `<div class="fig">${FIG[s.fig]}</div>${s.figCap ? `<div class="fig-cap">${s.figCap}</div>` : ''}`;
  if (s.steps) b += `<ol class="steps">${s.steps.map(([ti, x]) => `<li><b>${ti}</b>${x}</li>`).join('')}</ol>`;
  if (s.items) b += `<ul class="points"${s.steps ? ' style="margin-top:14px"' : ''}>${s.items.map(itemHTML).join('')}</ul>`;
  if (s.deal) b += `<div class="deal"><div class="side"><h4>${t('alaioBrings')}</h4><ul class="points">${s.deal.alaio.map(x => `<li>${x}</li>`).join('')}</ul></div><div class="side partner"><h4>${t('youBring')}</h4><ul class="points">${s.deal.partner.map(x => `<li>${x}</li>`).join('')}</ul></div></div><div class="principle">${s.principle}</div>`;
  if (s.plan) b += `<div class="journey">${s.plan.map(p => `<div class="stage"><div class="days">${p.d}</div><div class="t">${p.t}</div><p>${p.p}</p>${p.l ? `<ul>${p.l.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}</div>`).join('')}</div>`;
  if (s.stats) b += `<div class="stats-grid">${s.stats.map(([v, l]) => `<div class="st"><div class="sv">${v}</div><div class="sl">${l}</div></div>`).join('')}</div>${s.cap ? `<div class="fig-cap">${s.cap}</div>` : ''}`;
  if (s.timeline) b += `<ol class="tl">${s.timeline.map(([y, x]) => `<li><span class="ty">${y}</span><span>${x}</span></li>`).join('')}</ol>`;
  if (s.logos) b += `<div class="logos">${s.logos.map(([g, arr]) => `<div class="lg"><div class="lgh">${g}</div><div class="lgc">${arr.map(x => `<span class="lchip">${x}</span>`).join('')}</div></div>`).join('')}</div>`;
  if (s.customers) b += `<div class="cust">${s.customers.map(c => `<a class="cu" href="${esc(c.u)}" target="_blank" rel="noopener"><div class="cm">${c.m}</div><div class="cml">${c.ml}</div><div class="cn">${c.n}</div><div class="cw">${c.w}</div><p>${c.p}</p><span class="cr">${t('readStory')} ${svg('ext', 'currentColor', 13)}</span></a>`).join('')}</div>`;
  if (s.team) b += teamHTML();
  if (s.mentors) b += mentorsHTML();
  if (s.calc) b += calcHTML();
  if (s.plans) b += plansHTML();
  if (s.after) b += s.after;
  if (s.tmpl) b += `<div class="tmpl">${s.tmpl.map(([k, v]) => `<div class="tk">${k}</div><div class="tv">${v}</div>`).join('')}</div>`;
  if (s.stories) b += `<div class="stories">${s.stories.map(x => `<div class="story"><div class="story-head"><img src="${img(x.img)}" alt=""><div><div class="n">${x.n}</div><div class="w">${x.w}</div></div></div><p>${x.p}</p><div class="lesson">${x.l}</div></div>`).join('')}</div>`;
  if (s.regionNote && s.regionNote[S.region]) { const c = s.regionNote[S.region]; b += `<div class="callout info"><span class="ci">${svg('info', 'var(--info)')}</span><div><b>${c.t} <span class="stage-pill pill-muted">${t('regionOnly', { region: S.ui.REGIONS[S.region] })}</span></b><span>${c.x}</span></div></div>`; }
  if (s.callout) { const c = s.callout; const ic = c.k === 'tip' ? svg('bulb', 'var(--accent)') : c.k === 'warn' ? svg('alert', 'var(--danger)') : svg('info', 'var(--info)'); b += `<div class="callout ${c.k}"><span class="ci">${ic}</span><div><b>${c.t}</b><span>${c.x}</span></div></div>`; }
  return `<div class="card${s.w === 'full' ? ' full' : ''}"><h3>${s.h}</h3>${b}</div>`;
}
const resourcesHTML = l => `<div class="card stack"><h3>${t('resources')}</h3><p class="caption">${t('resourcesCap')}</p><div class="resources">${(l.resources || []).map(r => `<a class="res" href="${esc(r.u)}" target="_blank" rel="noopener"><span class="ri">${svg(RICON[r.k] || 'globe', '#fff', 18)}</span><div><div class="rt">${r.t} <span class="stage-pill ${KIND[r.k] || 'pill-muted'}">${esc(r.k)}</span></div><div class="rd">${r.d}</div><div class="ru">${esc(r.u.replace(/^mailto:/, '').replace(/^https?:\/\//, ''))}</div></div></a>`).join('')}</div></div>`;

/* ---------- savings calculator (ported) ---------- */
const CD = () => S.shared.CALC_DATA, PU = () => S.shared.PLAN_USERS;
const posToUsers = p => p < 50 ? Math.round(1 + (p / 50) * 49) : Math.round(50 + ((p - 50) / 50) * 200);
const usersToPos = v => v <= 50 ? Math.round(((v - 1) / 49) * 50) : Math.round(50 + ((v - 50) / 200) * 50);
const planFor = n => n <= 5 ? 'Basic' : n <= 50 ? 'Standard' : n <= 100 ? 'Professional' : 'Enterprise';
const money = (v, m) => { const d = CD()[m]; return d.pat.replace('#', Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, d.th)); };
const seg = (name, opts, cur) => `<div class="range-group" role="group">${opts.map(([k, x]) => `<button class="range-opt${String(cur) === String(k) ? ' active' : ''}" data-${name}="${esc(k)}">${x}</button>`).join('')}</div>`;
const mktSeg = () => seg('mkt', Object.entries(CD()).map(([k, v]) => [k, esc(v.label)]), S.calc.market);
function plansHTML() {
  const d = CD()[S.calc.market], m = S.calc.market;
  const row = p => `<tr><td class="pn">${p}<span class="hint"> · ${t('upTo', { n: PU()[p] })}</span></td><td>${money(d.tariffs[p].E[0], m)}<span class="hint"> / ${money(d.tariffs[p].E[1], m)}</span></td><td class="vp">${money(d.tariffs[p].V[0], m)}<span class="hint"> / ${money(d.tariffs[p].V[1], m)}</span></td></tr>`;
  return `<div id="plans"><div class="calc-top">${mktSeg()}<span class="hint">${t('plansPer')}</span></div><div class="table-wrap"><table class="ptable"><thead><tr><th>${t('plan')}</th><th>Essentials</th><th>Vibe+</th></tr></thead><tbody>${Object.keys(PU()).map(row).join('')}</tbody></table></div><div class="fig-cap">${t('plansFoot', { link: L(d.src, t('pricingPage')) })}</div></div>`;
}
function calcHTML() {
  const d = CD()[S.calc.market], C = S.calc;
  return `<div class="calc" id="calc"><div class="calc-top">${mktSeg()}${seg('line', [['E', 'Essentials'], ['V', 'Vibe+']], C.line)}${seg('bill', [[0, t('monthly')], [1, t('annually')]], C.bill)}</div>
  <div class="calc-grid"><div><div class="calc-label">${t('calcApps')} <span class="hint">${t('calcPerUser')}</span></div>
  <div class="apps">${d.apps.map(([n, p, ic], i) => `<button class="app${C.on.has(i) ? ' on' : ''}" data-app="${i}" aria-pressed="${C.on.has(i)}"><img src="${img('ic_' + ic)}" alt=""><span class="atx"><span class="an">${esc(n)}</span><span class="ap">${money(p, C.market)}</span></span><span class="ack">${svg('check', 'currentColor', 12)}</span></button>`).join('')}</div>
  <div class="calc-label" style="margin-top:20px">${t('calcPeople')} <strong id="cUsers" class="cu-n"></strong></div>
  <input type="range" id="cSlider" min="0" max="100" step="1" value="${usersToPos(C.users)}" aria-label="${esc(t('calcPeople'))}"><div class="ticks"><span>1</span><span>50</span><span>250</span></div></div>
  <div class="calc-out"><div class="co"><div class="col">${t('calcSep')}</div><div class="cov bad" id="cApps"></div><div class="hint" id="cAppsNote"></div></div>
  <div class="co"><div class="col"><span>${t('calcAlaio', { plan: '<span id="cPlan"></span>' })}</span></div><div class="cov" id="cB24"></div><div class="hint" id="cBill"></div></div>
  <div class="co save"><div class="col">${t('calcSave')}</div><div class="cov big" id="cSave"></div></div>
  <div class="co mine"><div class="col">${t('calcMargin')} <span class="stage-pill pill-muted">${t('calcIllus')}</span></div><div class="cov" id="cMargin"></div><div class="hint">${t('calcPlus')}</div></div></div></div>
  <div class="incl">${['CRM', 'Time tracking', 'Tasks & Projects', 'Video calls', 'Payments', 'Website builder', 'E-signature', 'Analytics'].map(x => `<span>${svg('check', 'var(--accent)', 14)} ${x}</span>`).join('')}<span id="cVibe" style="display:none">${svg('check', 'var(--accent)', 14)} ${t('inclVibe')}</span></div>
  <div class="fig-cap">${t('calcFoot', { link: L(d.src, t('pricingPage')) })}</div></div>`;
}
function updateCalc() {
  if (!$('#calc')) return;
  const C = S.calc, d = CD()[C.market], n = C.users, m = C.market;
  const per = [...C.on].reduce((a, i) => a + d.apps[i][1], 0), apps = per * n, p = planFor(n), pp = d.tariffs[p][C.line][C.bill];
  $('#cUsers').textContent = n + ' ' + (n === 1 ? t('person') : t('people'));
  $('#cApps').textContent = money(apps, m); $('#cAppsNote').textContent = t('appsX', { apps: C.on.size, n });
  $('#cPlan').textContent = (C.line === 'V' ? p + ' Vibe+' : p) + ' (' + t('upTo', { n: PU()[p] }) + ')';
  $('#cB24').textContent = money(pp, m); $('#cBill').textContent = C.bill ? t('billedA') : t('billedM');
  $('#cSave').textContent = money(Math.max(0, (apps - pp) * 12), m); $('#cMargin').textContent = money(pp * 12 * 0.2, m);
  $('#cVibe').style.display = C.line === 'V' ? 'inline-flex' : 'none';
  const sl = $('#cSlider'); sl.style.setProperty('--fill', sl.value + '%');
}
const refreshCalc = () => { const c = $('#calc'); if (c) c.outerHTML = calcHTML(); const p = $('#plans'); if (p) p.outerHTML = plansHTML(); updateCalc(); };

/* ---------- views ---------- */
function home() {
  const total = lessons().reduce((a, l) => a + l.min, 0), nx = nextLesson(), done = doneCount();
  const cta = S.course.confirmed ? `<a class="btn primary" href="#review">${svg('trophy', 'currentColor', 16)} ${t('seeReward')}</a>`
    : nx ? `<a class="btn primary" href="#lesson-${nx.id}">${done ? t('continue', { n: nx.id }) : t('start', { n: nx.id })}</a>` : `<a class="btn primary" href="#review">${t('goReview')}</a>`;
  const row = l => {
    const lk = l.status === 'locked';
    return `<div class="lesson-row ${l.status}" ${lk ? 'aria-disabled="true"' : `data-go="lesson-${l.id}" role="link" tabindex="0"`}><span class="dot">${l.status === 'done' ? svg('check', 'currentColor', 16) : lk ? lockSvg(15) : l.id}</span><div><div class="t">${l.title}</div><div class="d">${l.objective.split(/[:.]/)[0]}.${lk ? `<span class="lockhint">${t('lockedHint', { n: l.id - 1 })}</span>` : ''}</div></div><div class="r">${statusPill(l.status)}<span>${l.min} ${t('min')} · +${XP_LESSON} XP</span></div></div>`;
  };
  const fl = !allDone();
  return `<div class="hero-card"><div class="txt"><span class="stage-pill pill-info">${esc(t('welcome', { name: S.user.name.split(' ')[0] }))}</span><h1 class="page-title">${t('appName')}</h1><p class="subtitle">${t('homeSub')}</p><div class="hero-actions">${cta}</div></div><img src="${img('p_home')}" alt=""></div>
  <div class="grid cols-4">${kpi('book', 'var(--accent)', lessons().length, t('kpiLessons'))}${kpi('clock', 'var(--info)', total + ' ' + t('min'), t('kpiTime'))}${kpi('pct', 'var(--secondary-accent)', '20%', t('kpiDiscount'))}${kpi('medal', 'var(--warning)', esc(S.user.level || 'Bronze'), t('kpiStatus'))}</div>
  <h2 class="section-title">${t('outline')}</h2><div class="outline">${lessons().map(row).join('')}
  <div class="lesson-row ${S.course.confirmed ? 'done' : fl ? 'locked' : ''}" ${fl ? 'aria-disabled="true"' : 'data-go="review" role="link" tabindex="0"'}><span class="dot">${fl ? lockSvg(15) : svg('trophy', 'currentColor', 17)}</span><div><div class="t">${t('finalTitle')}</div><div class="d">${t('finalDesc')}</div></div><div class="r">${S.course.confirmed ? `<span class="stage-pill pill-accent">${t('stUnlocked')}</span>` : `<span class="stage-pill pill-muted">${t('stLocked')}</span>`}<span>2 ${t('min')} · +${XP_FINAL} XP</span></div></div></div>
  <h2 class="section-title">${t('journeyTitle')}</h2><div class="journey">
  <div class="stage current"><div class="days">${t('j1d')}</div><div class="t">${t('j1t')}</div><p>${t('j1p')}</p><span class="stage-pill pill-accent">${t('j1s')}</span></div>
  <div class="stage"><div class="days">${t('j2d')}</div><div class="t">${t('j2t')}</div><p>${t('j2p')}</p><span class="stage-pill pill-muted">${t('j2s')}</span></div>
  <div class="stage"><div class="days">${t('j3d')}</div><div class="t">${t('j3t')}</div><p>${t('j3p')}</p><span class="stage-pill pill-muted">${t('j3s')}</span></div></div>`;
}
function lessonView(l) {
  const n = lessons().length, done = l.status === 'done', nChecks = l.checkTexts.length;
  const prev = l.id > 1 ? `<a class="btn ghost" href="#lesson-${l.id - 1}">${t('prevLesson')}</a>` : `<a class="btn ghost" href="#home">${t('courseHome')}</a>`;
  return `<div class="hero-card"><div class="txt"><div class="meta"><span class="stage-pill pill-info">${t('lessonOf', { n: l.id, total: n })}</span><span class="stage-pill pill-muted">${l.min} ${t('min')}</span>${statusPill(l.status)}</div><h1 class="page-title">${l.title}</h1><p class="objective">${l.objective}</p></div><img src="${img(l.img)}" alt=""></div>
  <div class="grid cols-2">${l.sections.map(sectionHTML).join('')}</div>${resourcesHTML(l)}
  <div class="card lesson-end"><div class="le-txt"><h3>${done ? t('lessonDone') : t('readyFinish')}</h3><p class="caption">${done ? t('confirmedCap', { n: nChecks }) : t('confirmCap', { n: nChecks, xp: XP_LESSON })}</p></div>
  <div class="actions" style="margin-top:0">${prev}<span style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">${done ? `<button class="btn ghost" data-quiz="${l.id}" data-summary="1">${t('btnReviewConf')}</button><a class="btn primary" href="${l.id < n ? '#lesson-' + (l.id + 1) : '#review'}">${l.id < n ? t('nextLesson') : t('goReview')}</a>` : `<button class="btn primary" data-quiz="${l.id}">${svg('check', 'currentColor', 16)} ${t('btnComplete')}</button>`}</span></div></div>`;
}
function reviewView() {
  const missing = lessons().filter(l => l.status !== 'done'), n = lessons().length;
  let action;
  if (S.course.confirmed) action = `<div class="card stack unlock pop"><span class="bbadge">${svg('trophy', '#fff', 44)}</span><div class="stat-big">20%</div><h3 style="margin:6px 0 0">${t('unlocked20')}</h3><p>${t('unlockedBody')}</p></div>`;
  else if (missing.length) action = `<div class="card stack"><h3>${t('revFinal')}</h3><p class="caption">${t('revComplete')}</p><ul class="points">${missing.map(l => `<li><a href="#lesson-${l.id}" style="color:var(--text-1)">${t('qLesson', { id: l.id, short: l.short })}</a></li>`).join('')}</ul></div>`;
  else action = `<div class="card stack quest"><div class="quest-head"><h3>${t('revFinal')}</h3><span class="chip">${svg('bolt', 'var(--accent)', 14)}<strong>+${XP_FINAL}</strong> XP</span></div><p class="caption" style="margin-top:0">${t('revDecl')}</p>
    <label class="check${S.finalOk ? ' on' : ''}"><input type="checkbox" id="finalck"${S.finalOk ? ' checked' : ''}><span>${t('revCheck')}</span></label>
    <div class="actions"><a class="btn ghost" href="#lesson-${n}">${t('prevLesson')}</a><button class="btn primary" id="confirm"${S.finalOk ? '' : ' disabled'}>${t('revBtn')}</button></div></div>`;
  return `<div class="hero-card"><div class="txt"><div class="meta"><span class="stage-pill pill-info">${t('finalTitle')}</span><span class="stage-pill pill-muted">2 ${t('min')}</span></div><h1 class="page-title">${t('revTitle')}</h1><p class="objective">${t('revObj')}</p></div><span class="bbadge big">${svg('trophy', '#fff', 72)}</span></div>
  <div class="card stack"><h3>${t('revRules')}</h3><ol class="rules">${S.ui.RULES.map(r => `<li>${r}</li>`).join('')}</ol></div>${action}`;
}

/* ---------- check dialog: confirm each point, or ask for an explanation ---------- */
function openQuiz(id, summary) {
  const l = lessonById(id); const first = l.checkTexts.findIndex((_, i) => l.checks[i] !== 'ok');
  S.q = { id, step: summary || first < 0 ? 'sum' : first, ret: document.activeElement, ex: null };
  renderQuiz();
}
function closeQuiz() { const m = $('#qmodal'); if (m) m.remove(); document.body.style.overflow = ''; const r = S.q?.ret; S.q = null; if (r?.focus) r.focus(); }
function renderQuiz() {
  const q = S.q, l = lessonById(q.id), n = l.checkTexts.length; let m = $('#qmodal');
  if (!m) { m = document.createElement('div'); m.id = 'qmodal'; m.className = 'qback'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'qtitle'); document.body.appendChild(m); document.body.style.overflow = 'hidden'; }
  let body;
  if (q.step === 'sum') {
    const done = l.status === 'done';
    body = `<div class="qhead"><span class="stage-pill pill-accent">${t('qSummary', { id: l.id })}</span><button class="qx" data-qclose aria-label="${esc(t('qClose'))}">×</button></div>
    <h2 id="qtitle" class="qtitle" style="margin-bottom:8px">${t('qSumTitle')}</h2><p class="caption" style="margin:0 0 14px">${t('qSumCap', { short: l.short })}</p>
    <ul class="qsum">${l.checkTexts.map(c => `<li>${svg('check', 'var(--accent-ink)', 14)}<span>${c}</span></li>`).join('')}</ul>
    <div class="qfoot">${done ? `<button class="btn ghost" data-qclose>${t('qSumClose')}</button>` : `<button class="btn primary" data-qfinish>${svg('bolt', 'currentColor', 16)} ${t('qFinish', { xp: XP_LESSON })}</button>`}</div>`;
  } else {
    const i = q.step, ex = q.ex;
    const dots = l.checkTexts.map((_, k) => `<span class="qd${l.checks[k] === 'ok' ? ' on' : ''}${l.checks[k] === 'review' ? ' review' : ''}${q.step === k ? ' cur' : ''}"></span>`).join('');
    body = `<div class="qhead"><span class="stage-pill pill-info">${t('qStep', { i: i + 1, n })}</span><button class="qx" data-qclose aria-label="${esc(t('qClose'))}">×</button></div>
    <div class="qdots" aria-hidden="true">${dots}</div><p class="qlabel">${t('qLesson', { id: l.id, short: l.short })}</p><h2 id="qtitle" class="qtitle qstate">${l.checkTexts[i]}</h2>
    ${ex ? `<div class="explain"><h4>${svg('bulb', 'var(--accent)', 16)} ${t('exTitle')}</h4><p>${ex.loading ? t('exLoading') : esc(ex.text)}</p></div>
      <div class="qactions"><button class="btn primary" data-qok="${i}"${ex.loading ? ' disabled' : ''}>${t('exNow')}</button><button class="btn ghost" data-qclose>${t('exOpen')}</button></div>`
      : `<div class="qactions"><button class="btn primary" data-qok="${i}">${svg('check', 'currentColor', 16)} ${t('qOk')}</button><button class="btn warnish" data-qunclear="${i}">${t('qUnclear')}</button></div>
      <div class="qfoot">${i > 0 ? `<button class="btn ghost" data-qback>${t('qBack')}</button>` : '<span></span>'}</div>`}`;
  }
  m.innerHTML = `<div class="qcard pop">${body}</div>`;
  const f = m.querySelector('[data-qok]:not([disabled]),[data-qfinish],[data-qclose]'); if (f) f.focus();
}
async function setCheck(id, i, status) {
  S.course = await api(`/api/lessons/${id}/checks/${i}?lang=${encodeURIComponent(S.lang)}`, { method: 'PUT', body: { status } });
  renderHeader(currentRoute());
}
async function quizOk(i) {
  const q = S.q, l0 = lessonById(q.id); await setCheck(q.id, i, 'ok'); q.ex = null;
  const l = lessonById(q.id), nx = l.checkTexts.findIndex((_, j) => j > i && l.checks[j] !== 'ok');
  q.step = nx >= 0 ? nx : (l.checkTexts.every((_, j) => l.checks[j] === 'ok') ? 'sum' : l.checkTexts.findIndex((_, j) => l.checks[j] !== 'ok'));
  void l0; renderQuiz();
}
async function quizUnclear(i) {
  const q = S.q, l = lessonById(q.id); await setCheck(q.id, i, 'review');
  q.ex = { loading: true, text: '' }; renderQuiz();
  try {
    const r = await api('/api/assistant', { method: 'POST', body: { mode: 'explain', lang: S.lang, lessonId: l.id, point: l.checkTexts[i].replace(/<[^>]*>/g, '') } });
    q.ex = { loading: false, text: r.answer || t('exFallback') };
  } catch { q.ex = { loading: false, text: t('exFallback') }; }
  if (S.q === q) renderQuiz();
}
async function quizFinish() {
  const id = S.q.id; try { S.course = await api(`/api/lessons/${id}/complete?lang=${encodeURIComponent(S.lang)}`, { method: 'POST' }); } catch (e) { toast(esc(String(e.message))); return; }
  closeQuiz(); confetti(); toast(`${svg('bolt', 'var(--accent)', 16)} ${esc(t('lessonToast', { id, xp: XP_LESSON }))}`);
  location.hash = id < lessons().length ? 'lesson-' + (id + 1) : 'review'; render(true);
}

/* ---------- AI assistant (UI ready; backend answers once configured) ---------- */
function mountAssistant() {
  $('#asst-root').innerHTML = `<button class="fab" id="fab" aria-label="${esc(t('asstOpen'))}">${svg('spark', 'currentColor', 18)}<span>${t('asstTitle')}</span></button>
  <section class="apanel" id="apanel" hidden aria-label="${esc(t('asstTitle'))}"><div class="ahead"><span>${t('asstTitle')}</span><button id="aclose" aria-label="${esc(t('asstClose'))}">×</button></div>
  <div class="amsgs" id="amsgs"><div class="amsg ai">${t('asstHint')}</div></div><form class="aform" id="aform"><input id="ain" autocomplete="off" placeholder="${esc(t('asstPlaceholder'))}" aria-label="${esc(t('asstPlaceholder'))}"><button class="btn primary" type="submit">${t('asstSend')}</button></form></section>`;
}
async function askAssistant(text) {
  const box = $('#amsgs'), add = (c, x) => { const d = document.createElement('div'); d.className = 'amsg ' + c; d.textContent = x; box.appendChild(d); box.scrollTop = box.scrollHeight; return d; };
  add('me', text); const wait = add('ai', t('exLoading')); const r0 = currentRoute(); const lid = r0.startsWith('lesson-') ? +r0.slice(7) : null;
  try { const r = await api('/api/assistant', { method: 'POST', body: { mode: 'ask', message: text, lang: S.lang, lessonId: lid } }); wait.textContent = r.answer || t('asstUnavailable'); }
  catch { wait.textContent = t('asstUnavailable'); }
}

/* ---------- router ---------- */
const currentRoute = () => {
  const h = (location.hash || '').slice(1), valid = ['home', 'review', ...lessons().map(l => 'lesson-' + l.id)];
  return valid.includes(h) ? h : 'home';
};
function render(scroll) {
  let r = currentRoute(); const go = (nr) => { r = nr; history.replaceState(null, '', '#' + nr); };
  if (r.startsWith('lesson-') && lessonById(+r.slice(7)).status === 'locked') { go('home'); toast(esc(t('lockedToast'))); }
  if (r === 'review' && !allDone()) { go('home'); toast(esc(t('lockedToast'))); }
  renderHeader(r);
  $('#view').innerHTML = r === 'home' ? home() : r === 'review' ? reviewView() : lessonView(lessonById(+r.slice(7)));
  updateCalc(); if (scroll) window.scrollTo(0, 0);
}

/* ---------- events ---------- */
window.addEventListener('hashchange', () => render(true));
document.addEventListener('input', e => { if (e.target.id === 'cSlider') { S.calc.users = posToUsers(+e.target.value); updateCalc(); } });
document.addEventListener('click', async e => {
  const el = e.target;
  const ca = el.closest('[data-app],[data-mkt],[data-line],[data-bill]');
  if (ca) { const d = ca.dataset;
    if (d.mkt) { S.calc.market = d.mkt; return refreshCalc(); }
    if (d.line) { S.calc.line = d.line; return refreshCalc(); }
    if (d.bill !== undefined) { S.calc.bill = +d.bill; return refreshCalc(); }
    const i = +d.app; S.calc.on.has(i) ? S.calc.on.delete(i) : S.calc.on.add(i); ca.classList.toggle('on'); ca.setAttribute('aria-pressed', S.calc.on.has(i)); return updateCalc(); }
  if (el.closest('#themebtn')) { const m = THEMES[(THEMES.indexOf(themeMode()) + 1) % 3]; LS.set('afs-theme', m); applyTheme(); const nm = t('theme' + { auto: 'Auto', light: 'Light', dark: 'Dark' }[m]); return toast(esc(t('themeToast', { mode: m === 'auto' ? nm.split(' (')[0] + ' · ' + t('theme' + (resolveTheme('auto') === 'dark' ? 'Dark' : 'Light')) : nm }))); }
  const lk = el.closest('[data-locked]'); if (lk) { e.preventDefault(); return toast(esc(t('lockedToast'))); }
  const q = el.closest('[data-quiz]'); if (q) return openQuiz(+q.dataset.quiz, !!q.dataset.summary);
  if (S.q) {
    try {
      if (el.id === 'qmodal' || el.closest('[data-qclose]')) return closeQuiz();
      if (el.closest('[data-qback]')) { S.q.step = Math.max(0, S.q.step - 1); S.q.ex = null; return renderQuiz(); }
      const ok = el.closest('[data-qok]'); if (ok) return await quizOk(+ok.dataset.qok);
      const un = el.closest('[data-qunclear]'); if (un) return await quizUnclear(+un.dataset.qunclear);
      if (el.closest('[data-qfinish]')) return await quizFinish();
    } catch (err) { toast(esc(t('loadError'))); console.error(err); }
    return;
  }
  const go = el.closest('[data-go]'); if (go) { location.hash = go.dataset.go; return; }
  if (el.closest('#fab')) { const p = $('#apanel'); p.hidden = !p.hidden; if (!p.hidden) $('#ain').focus(); return; }
  if (el.closest('#aclose')) { $('#apanel').hidden = true; return; }
  if (el.id === 'confirm') {
    try { S.course = await api('/api/confirm?lang=' + encodeURIComponent(S.lang), { method: 'POST' }); render(false); confetti(); toast(`${svg('trophy', 'var(--warning)', 16)} ${esc(t('rewardToast', { xp: XP_FINAL }))}`); } catch (err) { toast(esc(t('loadError'))); }
  }
});
document.addEventListener('submit', e => { if (e.target.id === 'aform') { e.preventDefault(); const i = $('#ain'), v = i.value.trim(); if (v) { i.value = ''; askAssistant(v); } } });
document.addEventListener('keydown', e => {
  if (S.q) {
    if (e.key === 'Escape') closeQuiz();
    if (e.key === 'Tab') { const f = [...document.querySelectorAll('#qmodal button:not([disabled]),#qmodal input')]; if (!f.length) return; const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    return;
  }
  const r = e.target.closest?.('.lesson-row[data-go]'); if (r && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); location.hash = r.dataset.go; }
});
document.addEventListener('change', async e => {
  const id = e.target.id;
  if (id === 'region') { S.region = e.target.value; LS.set('afs-region', S.region); const y = scrollY; render(false); scrollTo(0, y); }
  else if (id === 'finalck') { S.finalOk = e.target.checked; const y = scrollY; render(false); scrollTo(0, y); }
  else if (id === 'lang') { try { await loadLang(e.target.value); await loadCourse(); mountAssistant(); render(false); } catch { toast(esc(t('loadError'))); } }
});

/* ---------- start ---------- */
function gate(title, body) { $('#view').innerHTML = `<div class="gate"><div><h1>${esc(title)}</h1><p>${esc(body)}</p></div></div>`; }
async function start() {
  try {
    S.langs = await (await fetch('/api/languages')).json();
    const saved = LS.get('afs-lang'), nav = (navigator.language || 'en');
    await loadLang(saved || nav);
    try { await login(); } catch (e) { $('#top').hidden = true; return gate(t('openFromPortal'), t(e.code === 'no_portal' ? 'openFromPortalBody' : 'sessionExpired')); }
    if (!saved && S.user.lang && S.user.lang !== S.lang) await loadLang(S.user.lang);
    await loadCourse(); $('#top').hidden = false; mountAssistant(); render(false);
  } catch (e) { console.error(e); $('#boot')?.remove(); gate('Alaio Fast Start', t('loadError')); }
}
start();
