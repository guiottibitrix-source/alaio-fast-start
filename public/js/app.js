// Alaio Fast Start client. Vanilla ES module, no build step.
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const XP_LESSON = 100, XP_FINAL = 100;
const S = { partIdx: {}, celebrate: null, lang: 'en', langs: {}, strings: {}, ui: {}, shared: {}, user: null, token: null, course: null, region: 'EN', q: null, finalOk: false, railW: '0%', prevDone: new Set(),
  calc: { market: 'USD', line: 'E', bill: 0, on: new Set([1, 3, 4, 6, 8, 16]), users: 50 } };
const t = (k, v) => { let s = S.strings[k] ?? k; if (v) for (const [a, b] of Object.entries(v)) s = s.replaceAll('{' + a + '}', b); return s; };

/* ---------- theme: auto (browser preference or night time, by the browser's timezone) / light / dark ---------- */
const THEMES = ['auto', 'light', 'dark'];
const themeMode = () => { const m = LS.get('afs-theme'); return THEMES.includes(m) ? m : 'light'; };
const resolveTheme = m => { if (m !== 'auto') return m; const h = new Date().getHours(); return (matchMedia('(prefers-color-scheme: dark)').matches || h >= 19 || h < 6) ? 'dark' : 'light'; };
/* ecosystem map: the map lives in an iframe (always dark); its "What partners deliver" bar is drawn here, below it, and talks to the map by postMessage */
addEventListener('message', e => {
  const m = e.data; if (!m || !m.eco) return;
  const f = [...document.querySelectorAll('iframe.eco')].find(x => x.contentWindow === e.source); if (!f) return;
  const bar = f.closest('.embedbox')?.querySelector('.ecodock'); if (!bar) return;
  if (m.eco === 'glow') return bar.classList.toggle('glow', !!m.on);
  if (m.eco !== 'dock' || !Array.isArray(m.items)) return;
  const say = msg => f.contentWindow.postMessage(msg, '*');
  bar.innerHTML = `<h4>${esc(m.title)}<small>${esc(m.sub)}</small></h4><ul>${m.items.map(it => `<li><button type="button" aria-pressed="false" data-l="${esc(it.l)}"><span class="dt">${/^<svg[^>]*>[\s\S]*<\/svg>$/.test(it.svg) && !/<script|on\w+=/i.test(it.svg) ? it.svg : ''}</span><span>${esc(it.l)}</span></button></li>`).join('')}</ul>`;
  let pinned = null;
  bar.querySelectorAll('button').forEach(b => {
    const l = b.dataset.l, on = () => say({ eco: 'hover', l }), off = () => say({ eco: 'hover', l: null });
    b.addEventListener('pointerenter', on); b.addEventListener('pointerleave', off); b.addEventListener('focus', on); b.addEventListener('blur', off);
    b.addEventListener('click', () => { const was = pinned === l; bar.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', 'false')); pinned = was ? null : l; b.setAttribute('aria-pressed', String(!was)); say({ eco: 'pin', l: pinned }); });
  });
});
function applyTheme() {
  const th = resolveTheme(themeMode()); document.documentElement.dataset.theme = th;
  const logo = $('#logoimg'); if (logo) logo.src = th === 'dark' ? '/assets/brand/fast-start-dark.svg' : '/assets/brand/fast-start-light.svg';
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
const guestId = () => { let g = LS.get('afs-guest'); if (!/^[a-f0-9]{16,32}$/.test(g || '')) { g = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join(''); LS.set('afs-guest', g); } return g; };
async function login() {
  // The platform Gateway identifies the visitor and adds the headers; the server turns them into a session token.
  const r = await fetch('/auth/session', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ guestId: guestId() }) });
  if (!r.ok) throw Object.assign(new Error('login_failed'), { code: r.status === 401 || r.status === 403 ? 'no_portal' : 'login_failed' });
  const { token, user } = await r.json();
  S.token = token; S.user = user;
}

/* ---------- i18n ---------- */
const FONT_LINKS = { ar: 'Noto+Sans+Arabic:wght@400;500;600', zh: 'Noto+Sans+SC:wght@400;500;600', ja: 'Noto+Sans+JP:wght@400;500;600' };
const REGION_BY_LANG = { 'pt-BR': 'BR', es: 'LATAM' };
async function loadLang(lang) {
  const ui = await api('/api/ui/' + encodeURIComponent(lang));
  S.lang = ui.lang; S.strings = ui.strings; S.shared = ui.shared; S.shared.ICON.arrow = '<path d="M5 12h14M13 6l6 6-6 6"/>'; S.shared.ICON.play = '<rect x="3" y="5.5" width="18" height="13" rx="4"/><path d="M10.5 9.5v5l4.5-2.5-4.5-2.5z"/>'; S.shared.ICON.search = '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>';
  S.pb = ui.playbook || null; S.partners = ui.partners || [];
  S.ui = { TEAM: ui.TEAM || [], MENTORS: ui.MENTORS || [], REGIONS: ui.REGIONS || {}, RULES: ui.RULES || [] };
  document.documentElement.lang = S.lang;
  document.documentElement.dir = S.langs[S.lang]?.rtl ? 'rtl' : 'ltr';
  if (FONT_LINKS[S.lang] && !$('#font-' + S.lang)) {
    const l = document.createElement('link'); l.id = 'font-' + S.lang; l.rel = 'stylesheet';
    l.href = `https://fonts.googleapis.com/css2?family=${FONT_LINKS[S.lang]}&display=swap`; document.head.appendChild(l);
  }
  LS.set('afs-lang', S.lang);
  const rg = LS.get('afs-region'); S.region = rg && S.ui.REGIONS[rg] ? rg : (REGION_BY_LANG[S.lang] || 'EN');
  $('#skip').textContent = t('skip'); $('#logo').setAttribute('aria-label', t('brandAria'));
  document.title = t('appName');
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
const LEVEL_KEYS = ['bronze', 'silver', 'gold', 'platinum'];
const levelKey = () => { const l = String(S.user?.level || 'bronze').toLowerCase(); return LEVEL_KEYS.includes(l) ? l : 'bronze'; };
const badgeImg = (kind = 'partner-level') => `/assets/badges/${kind}-${levelKey()}.png`;
function renderHeader(route) {
  const xpNow = doneCount() * XP_LESSON + (S.course.confirmed ? XP_FINAL : 0), xpMax = S.course.xpMax;
  const u = S.user, ph = safePhoto(u.photo);
  const langOpts = Object.entries(S.langs).map(([k, v]) => `<option value="${esc(k)}"${k === S.lang ? ' selected' : ''}>${esc(v.name)}</option>`).join('');
  $('#stats').innerHTML = `<span class="chip">${svg('bolt', 'var(--accent)', 14)}<strong>${xpNow}</strong> / ${xpMax} XP</span>
    <button class="themebtn" id="themebtn" type="button"></button><select class="langsel" id="lang" aria-label="${esc(t('langLabel'))}">${langOpts}</select>
    <div class="userbox">${ph ? `<img class="avatar" src="${esc(ph)}" alt="" referrerpolicy="no-referrer">` : `<div class="avatar" aria-hidden="true">${esc(initials(u.name))}</div>`}
      <div class="ut"><span class="un">${esc(u.name)}</span><span class="uc">${esc(u.company || '')}</span></div>
      ${u.role === 'ADMIN' || u.guest ? `<button class="resetbtn" id="resetbtn" type="button" title="${esc(t('resetBtn'))}" aria-label="${esc(t('resetBtn'))}">${svg('reset', 'currentColor', 15)}</button>` : ''}</div>`;
  const mi = (k, label, on, locked, href) => `<a class="mi${on ? ' on' : ''}${locked ? ' locked' : ''}" data-nav="${k}" ${locked ? 'data-locked="1" aria-disabled="true"' : `href="${href}"`}${on ? ' aria-current="page"' : ''}>${esc(label)}</a>`;
  $('#menu').innerHTML = mi('home', t('navHome'), route === 'home', false, '#home') + mi('lessons', t('navLessons'), route.startsWith('lesson-'), false, '#home') + mi('final', t('navFinal'), route === 'review', !allDone(), '#review');
  applyTheme();
}

/* ---------- content sections (ported from the draft) ---------- */
const CK_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const TITLE_RE = /^([^:<]{2,48}):\s+([\s\S]+)$/;
function itemsHTML(items, tight) {
  const o = items.map(it => (typeof it === 'string' ? { t: it } : it)).map(it => { const m = TITLE_RE.exec(String(it.t)); return { k: !!it.k, title: m ? m[1] : '', body: m ? m[2] : it.t }; });
  const titled = o.filter(x => x.title).length;
  if (o.length >= 2 && titled >= 2 && titled * 2 >= o.length) return `<div class="tiles2${tight ? ' tight' : ''}">${o.map(x => `<div class="tl2${x.k ? ' k' : ''}"><span class="ck">${CK_SVG}</span>${x.title ? `<b>${x.title}</b>` : ''}<p>${x.body}</p></div>`).join('')}</div>`;
  return `<ul class="chk${tight ? ' tight' : ''}">${o.map(x => `<li class="${x.k ? 'k' : ''}"><span class="ck">${CK_SVG}</span><div>${x.title ? `<b>${x.title}</b> ` : ''}${x.body}</div></li>`).join('')}</ul>`;
}
const RICON = { Page: 'globe', PDF: 'file', Helpdesk: 'buoy', FAQ: 'help', Store: 'bag', Tool: 'spark', Portal: 'users', Email: 'mail', Profile: 'user' };
const KIND = { Page: 'pill-info', PDF: 'pill-danger', Helpdesk: 'pill-violet', FAQ: 'pill-accent', Store: 'pill-warn', Tool: 'pill-accent', Portal: 'pill-info', Email: 'pill-muted', Profile: 'pill-info' };
const CONTACT_ICONS = {
  b24: '<svg viewBox="22 22 91 91" width="22" height="22" aria-hidden="true"><defs><linearGradient id="cg" x1="40.9" y1="38.8" x2="97.9" y2="99.2" gradientUnits="userSpaceOnUse"><stop stop-color="#FFD971"/><stop offset=".3" stop-color="#FF8AF3"/><stop offset=".7" stop-color="#B175FF"/><stop offset="1" stop-color="#7C32DC"/></linearGradient></defs><path fill="url(#cg)" d="M109.9 97.18a12.64 12.72 0 1 0-25.27 0 12.64 12.72 0 0 0 25.27 0z"/><path fill="url(#cg)" fill-rule="evenodd" d="M105.19 62.49c0 1.6-.64 3.15-1.76 4.29L66.49 103.96a8.4 8.4 0 0 1-6.26 1.78H31.02A6.04 6.04 0 0 1 25 99.68V52.11a6.04 6.04 0 0 1 6.02-6.06h11.28a3.6 3.6 0 0 0 3.61-3.63V31.06A6.04 6.04 0 0 1 51.93 25h47.24a6.04 6.04 0 0 1 6.02 6.06zM45.91 78.62a6.04 6.04 0 0 0 6.02 6.06h26.33a6.04 6.04 0 0 0 6.02-6.06V52.11a6.04 6.04 0 0 0-6.02-6.06H51.93a6.04 6.04 0 0 0-6.02 6.06z"/></svg>',
  wa: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M12 3.2a8.8 8.8 0 0 0-7.6 13.2L3.3 20.7l4.4-1.1A8.8 8.8 0 1 0 12 3.2z"/><path fill="currentColor" d="M9.2 7.6c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.3.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.9 4.5 4 2.2.9 2.7.7 3.1.6.5 0 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3l-1.7-.8c-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.8 6.8 0 0 1-3.4-3c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.9z"/></svg>',
  li: '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path fill="currentColor" d="M4.5 3h15A1.5 1.5 0 0 1 21 4.5v15a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19.5v-15A1.5 1.5 0 0 1 4.5 3zm2.2 6.8V18h2.6V9.8H6.7zM8 5.6a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM10.9 9.8V18h2.6v-4.4c0-1.1.4-2 1.6-2 1.1 0 1.3 1 1.3 2.1V18H19v-4.9c0-2.4-.6-3.5-2.8-3.5-1.3 0-2.1.6-2.6 1.3V9.8h-2.7z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/></svg>'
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

/* ---------- playbook summary (lesson 1, part 4) ---------- */
const PBC = ['#5869EE', '#A677FC', '#EE5EA0', '#FF7073', '#FF9900', '#FFC800'];
const PBMC = ['#5869EE', '#5869EE', '#EE5EA0', '#EE5EA0', '#EE5EA0', '#EE5EA0', '#FFC800', '#FFC800', '#FF9900', '#FF9900'];
const pbList = a => `<ul class="pbl">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
const pbPairs = a => `<ul class="pbl">${a.map(([x, y]) => `<li><b>${esc(x)}</b> ${esc(y)}</li>`).join('')}</ul>`;
function pbVal(v, loc) {
  if (!v || v === '—' || /^(n\/a|n\/d|k\. A\.|b\/d)$/.test(v)) return `<div class="pbv na">—</div>`;
  const parts = v.split(' · '), m = parts[0].match(/^(.*?)\s*\((.+)\)$/), dag = v.includes('†');
  const main = (m ? m[1] : parts[0]).replace(' †', ''), subs = [m ? m[2] : '', ...parts.slice(1)].filter(Boolean);
  return `<div class="pbv${loc ? ' loc' : ''}">${esc(main)}${dag ? '<i class="dag"> †</i>' : ''}${subs.map(x => `<small>${esc(x)}</small>`).join('')}</div>`;
}
function playbookHTML() {
  const P = S.pb; if (!P) return '';
  const u = P.ui, tabs = u.tabs, href = `/downloads/${encodeURIComponent(P.file)}?v=${esc(S.ver || '0')}`;
  const svcs = `<div class="pbgrid">${P.svc.map((x, i) => `<div class="pbc" style="--c:${PBC[i]}"><div class="pbh"><span class="pbbadge">${i + 1}</span><b>${esc(x.t)}</b></div><p>${esc(x.d)}</p>${x.deliver ? pbList(x.deliver.slice(0, 3)) : ''}<div class="pbm">${x.sold ? `<span class="pbpill sold">${esc(x.sold)}</span><span class="pbpill">${esc(x.effort)}</span>` : (x.tags || []).map(g => `<span class="pbpill">${esc(g)}</span>`).join('')}</div></div>`).join('')}</div>`;
  const A = P.ai, ai = `<div class="pbvb"><div class="pbvbh"><span>alaio</span><b>Vibecode</b></div><h4>${esc(A.title.join ? A.title.join(' ') : A.title)}</h4><p class="pbvbp">${esc(A.intro)}</p>
    <div class="pbgrid"><div class="pbvc"><b>${esc(A.unlock[0])}</b>${pbPairs(A.unlock[1])}</div><div class="pbvc"><b>${esc(A.grows[0])}</b>${pbPairs(A.grows[1])}<small>${esc(A.prices)}</small></div></div>
    <div class="pbgrid three">${A.pay[1].map(([a, b]) => `<div class="pbvc"><span class="pbvl">${esc(a)}</span><p>${esc(b)}</p></div>`).join('')}</div>
    <div class="pbgrid">${A.offers.map(([a, b, c], i) => `<div class="pbvc"><b><i>${String(i + 1).padStart(2, '0')}</i> ${esc(a)}</b><p>${esc(b)}</p><small class="cy">${esc(c)}</small></div>`).join('')}</div>
    <div class="pbbh"><span>${esc(A.bench.head.head)}</span><span>${esc(A.bench.head.us)}</span><span>${esc(A.bench.head.eu)}</span></div>${A.bench.rows.map(r => `<div class="pbbr"><span>${esc(r[0])}</span>${pbVal(r[1].replace(/\s*\(([^)]*)\)$/, ' ($1)'))}${pbVal(r[2])}</div>`).join('')}
    <p class="pbvbn">${esc(A.warn[0])} ${esc(A.warn[1])}</p></div>`;
  const R = P.pricing, pr = `<p class="body">${esc(R.intro)}</p><div class="pbgrid">${R.models.map(([a, b, c, d], i) => `<div class="pbc" style="--c:${PBC[i]}"><div class="pbh"><span class="pbbadge">${i + 1}</span><b>${esc(a)}</b></div><p>${esc(b)}</p><div class="pbr"><span class="pbl1">${esc(R.labels.best.replace(':', ''))}</span><b>${esc(c)}</b></div><div class="pbr"><span class="pbl2">${esc(R.labels.tip.replace(':', ''))}</span><span>${esc(d)}</span></div></div>`).join('')}</div>${infoBox(esc(R.pay[0]), esc(R.pay[1]), '12px')}`;
  const m = P.market, cols = m.local ? 4 : 3;
  const mk = `<p class="body">${esc(u.marketIntro)}</p><div class="pbmh c${cols}"><span>${esc(m.cols.service)}</span><span>${esc(m.cols.us)}</span><span>${esc(m.cols.eu)}</span>${m.local ? `<span>${esc(m.local)}</span>` : ''}</div>${m.rows.map((r, i) => `<div class="pbmr c${cols}" style="--c:${PBMC[i]}"><div><b>${esc(r.s)}</b><small>${esc(r.src)}</small></div>${pbVal(r.us)}${pbVal(r.eu)}${m.local ? pbVal(r.loc, true) : ''}</div>`).join('')}${m.local ? `<p class="pbnote">${esc(m.note)} · † = ${esc(m.dag)}</p>` : ''}${infoBox(esc(m.warn[0]), esc(m.warn[1]), '10px')}`;
  const K = P.pack, pk = `<p class="body">${esc(K.intro)}</p><div class="pbgrid three">${K.tiers.map(([a, b, c, items], i) => `<div class="pbc" style="--c:${PBC[i]}"><span class="pbpill sold" style="background:${PBC[i]}">${esc(a)}</span><b class="pbbig">${esc(b)}</b><p>${esc(c)}</p>${pbList(items)}</div>`).join('')}</div><div class="pbc wide" style="--c:var(--accent);margin-top:10px"><b>${esc(K.addons[0])}</b>${pbPairs(K.addons[1])}</div>${infoBox(esc(K.set[0]), esc(K.set[1]), '12px')}`;
  const T = P.tips, tp = `<div class="pbgrid"><div class="pbc" style="--c:#FF9900"><div class="pbh"><b>${esc(T.grow[1])}</b></div>${pbList(T.grow[2])}</div><div class="pbstats">${T.stats.map(([a, b]) => `<div class="pbs"><strong>${esc(a)}</strong><span>${esc(b)}</span></div>`).join('')}</div></div>`;
  const panels = [svcs, ai, pr, mk, pk, tp];
  return `<div class="pbk" id="pbk"><div class="pbdl"><div><p>${esc(u.sub)}</p></div><a class="btn primary pbbtn" href="${href}" download>${svg('arrow', '#fff', 16)} ${esc(u.download)}</a></div>
    <div class="pbtabs" role="tablist">${tabs.map((x, i) => `<button class="pbtab${i === 0 ? ' on' : ''}" data-pbt="${i}" role="tab"><i>${i + 1}</i>${esc(x)}</button>`).join('')}</div>
    ${panels.map((h, i) => `<div class="pbp" data-pbp="${i}"${i ? ' hidden' : ''}>${h}</div>`).join('')}</div>`;
}
function sectionHTML(s, pos = 0, flip = false, partNo = 1) {
  let b = ''; const FIG = S.shared.FIG;
  (s.text || []).forEach((x, i) => { b += `<p class="body${i === 0 ? ' lead' : ''}">${x}</p>`; });
  if (s.gc) b += `<div class="gcm">${s.gc.map(([n, ti, sub, x, r]) => `<div class="gm"><span class="stage-pill pill-violet">${t('module', { n })}</span><div class="gt">${ti}</div><div class="gs">${sub}</div><p>${x}</p><div class="gr">${svg('check', 'var(--accent)', 13)} ${r}</div></div>`).join('')}</div>`;
  if (s.fig) b += `<div class="fig">${FIG[s.fig]}</div>${s.figCap ? `<div class="fig-cap">${s.figCap}</div>` : ''}`;
  if (s.steps) b += `<ol class="steps">${s.steps.map(([ti, x]) => `<li><b>${ti}</b>${x}</li>`).join('')}</ol>`;
  if (s.items) b += itemsHTML(s.items, !!s.steps);
  if (s.embed) b += `<div class="embedbox"><iframe class="eco" src="${esc(s.embed.src)}" title="${esc(s.embed.title || '')}" loading="lazy"></iframe><div class="ecodock" aria-label="What partners deliver"></div></div>`;
  if (s.playbook) b += playbookHTML();
  if (s.deal) b += `<div class="deal"><i class="dd d1"></i><i class="dd d2"></i><i class="dd d3"></i><i class="dd d4"></i><div class="side"><h4>${t('alaioBrings')}</h4><ul class="points">${s.deal.alaio.map(x => `<li>${x}</li>`).join('')}</ul></div><div class="side partner"><h4>${t('youBring')}</h4><ul class="points">${s.deal.partner.map(x => `<li>${x}</li>`).join('')}</ul></div></div><div class="principle">${s.principle}</div>`;
  if (s.plan) b += `<div class="journey">${s.plan.map(p => `<div class="stage"><div class="days">${p.d}</div><div class="t">${p.t}</div><p>${p.p}</p>${p.l ? `<ul>${p.l.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}</div>`).join('')}</div>`;
  if (s.stats) b += `<div class="stats-grid">${s.stats.map(([v, l]) => `<div class="st"><div class="sv">${v}</div><div class="sl">${l}</div></div>`).join('')}</div>${s.cap ? `<div class="fig-cap">${s.cap}</div>` : ''}`;
  if (s.timeline) b += `<ol class="tl">${s.timeline.map(([y, x]) => `<li><span class="ty">${y}</span><span>${x}</span></li>`).join('')}</ol>`;
  if (s.logos) b += `<div class="logos">${s.logos.map(([g, arr]) => `<div class="lg"><div class="lgh">${g}</div><div class="lgc">${arr.map(x => `<span class="lchip">${x}</span>`).join('')}</div></div>`).join('')}</div>`;
  if (s.wall) b += `<div class="wallh"><h4>${t('trustWallT')}</h4><p>${t('trustWallD')}</p></div><div class="logowall">${s.wall.map(w => `<a class="lw" href="${esc(w.u)}" target="_blank" rel="noopener"><span class="lwi"><img src="${trustImg(w.img)}" alt="" loading="lazy"></span><b>${esc(w.n)}</b><small>${esc(w.tag)}</small></a>`).join('')}</div>`;
  if (s.awards) b += `<div class="awards"><div class="awrow">${s.awards.map(a => `<span class="awb"><img src="${trustImg(a.img)}" alt="${esc(a.alt)}" title="${esc(a.alt)}" loading="lazy"></span>`).join('')}</div></div>`;
  if (s.customers) b += `<div class="sayw">${s.customers.map((c, i) => `<div class="say${i % 2 ? ' r' : ''}">${c.photo ? `<span class="cav ph"><img src="${trustImg(c.photo)}" alt="${esc(c.person || '')}" loading="lazy"></span>` : `<span class="cav ini" aria-hidden="true">${esc(initials(String(c.n).replace(/<[^>]+>/g, '')))}</span>`}<div class="bub"><div class="bhd"><b>${c.person || c.n}</b><span>${c.role ? c.role + ', ' : ''}${c.person ? c.n + ' · ' : ''}${c.w}</span></div><div class="met"><strong>${c.m}</strong><em>${c.ml}</em></div><p>${c.p}</p><a class="ext" href="${esc(c.u)}" target="_blank" rel="noopener">${t('readStory')} ${svg('ext', 'currentColor', 13)}</a></div></div>`).join('')}</div>`;
  if (s.partnerList) b += `<div class="sayw plist">${(s.partnerList === 'auto' ? S.partners : s.partnerList).map((c, i) => `<div class="say${i % 2 ? ' r' : ''}">${c.logo ? `<span class="cav"><img src="${trustImg(c.logo)}" alt="${esc(c.n)}" loading="lazy"></span>` : `<span class="cav ini" aria-hidden="true">${esc(c.ini || initials(c.n))}</span>`}<div class="bub"><div class="bhd"><b>${esc(c.n)}</b><span>${esc(c.w)}</span></div><p>${esc(c.p)}</p>${c.tags?.length ? `<div class="ptags">${c.tags.slice(0, 6).map(x => `<span>${esc(x)}</span>`).join('')}${c.tags.length > 6 ? `<span class="more">+${c.tags.length - 6}</span>` : ''}</div>` : ''}<a class="ext" href="https://${esc(c.site)}" target="_blank" rel="noopener">${esc(c.site.replace(/\/.*$/, ''))} ${svg('ext', 'currentColor', 13)}</a></div></div>`).join('')}</div>`;
  if (s.team) b += teamHTML();
  if (s.mentors) b += mentorsHTML();
  if (s.quiz) b += quizHTML();
  if (s.calc) b += calcHTML();
  if (s.plans) b += plansHTML();
  if (s.after) b += s.after;
  if (s.tmpl) b += `<div class="tmpl">${s.tmpl.map(([k, v]) => `<div class="tk">${k}</div><div class="tv">${v}</div>`).join('')}</div>`;
  if (s.stories) b += `<div class="stories">${s.stories.map(x => `<div class="story"><div class="story-head"><img src="/assets/ph/${esc(x.ph)}.webp?v=${S.ver || 0}" alt=""><div><div class="n">${x.n}</div><div class="w">${x.w}</div></div></div><p>${x.p}</p><div class="lesson">${x.l}</div></div>`).join('')}</div>`;
  if (s.regionNote && s.regionNote[S.region]) { const c = s.regionNote[S.region]; b += `<div class="callout info"><span class="ci">${svg('info', 'var(--info)')}</span><div><b>${c.t} <span class="stage-pill pill-muted">${t('regionOnly', { region: S.ui.REGIONS[S.region] })}</span></b><span>${c.x}</span></div></div>`; }
  if (s.callout) { const c = s.callout; const ic = c.k === 'tip' ? svg('bulb', 'var(--accent)') : c.k === 'warn' ? svg('alert', 'var(--danger)') : svg('info', 'var(--info)'); b += `<div class="callout ${c.k}"><span class="ci">${ic}</span><div><b>${c.t}</b><span>${c.x}</span></div></div>`; }
  const vis = s.aside === 'allinone' ? allInOneHTML() : s.img ? `<img class="trans" src="${partImg(s.img)}" alt="${esc(String(s.h).replace(/<[^>]+>/g, ''))}" loading="lazy">` : '';
  return `<div class="card blk${s.w === 'full' ? ' full' : ''}${vis ? ' has-panel' : ''}${flip ? ' flip' : ''}"><div class="txt"><span class="bnum">${partNo}.${pos + 1}</span><h2 class="bh">${s.h}<i class="pdot"></i></h2>${b}</div>${vis ? `<div class="bpanel">${vis}</div>` : ''}</div>`;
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

/* ---------- self-assessment quiz (lesson 2, last part) ---------- */
S.quiz = { data: null, answers: [], idx: -1, result: null, busy: false, error: false };
const lvlName = l => esc(l.name);
async function quizLoad() {
  const Q = S.quiz; if (Q.data || Q.busy) return; Q.busy = true; Q.error = false;
  try { const d = await api('/api/quiz'); Q.data = d; Q.result = d.result; Q.idx = -1; Q.answers = d.questions.map(() => null); }
  catch { Q.error = true; } finally { Q.busy = false; refreshQuiz(); }
}
function refreshQuiz() { const el = $('#quiz'); if (el) el.outerHTML = quizHTML(); }
const quizTool = q => tcStyle([q.tool?.color || '#7438E3', q.tool?.ink || '#FFFFFF']);
function quizRows(g) {   // three short rows per topic: course, one article, videos + web
  const row = (ic, kind, cap, url, internal) => `<a class="qlr" href="${esc(internal ? url : safeUrl(url))}"${internal ? '' : ' target="_blank" rel="noopener"'}><i>${svg(ic, 'currentColor', 15)}</i><b>${t(kind)}</b><span>${esc(cap)}</span></a>`;
  const art = g.helpdesk[0] ? [g.helpdesk[0], 'buoy', 'quizKHelpdesk'] : g.links.find(x => x.kind === 'Helpdesk') ? [g.links.find(x => x.kind === 'Helpdesk'), 'buoy', 'quizKHelpdesk'] : g.links[0] ? [g.links[0], 'globe', 'quizKSite'] : null;
  return (g.lesson ? row('book', 'quizKCourse', g.lesson.label, '#lesson-' + g.lesson.id, true) : '')
    + (art ? row(art[1], art[2], art[0].title, art[0].url) : '')
    + `<div class="qlr two"><a href="${esc(safeUrl(g.youtube))}" target="_blank" rel="noopener"><i>${svg('play', 'currentColor', 15)}</i><b>${t('quizKVideos')}</b><span>${esc(t('quizYouTube'))}</span></a><a href="${esc(safeUrl(g.web))}" target="_blank" rel="noopener"><i>${svg('search', 'currentColor', 15)}</i><b>${t('quizKWeb')}</b><span>${esc(t('quizWeb'))}</span></a></div>`;
}
function quizResultHTML(r) {
  const Q = S.quiz.data, L = Q.levels, wt = w => (w === 1 ? ['quizCorrect', 'full'] : w === 0.5 ? ['quizPartial', 'half'] : ['quizWrong', 'zero']);
  const rev = r.review.map((x, i) => { const q = Q.questions[i], [lab, cls] = wt(x.weight);
    return `<li class="qr ${cls}"><div class="qrh"><span class="qrn">${i + 1}</span><span class="qrq">${esc(q.q)}</span><em>${t(lab)}</em></div>
      <div class="qra"><span class="qrk">${esc(t('quizYou'))}</span> ${esc(q.o[x.chosen])}</div>${x.weight < 1 ? `<div class="qra best"><span class="qrk">${esc(t('quizBest'))}</span> ${esc(q.o[x.best])}</div>` : ''}</li>`; }).join('');
  const study = (r.study || []).map(g => `<div class="qs" style="${tcStyle([g.color || '#7438E3', g.ink || '#FFFFFF'])}"><div class="qsh"><i>${svg(g.icon || 'book', 'currentColor', 18)}</i><b>${esc(g.title)}</b></div>${quizRows(g)}</div>`).join('');
  return `<div class="quiz" id="quiz"><div class="qscale"><div class="qtrack"><i style="left:${(r.level.id - 1) * 25}%"></i></div><div class="qlv">${L.map(l => `<span class="${l.id === r.level.id ? 'on' : ''}">${lvlName(l)}</span>`).join('')}</div></div>
    <h3 class="qlevel">${lvlName(r.level)} <small>${r.score} / ${r.max}</small></h3><p class="qdesc">${t('quizL' + r.level.id)}</p>
    ${study ? `<div class="qlist">${study}</div>` : `<p class="qdesc">${t('quizPerfect')}</p>`}
    <div class="qfoot"><button class="btn ghost" type="button" data-qretake>${svg('reset', 'currentColor', 15)} ${t('quizRetake')}</button></div>
    <details class="qrev"><summary>${t('quizReview')}</summary><ol class="qrl">${rev}</ol></details></div>`;
}
function quizHTML() {
  const Q = S.quiz;
  if (!Q.data) { setTimeout(quizLoad, 0); return `<div class="quiz" id="quiz">${Q.error ? `<p class="qdesc">${t('quizError')}</p><button class="btn ghost" type="button" data-qreload>${t('quizReload')}</button>` : `<p class="qdesc">${t('quizLoading')}</p>`}</div>`; }
  if (Q.result && Q.idx < 0) return quizResultHTML(Q.result);
  const n = Q.data.questions.length;
  if (Q.idx < 0) return `<div class="quiz" id="quiz"><p class="qdesc">${t('quizIntro', { n })}</p><button class="btn primary" type="button" data-qstart>${t('quizStart')}</button></div>`;
  const q = Q.data.questions[Q.idx], cur = Q.answers[Q.idx];
  return `<div class="quiz qq" id="quiz" style="${quizTool(q)}"><div class="qtag"><i>${svg(q.tool?.icon || 'book', 'currentColor', 16)}</i>${esc(q.tool?.title || '')}<span>${Q.idx + 1} / ${n}</span></div>
    <h3 class="qtitle">${esc(q.q)}</h3><div class="qopts" role="radiogroup" aria-label="${esc(q.q)}">${q.o.map((o, i) => `<button type="button" class="qo${cur === i ? ' on' : ''}" role="radio" aria-checked="${cur === i}" data-qopt="${i}"><i>${'ABCD'[i]}</i><span>${esc(o)}</span></button>`).join('')}</div>
    ${Q.idx && !Q.busy ? `<button class="qback" type="button" data-qprev>${svg('arrow', 'currentColor', 14)} ${t('quizPrev')}</button>` : ''}</div>`;
}
async function quizAct(el) {
  const Q = S.quiz; if (!Q.data) { if (el.closest('[data-qreload]')) { Q.busy = false; quizLoad(); return true; } return false; }
  if (el.closest('[data-qreload]')) { Q.busy = false; Q.data = null; quizLoad(); return true; }
  if (el.closest('[data-qstart]') || el.closest('[data-qretake]')) { Q.idx = 0; Q.result = null; Q.answers = Q.data.questions.map(() => null); refreshQuiz(); $('#quiz')?.scrollIntoView({ block: 'nearest' }); return true; }
  const o = el.closest('[data-qopt]');
  if (o) {   // choosing an option moves straight on to the next question (the last one sends the answers)
    if (Q.busy) return true;
    Q.answers[Q.idx] = +o.dataset.qopt; Q.busy = true; refreshQuiz();
    await new Promise(r => setTimeout(r, 220));
    if (Q.idx < Q.data.questions.length - 1) { Q.idx++; Q.busy = false; refreshQuiz(); return true; }
    try { Q.result = await api('/api/quiz', { method: 'POST', body: { answers: Q.answers } }); Q.idx = -1; confetti(); }
    catch { toast(esc(t('quizError'))); } finally { Q.busy = false; refreshQuiz(); $('#quiz')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    return true;
  }
  if (el.closest('[data-qprev]')) { Q.idx = Math.max(0, Q.idx - 1); refreshQuiz(); return true; }
  return false;
}
const refreshCalc = () => { const c = $('#calc'); if (c) c.outerHTML = calcHTML(); const p = $('#plans'); if (p) p.outerHTML = plansHTML(); updateCalc(); };

/* ---------- views ---------- */
// One brand tool color per lesson: CRM, AI, Tasks, Collaboration, E-commerce. The final review is bronze (derived from the Bronze badge).
const TOOLS = [['#5869EE', '#FFFFFF'], ['#A677FC', '#251E49'], ['#EE5EA0', '#251E49'], ['#FF7073', '#251E49'], ['#FFC800', '#251E49']];
const FINAL_TOOL = ['#E39A62', '#251E49'];
const toolOf = id => TOOLS[(id - 1) % TOOLS.length];
const pad2 = n => String(n).padStart(2, '0');
const tcStyle = ([c, f]) => `--tc:${c};--tcf:${f}`;
const CURSOR = '<svg class="cursor" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 7-8 3-3 8z" fill="currentColor"/></svg>';
function segHTML() {
  const nx = nextLesson();
  return `<div class="seg" role="img" aria-label="${esc(t('leftOf', { done: doneCount(), total: lessons().length }))}">${lessons().map(l => {
    const cls = l.status === 'done' ? 'd' + (S.prevDone && !S.prevDone.has(l.id) ? ' pop' : '') : (nx && nx.id === l.id ? 'c' : '');
    return `<i class="${cls}"></i>`; }).join('')}</div>`;
}
function managerCard() {
  const team = S.ui.TEAM || []; const m = team.find(x => x.regions.includes(S.region)) || team[0]; if (!m) return '';
  return `<div class="mgrcard"><span class="mgr-logo"><img src="/assets/brand/logo-horizontal-gradient-dark.svg" alt="alaio" height="22"></span>
    <div class="mgr-photo"><img src="${img(m.img)}" alt=""></div>
    <div class="mgr-tags"><span>${t('mgrCardT')}</span>${m.reg ? `<span>${esc(m.reg)}</span>` : ''}</div>
    <div class="mgr-name">${esc(m.n)}</div><div class="mgr-role">${esc(m.r)}</div>${contactsHTML(m)}</div>`;
}
/* ---------- partner badges (10). Lesson badges: tier by share of links opened (>=100% gold, >=80% silver, else bronze; link tracking still to build, so bronze for now). ---------- */
const BICON = {
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  bubble: '<path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5L16 9.5"/>',
  bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 016 0"/>',
  plane: '<path d="M21 3L3 11l7 3 3 7z"/><path d="M10 14l11-11"/>',
  chart: '<path d="M3 20h18"/><path d="M5 16l4-5 4 3 6-8"/><path d="M16 6h3v3"/>',
  login: '<path d="M10 17l5-5-5-5"/><path d="M15 12H3"/><path d="M14 4h6v16h-6"/>',
  profile: '<path d="M12 12a4 4 0 100-8 4 4 0 000 8z"/><path d="M4 21a8 8 0 0112-6.5"/><path d="M16 19l2 2 4-4"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 01-8 0z"/><path d="M8 6H4v1a4 4 0 004 4"/><path d="M16 6h4v1a4 4 0 01-4 4"/><path d="M12 13v4"/><path d="M9 21h6"/><path d="M10 17h4"/>'
};
const BADGES = [
  { id: 'light', icon: 'bolt', tier: 'platinum', n: 'bn_light', d: 'bd_light' },
  { id: 'l1', icon: 'compass', lesson: 1, n: 'bn_l1' }, { id: 'l2', icon: 'bubble', lesson: 2, n: 'bn_l2' }, { id: 'l3', icon: 'shield', lesson: 3, n: 'bn_l3' },
  { id: 'l4', icon: 'bag', lesson: 4, n: 'bn_l4' }, { id: 'l5', icon: 'plane', lesson: 5, n: 'bn_l5' },
  { id: 'fc', icon: 'chart', tier: 'platinum', n: 'bn_fc', d: 'bd_fc' },
  { id: 'pp', icon: 'login', tier: 'bronze', n: 'bn_pp', d: 'bd_pp' },
  { id: 'pr', icon: 'profile', tier: 'silver', n: 'bn_pr', d: 'bd_pr' },
  { id: 'gr', icon: 'trophy', tier: 'gold', n: 'bn_gr', d: 'bd_gr' }
];
function badgeEarned(b, ls, confirmed) { if (b.lesson) return !!ls.find(l => l.id === b.lesson)?.badge; return b.id === 'gr' ? confirmed : false; }   // the rest needs the portal APIs
function badgeHTML(b, ls, confirmed) {
  const L0 = b.lesson ? ls.find(l => l.id === b.lesson) : null, on = badgeEarned(b, ls, confirmed), tier = (L0 ? (L0.badge || 'bronze') : b.tier) || 'bronze';
  const desc = L0 ? `${t('bd_lesson', { n: b.lesson })} ${t('linksOf', { a: L0.links.opened, b: L0.links.total })}. ${t('bdLessonHow', { min: L0.links.minLinks, total: L0.links.total })}` : t(b.d);
  return `<button type="button" class="bdg ${on ? 'on' : 'off'} tier-${tier}" data-badge="${b.id}" title="${esc(desc)}"><i><svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="${on ? 'url(#bgrad)' : 'currentColor'}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${BICON[b.icon]}</svg>${on ? '' : `<span class="bl">${lockSvg(11)}</span>`}</i><b>${t(b.n)}</b><small>${t('tier' + tier[0].toUpperCase() + tier.slice(1))}</small></button>`;
}
function openBadge(id) {
  const b = BADGES.find(x => x.id === id); if (!b) return; const ls = lessons(), L0 = b.lesson ? ls.find(l => l.id === b.lesson) : null;
  const on = badgeEarned(b, ls, S.course.confirmed), tier = (L0 ? (L0.badge || 'bronze') : b.tier) || 'bronze', TN = x => t('tier' + x[0].toUpperCase() + x.slice(1));
  const how = L0 ? `${t('bd_lesson', { n: b.lesson })}<br>${t('bdLessonHow', { min: L0.links.minLinks, total: L0.links.total })}` : t(b.d);
  const prog = L0 ? `<div class="bprog"><div class="bbar"><i style="width:${Math.round(100 * L0.links.opened / Math.max(1, L0.links.total))}%"></i></div>${t('linksOf', { a: L0.links.opened, b: L0.links.total })}</div>` : '';
  const soon = !L0 && !on && b.id !== 'gr' ? `<p class="bsoon">${t('bdSoon')}</p>` : '';
  const m = document.createElement('div'); m.id = 'bdlg'; m.className = 'qback'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); document.body.appendChild(m);
  m.innerHTML = `<div class="qcard pop bdcard tier-${tier}"><button class="qx" data-bdclose aria-label="${esc(t('bdClose'))}">×</button><div class="bdbig ${on ? 'on' : 'off'}"><i><svg viewBox="0 0 24 24" width="54" height="54" fill="none" stroke="${on ? 'url(#bgrad)' : 'currentColor'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${BICON[b.icon]}</svg></i></div><h3>${t(b.n)}</h3><span class="bdtier">${TN(tier)} · ${on ? t('bdEarned') : t('tierNone')}</span><h4>${t('bdHowTitle')}</h4><p>${how}</p>${prog}${soon}</div>`;
  m.querySelector('[data-bdclose]').focus();
}
const closeBadge = () => { $('#bdlg')?.remove(); };
const FAQ_HOST = { en: 'partners.bitrix24.com', de: 'partners.bitrix24.de', es: 'partners.bitrix24.es', 'pt-BR': 'partners.bitrix24.com.br', pl: 'partners.bitrix24.pl' };
const HD_HOST = { en: 'helpdesk.bitrix24.com', de: 'helpdesk.bitrix24.de', es: 'helpdesk.bitrix24.es', 'pt-BR': 'helpdesk.bitrix24.com.br', pl: 'helpdesk.bitrix24.pl' };
function homeExtras() {
  const team = (S.ui.TEAM || []).filter(m => !m.regions.includes(S.region)), men = (S.ui.MENTORS || []).filter(m => m.regions.includes(S.region));
  const person = (m, role) => `<div class="hp"><img src="${img(m.img)}" alt=""><div><b>${esc(m.n)}</b><span>${esc(role)}</span></div></div>`;
  const res = [['linkFaq', 'linkFaqD', `https://${FAQ_HOST[S.lang] || FAQ_HOST.en}/faq/`, 'help'], ['linkHelpdesk', 'linkHelpdeskD', `https://${HD_HOST[S.lang] || HD_HOST.en}/`, 'buoy'], ['linkPortal', 'linkPortalD', 'https://partnerportal.bitrix24.com/', 'users']];
  return `<section class="c-sec hx"><div class="panel askcard"><span class="aav bot big"><img src="${AXIS}" alt=""></span><div><h3>${t('homeAskT')}</h3><p>${t('homeAskD')}</p></div><button type="button" class="cta" id="askhome">${svg('spark', 'currentColor', 16)} ${t('homeAskBtn')}</button></div>
    <div class="panel"><h3>${t('homeTeamT')}</h3><div class="hpeople">${team.map(m => person(m, m.r)).join('')}${men.map(m => person(m, `${t('mentor', { region: S.ui.REGIONS[S.region] })} · ${m.c}`)).join('')}</div></div>
    <div class="panel"><h3>${t('homeLinksT')}</h3><div class="hlinks">${res.map(([a, d, u, ic]) => `<a class="hl" href="${esc(u)}" target="_blank" rel="noopener"><span>${svg(ic, '#fff', 18)}</span><div><b>${t(a)}</b><small>${t(d)}</small></div></a>`).join('')}</div></div></section>`;
}
function home() {
  const ls = lessons(), done = doneCount(), nx = nextLesson(), n = ls.length;
  const left = ls.filter(l => l.status !== 'done').reduce((a, l) => a + l.min, 0) + (S.course.confirmed ? 0 : 2);
  const xpNow = done * XP_LESSON + (S.course.confirmed ? XP_FINAL : 0);
  const spot = nx ? { href: '#lesson-' + nx.id, num: pad2(nx.id), title: nx.title, tag: `${nx.min} ${t('min')} · +${XP_LESSON} XP`, tool: toolOf(nx.id) }
    : { href: '#review', num: '20%', title: t('finalTitle'), tag: `2 ${t('min')} · +${XP_FINAL} XP`, tool: FINAL_TOOL };
  const cta = S.course.confirmed ? `<a class="cta" href="#review">${svg('trophy', 'currentColor', 18)} ${t('seeReward')}</a>`
    : nx ? `<a class="cta" href="#lesson-${nx.id}">${svg('bolt', 'currentColor', 18)} ${done ? t('continue', { n: nx.id }) : t('start', { n: nx.id })}</a>` : `<a class="cta" href="#review">${t('goReview')}</a>`;
  const card = l => {
    const [c, f] = toolOf(l.id), lk = l.status === 'locked', cur = nx && nx.id === l.id;
    const bd = l.status === 'done' ? svg('check', 'currentColor', 16) : lk ? lockSvg(15) : '';
    const st = l.status === 'done' ? t('stDone') : lk ? t('stLocked') : l.status === 'in_progress' ? t('stProgress') : t('stTodo');
    const prog = !lk && l.parts ? `<em class="lprog">${t('lcParts', { a: (l.read || []).length, b: l.parts.length })} · ${t('lcLinks', { a: l.links?.opened ?? 0, b: l.links?.total ?? 0 })}</em>` : '';
    const tierTag = l.badge ? `<span class="ltier tier-${l.badge}">${t('tier' + l.badge[0].toUpperCase() + l.badge.slice(1))}</span>` : '';
    const inner = `${bd ? `<span class="bd">${bd}</span>` : ''}<div class="big">${pad2(l.id)}</div><div><b>${l.short}</b>${prog}${tierTag}<small><span>${l.min} ${t('min')}</span><span>${st}</span></small></div>`;
    return lk ? `<div class="lc lk" aria-disabled="true" title="${esc(t('lockedHint', { n: l.id - 1 }))}" style="${tcStyle([c, f])}">${inner}</div>`
      : `<a class="lc${cur ? ' cur' : ''}" href="#lesson-${l.id}" style="${tcStyle([c, f])}">${inner}</a>`;
  };
  const fl = !allDone();
  const finalCard = `${fl ? '<div class="lc lk fin" aria-disabled="true"' : '<a class="lc fin" href="#review"'} style="${tcStyle(FINAL_TOOL)}"><span class="bd">${S.course.confirmed ? svg('check', 'currentColor', 16) : fl ? lockSvg(15) : ''}</span><div class="big"><img class="finbadge" src="/assets/badges/icon-bronze.png" alt=""></div><div><b>${t('finalCard')}</b><small><span>2 ${t('min')}</span><span>${S.course.confirmed ? t('unlockWord') : t('finalCardSub')}</span></small></div>${fl ? '</div>' : '</a>'}`;
  const earnedBadges = BADGES.filter(x => badgeEarned(x, ls, S.course.confirmed)).length;
  const badges = BADGES.map(b => badgeHTML(b, ls, S.course.confirmed)).join('');
  const jitem = (cls, k, tool) => `<div class="jitem ${cls}" style="${tcStyle(tool)}"><span class="jn">${k === 'j1' ? '01' : k === 'j2' ? '02' : '03'}</span><div><small>${t(k + 'd')}</small><b>${t(k + 't')}</b><p>${t(k + 'p')}</p></div>${cls === 'now' ? `<span class="here">${t(S.course.confirmed ? 'j2s' : 'j1s')}</span>` : cls === 'done' ? `<span class="jlock jdone">${svg('check', 'currentColor', 16)}</span>` : `<span class="jlock">${lockSvg(16)}</span>`}</div>`;
  const J = { j1: ['#5869EE', '#FFFFFF'], j2: ['#A677FC', '#251E49'], j3: ['#EE5EA0', '#251E49'] };
  const jhtml = S.course.confirmed ? jitem('now', 'j2', J.j2) + jitem('next', 'j3', J.j3) + jitem('done', 'j1', J.j1) : jitem('now', 'j1', J.j1) + jitem('next', 'j2', J.j2) + jitem('next', 'j3', J.j3);
  return `<section class="c-hero"><div class="c-hero-l"><small>${esc(t('welcome', { name: String(S.user.name || '').split(' ')[0] }))}</small><h1>${S.course.confirmed ? t('heroDoneA') : t('heroA')} <em>${S.course.confirmed ? t('heroDoneB') : t('heroB')}</em><i class="pdot"></i></h1><p>${S.course.confirmed ? t('heroDoneSub') : t('heroSub')}</p>${cta}
      ${segHTML()}<div class="segl"><span>${t('leftOf', { done, total: n })}</span><span>${S.course.confirmed ? '' : t('minLeft', { n: left })}</span></div></div>
    ${S.course.confirmed ? `<a class="spot congrats" href="#review" style="${tcStyle(FINAL_TOOL)}"><span class="tg">${svg('trophy', 'currentColor', 14)} ${t('bronzeDiscount')}</span><div class="num" aria-hidden="true">20%</div><h2>${t('congratsT')}</h2><div class="srow"><span class="go">${svg('check', 'currentColor', 26)}</span><span>${t('congratsD')}</span></div></a>`
    : `<a class="spot" href="${spot.href}" style="${tcStyle(spot.tool)}"><span class="tg">${svg('clock', 'currentColor', 14)} ${spot.tag}</span><div class="num" aria-hidden="true">${spot.num}</div><h2>${spot.title}</h2><div class="srow"><span class="go">${svg('arrow', 'currentColor', 22)}</span><span>${done || !nx ? t('resume') : t('startHere')}</span></div></a>`}</section>
  <section class="tiles" aria-label="${esc(t('statLevel'))}">
    <div class="tile t-coral"><span class="tl">${t('statLessons')}</span><b>${done}<small>/${n}</small></b></div>
    <div class="tile t-violet"><span class="tl">${t('statXp')}</span><b>${xpNow}</b></div>
    <div class="tile t-yellow">${S.course.confirmed ? `<span class="tl">${t('statBadges')}</span><b>${earnedBadges}<small>/${BADGES.length}</small></b>` : `<span class="tl">${t('statTime')}</span><b>${left}</b>`}</div>
    <div class="tile t-ink"><span class="tl">${t('statLevel')}</span><div class="lvwrap${S.course.confirmed ? ' earned' : ' locked'}" id="lvwrap"><span class="glow" aria-hidden="true"></span><img class="lvimg" src="${badgeImg('partner-level')}" alt="${esc(S.user.level || 'Bronze')}" width="216" height="56">${S.course.confirmed ? '' : `<span class="lvlock">${lockSvg(14)}</span>`}</div></div>
  </section>
  <section class="c-sec" id="lessons"><h3>${t('outline')} <small>${t('outlineSub')}</small></h3><div class="cards">${ls.map(card).join('')}${finalCard}</div></section>
  <section class="c-sec two"><div>${managerCard()}</div>
  <div class="panel jpanel"><h3>${t('journeyTitle')}</h3><div class="jlist">${jhtml}</div></div></section>
  ${homeExtras()}
  <section class="c-sec"><div class="panel"><h3>${t('badges')} <small>${t('badgesOf', { a: BADGES.filter(x => badgeEarned(x, ls, S.course.confirmed)).length, b: BADGES.length })}</small></h3><div class="badges">${badges}</div></div></section>`;
}
const partOpened = (l, i) => (l.read || []).includes(i);          // 'opened' in the UI means really read (scrolled to the end)
const partVisited = (l, i) => (l.opened || []).includes(i);
const allOpened = l => (l.read || []).length >= l.parts.length;
function partsNav(l) {
  const cur = S.partIdx[l.id] ?? 0;
  return l.parts.map((p, i) => `<button type="button" class="pc${partOpened(l, i) || partVisited(l, i) ? ' op' : ''}${i === cur ? ' cur' : ''}" data-part="${i}" aria-current="${i === cur}">
    <span class="pn">${pad2(i + 1)}.</span><b>${esc(p.t)}</b><span class="pst">${partOpened(l, i) ? svg('check', 'currentColor', 14) : ''}</span></button>`).join('');
}
function linksLine(l) {   // hidden on lesson pages by request (progress still tracked and shown in the badge panel)
  return '';
  const k = l.links; if (!k || !k.total) return '';
  const tiers = ['bronze', 'silver', 'gold', 'platinum'], cur = tiers.indexOf(l.badge);
  const nextTier = cur < 0 ? 'bronze' : tiers[Math.min(3, cur + 1)];
  let hint = t('linksMax');
  if (k.opened < k.total) {
    const need = nextTier === 'platinum' ? k.total - k.opened : nextTier === 'gold' ? Math.max(k.essTotal - k.essOpened, Math.ceil(k.total * .8) - k.opened, 1) : nextTier === 'silver' ? Math.max(k.minLinks - k.opened, 1) : 0;
    hint = l.badge === 'platinum' ? t('linksMax') : need > 0 && cur >= 0 ? t('linksNeed', { n: need, tier: t('tier' + nextTier[0].toUpperCase() + nextTier.slice(1)) }) : '';
  }
  return `<div class="linkline"><span>${svg('ext', 'currentColor', 13)} ${t('linksOf', { a: k.opened, b: k.total })}</span>${hint ? `<em>${esc(hint)}</em>` : ''}</div>`;
}
function partSeg(l) {
  return `<div class="seg pseg" role="img" aria-label="${esc(t('partsOpened', { a: (l.read || []).length, b: l.parts.length }))}">${l.parts.map((_, i) => `<i class="${partOpened(l, i) ? 'd' : ''}"></i>`).join('')}</div><div class="segl"><span>${t('partsOpened', { a: (l.read || []).length, b: l.parts.length })}</span></div>${linksLine(l)}`;
}
const AIO = [['CRM', '#5869EE', '#fff'], ['Tasks', '#EE5EA0', '#251E49'], ['Collaboration', '#FF7073', '#251E49'], ['AI Assistants', '#A677FC', '#251E49'], ['HR & Automation', '#FF9900', '#251E49'], ['E-commerce', '#FFC800', '#251E49']];
function allInOneHTML() {
  const pos = [[14, 14], [8, 44], [14, 74], [64, 14], [70, 44], [64, 74]];   // left column, right column (percent)
  return `<div class="pvis aio" role="img" aria-label="Alaio: CRM, Tasks, Collaboration, AI Assistants, HR & Automation, E-commerce in one platform">
    <svg class="aio-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${pos.map(([x, y], i) => `<path d="M${x < 50 ? x + 22 : x} ${y + 6} C ${x < 50 ? 44 : 56} ${y + 6}, ${x < 50 ? 44 : 56} 50, 50 50" />`).join('')}</svg>
    ${AIO.map(([n, c, f], i) => `<span class="aio-pill" style="left:${pos[i][0]}%;top:${pos[i][1]}%;background:${c};color:${f};animation-delay:${i * .12}s">${n}</span>`).join('')}
    <span class="aio-core"><img src="/assets/brand/logo-horizontal-gradient-dark.svg" alt="alaio"></span></div>`;
}
/* complete globe in brand colors (violet, pink, yellow), meridians and parallels, no background */
function globeHTML() {
  const mer = [88, 62, 34].map((rx, i) => `<ellipse class="gm" style="animation-delay:${-i * 2.4}s" cx="100" cy="100" rx="${rx}" ry="96"/>`).join('');
  const par = [34, 56, 78, 100, 122, 144, 166].map(y => { const ry = Math.round(Math.abs(y - 100) * .09 * 10) / 10 + 1; return `<path d="M${Math.round(100 - Math.sqrt(96 * 96 - (y - 100) ** 2))} ${y} Q100 ${y + (y === 100 ? 0 : (y < 100 ? -1 : 1) * ry * 7)} ${Math.round(100 + Math.sqrt(96 * 96 - (y - 100) ** 2))} ${y}"/>`; }).join('');
  return `<div class="pvis globe" aria-hidden="true"><svg viewBox="0 0 200 200"><defs><clipPath id="gclip"><circle cx="100" cy="100" r="96"/></clipPath><filter id="gblur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="15"/></filter>
    <radialGradient id="gshade" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#251E49" stop-opacity=".18"/></radialGradient></defs>
    <g clip-path="url(#gclip)"><rect width="200" height="200" fill="#A677FC"/><g filter="url(#gblur)"><circle cx="150" cy="52" r="52" fill="#7438E3" opacity=".75"/><circle cx="62" cy="84" r="58" fill="#FF8AF3"/><circle cx="52" cy="150" r="52" fill="#FFD972"/><circle cx="140" cy="158" r="46" fill="#FFFFFF" opacity=".55"/></g>
      <rect width="200" height="200" fill="url(#gshade)"/><g class="gl">${par}${mer}<line x1="100" x2="100" y1="4" y2="196"/></g></g><circle cx="100" cy="100" r="96" class="gr"/></svg><img class="gl-logo" src="/assets/brand/logo-white-trim.png?v=${S.ver || 0}" alt=""></div>`;
}
function partVisual(p, l) {
  if (p.vis === 'globe') return globeHTML();
  if (p.vis === 'none') return '';
  if (p.vis === 'allinone') return allInOneHTML();
  const v = p.vis || 'motif';
  if (v.startsWith('photo:')) return `<img class="pvis photo" src="${partImg(v.slice(6))}" alt="" loading="lazy">`;
  if (v === 'levels') return `<div class="pvis lv"><b>${t('visLevels')}</b><div>${['bronze', 'silver', 'gold', 'platinum'].map(k => `<img src="/assets/badges/square-${k}.png" alt="${k}" width="76" height="76">`).join('')}</div></div>`;
  return `<div class="pvis motif" aria-hidden="true"><i class="c1"></i><i class="c2"></i><i class="c3"></i>${CURSOR}<span>${pad2((l.parts.indexOf(p)) + 1)}</span></div>`;
}
function partBody(l) {
  const i = Math.min(S.partIdx[l.id] ?? 0, l.parts.length - 1), p = l.parts[i], last = i === l.parts.length - 1;
  const prev = i > 0 ? `<button class="btn ghost" data-prevpart>${t('prevPart')}</button>` : '<span></span>';
  const next = last ? `<button class="btn primary" data-tocheck>${svg('check', 'currentColor', 16)} ${t('toCheck')}</button>` : `<button class="btn primary" data-nextpart>${t('nextPart')} ${svg('arrow', 'currentColor', 16)}</button>`;
  return `<div class="phead" key="${i}"><div class="pht"><span class="pnum">${pad2(i + 1)}.</span><span class="ptag">${t('partOf', { n: i + 1, total: l.parts.length })}</span><h2>${esc(p.t)}<i class="pdot"></i></h2><p>${esc(p.d || '')}</p></div>${partVisual(p, l)}</div>
  <div class="grid cols-2 psecs">${(() => { let n = 0; return p.sec.map((k, j) => { const sec = l.sections[k], has = !!(sec.aside || sec.img); const html = sectionHTML(sec, j, has && n % 2 === 1, i + 1); if (has) n++; return html; }).join(''); })()}</div>${last ? resourcesHTML(l) : ''}
  <div class="pfoot">${prev}${next}</div>`;
}
function lessonView(l) {
  const n = lessons().length, tool = toolOf(l.id);
  S.partIdx[l.id] ??= Math.max(0, l.parts.findIndex((_, i) => !partOpened(l, i)));
  const prev = l.id > 1 ? `<a class="btn ghost" href="#lesson-${l.id - 1}">${t('prevLesson')}</a>` : `<a class="btn ghost" href="#home">${t('courseHome')}</a>`;
  return `<section class="lband lessonband" style="${tcStyle(tool)}"><div class="lb-in"><div class="lb-main"><div class="chips2"><span class="gchip">${t('lessonOf', { n: l.id, total: n })} · ${l.min} ${t('min')}</span>${statusPill(l.status)}</div><h1>${l.title}</h1><p>${l.objective}</p><div id="pseg">${partSeg(l)}</div></div>
    <div class="lb-art" aria-hidden="true"><span>${pad2(l.id)}</span></div></div></section>
  <div class="lwrap" style="${tcStyle(tool)}"><nav class="pnav" id="pnav" aria-label="${esc(t('partsNav'))}">${partsNav(l)}</nav>
  <div class="pbody" id="pbody">${partBody(l)}</div>
  <section class="finale" id="finale" aria-live="polite"${(S.partIdx[l.id] ?? 0) >= l.parts.length - 1 ? '' : ' hidden'}>${finaleHTML(l)}</section>
  <div class="lnav">${prev}</div></div>`;
}
function reviewView() {
  const missing = lessons().filter(l => l.status !== 'done'), n = lessons().length;
  let action;
  if (S.course.confirmed) action = `<div class="card stack unlock pop bronze"><img class="bigbadge" src="/assets/badges/square-bronze.png" alt="Bronze" width="132" height="132"><div class="stat-big">20%</div><h3 style="margin:6px 0 0">${t('unlocked20')}</h3><p>${t('unlockedBody')}</p></div>`;
  else if (missing.length) action = `<div class="card stack"><h3>${t('revFinal')}</h3><p class="caption">${t('revComplete')}</p><ul class="points">${missing.map(l => `<li><a href="#lesson-${l.id}" style="color:var(--text-1)">${t('qLesson', { id: l.id, short: l.short })}</a></li>`).join('')}</ul></div>`;
  else action = `<div class="card stack quest"><div class="quest-head"><h3>${t('revFinal')}</h3><span class="chip">${svg('bolt', 'var(--accent)', 14)}<strong>+${XP_FINAL}</strong> XP</span></div><p class="caption" style="margin-top:0">${t('revDecl')}</p>
    <label class="check${S.finalOk ? ' on' : ''}"><input type="checkbox" id="finalck"${S.finalOk ? ' checked' : ''}><span>${t('revCheck')}</span></label>
    <div class="actions"><a class="btn ghost" href="#lesson-${n}">${t('prevLesson')}</a><button class="btn primary" id="confirm"${S.finalOk ? '' : ' disabled'}>${t('revBtn')}</button></div></div>`;
  return `<section class="lband bronze" style="${tcStyle(FINAL_TOOL)}"><div class="lb-in"><div class="lb-main"><div class="chips2"><span class="gchip">${t('finalTitle')} · 2 ${t('min')}</span></div><h1>${t('revTitle')}</h1><p>${t('revObj')}</p></div><div class="lb-art badgeart" aria-hidden="true"><img src="/assets/badges/square-bronze.png" alt="" width="190" height="190"></div></div></section>
  <div class="lbody one"><div class="lcol"><div class="card stack"><h3>${t('revRules')}</h3><ol class="rules">${S.ui.RULES.map(r => `<li>${r}</li>`).join('')}</ol></div>${action}</div></div>`;
}

/* ---------- safe rich text for AI answers (escape first, then a small markdown subset) ---------- */
function md(src) {
  const inl = x => x.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*\w])\*(?![\s*])(.+?)(?<![\s*])\*(?!\*)/g, '$1<em>$2</em>');
  const out = []; let list = null, para = [];
  const flushP = () => { if (para.length) { out.push('<p>' + inl(para.join('<br>')) + '</p>'); para = []; } };
  const flushL = () => { if (list) { out.push(`<${list.t}>${list.items.map(i => `<li>${inl(i)}</li>`).join('')}</${list.t}>`); list = null; } };
  for (const raw of esc(String(src || '')).replace(/\r/g, '').split('\n')) {
    const line = raw.trim(), ul = /^[-*•]\s+(.*)$/.exec(line), ol = /^\d+[.)]\s+(.*)$/.exec(line), h = /^#{1,4}\s+(.*)$/.exec(line);
    if (!line) { flushP(); flushL(); continue; }
    if (ul || ol) { flushP(); const t = ul ? 'ul' : 'ol'; if (list && list.t !== t) flushL(); (list ??= { t, items: [] }).items.push((ul || ol)[1]); continue; }
    flushL();
    if (h) { flushP(); out.push('<p><strong>' + inl(h[1]) + '</strong></p>'); continue; }
    para.push(line);
  }
  flushP(); flushL(); return out.join('');
}

/* ---------- assistant answers: summary + links to the full articles + Helpdesk ---------- */
const safeUrl = u => (/^https:\/\//.test(String(u)) ? String(u) : '#');
const alink = (u, label) => `<a class="alink" href="${esc(safeUrl(u))}" target="_blank" rel="noopener">${svg('ext', 'currentColor', 13)}<span>${esc(label)}</span></a>`;
function sourcesHTML(r) {
  let h = '';
  if (r.sources?.length) h += `<div class="asrc"><b>${t('asstReadFull')}</b>${r.sources.map(x => alink(x.url, x.title + (x.lang && x.lang !== S.lang.toLowerCase() ? ` (${t('asstEn')})` : ''))).join('')}</div>`;
  if (r.helpdesk) h += `<div class="asrc"><b>${t('asstHelpdesk')}</b>${(r.helpdesk.results || []).map(x => alink(x.url, x.title)).join('')}${alink(r.helpdesk.home, t('asstHelpdeskHome'))}</div>`;
  if (r.web) {
    const w = (r.web.results || []).map(x => alink(x.url, x.title)).join('') + (r.web.links || []).map(x => alink(x.url, t(x.kind === 'youtube' ? 'asstYoutube' : 'asstSearchWeb'))).join('');
    if (w) h += `<div class="asrc"><b>${t('asstWeb')}</b>${w}</div>`;
  }
  return h;
}
const askFailText = err => err?.status === 429 ? t('asstRate') : err?.status === 503 ? t('asstUnavailable') : t('asstFailed');

/* ---------- the check: appears at the end of the lesson, one point at a time ---------- */
function finaleHTML(l) {
  const pts = l.checkTexts, n = pts.length, done = l.status === 'done', st = i => l.checks[i], np = l.parts.length;
  const head = `<div class="fin-bg" aria-hidden="true"></div>`;
  if (!allOpened(l)) {
    const a = (l.read || []).length;
    return head + `<div class="fin-in locked"><span class="fin-lock">${lockSvg(30)}</span><small>${t('dockTitle')}</small><h3>${t('dockTitle')}</h3><p>${t('finLockedD', { n: np })}</p>
      <div class="fdots">${l.parts.map((_, i) => `<i class="${partOpened(l, i) ? 'd' : ''}"></i>`).join('')}</div><span class="fcount">${t('partsOpened', { a, b: np })}</span></div>`;
  }
  const next = l.id < lessons().length ? { n: l.id + 1, label: t('unlockedNext', { n: l.id + 1 }), cta: t('goNext', { n: l.id + 1 }), href: '#lesson-' + (l.id + 1) } : { n: 0, label: t('unlockedFinalT'), cta: t('goReview'), href: '#review' };
  const celebrate = S.celebrate === l.id;
  const first = pts.findIndex((_, i) => st(i) !== 'ok');
  const idx = !done && S.dockIdx != null && S.dockIdx >= 0 && S.dockIdx < n ? S.dockIdx : first;
  const dots = `<div class="fdots">${pts.map((_, i) => `<button class="dt ${st(i) === 'ok' ? 'd' : st(i) === 'review' ? 'r' : ''}${i === idx ? ' c' : ''}" data-ddot="${i}" ${done ? 'disabled' : ''} aria-label="${esc(t('dockPoint', { i: i + 1, n }))}"></button>`).join('')}</div>`;
  if (done || idx < 0) {
    if (!done) return head + `<div class="fin-in ready"><small>${t('finReadyT')}</small>${dots}<h3>${t('dockAll')}</h3><p>${t('dockAllSub')}</p><button class="dbtn y wide" data-dcomplete>${svg('bolt', 'currentColor', 16)} ${t('qFinish', { xp: XP_LESSON })}</button></div>`;
    return head + `<div class="fin-in done${celebrate ? ' celebrate' : ''}"><span class="fin-ok"><svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="23"/><path d="M15 27l8 8 15-17"/></svg></span>
      <small>${t('dockDoneT')}</small><h3>${next.label}</h3><p>${t('finDoneBody')}</p>
      <div class="unl"><span class="unl-lock">${svg('bolt', 'currentColor', 16)}</span><b>+${XP_LESSON} XP</b></div>
      <a class="dbtn y wide" href="${next.href}">${next.cta}${svg('arrow', 'currentColor', 18)}</a>
      <ul class="dsum">${pts.map(c => `<li>${svg('check', '#FFD972', 14)}<span>${c}</span></li>`).join('')}</ul></div>`;
  }
  const ex = S.dockEx && S.dockEx.i === idx ? S.dockEx : null;
  const body = ex
    ? `<div class="dex"><b>${svg('bulb', '#FFD972', 16)} ${t('exTitle')}</b><div class="rt">${ex.loading ? `<p>${t('exLoading')}</p>` : md(ex.text)}</div>${ex.loading ? '' : sourcesHTML(ex)}</div><div class="dbtns"><button class="dbtn y" data-dok="${idx}"${ex.loading ? ' disabled' : ''}>${t('exNow')}</button></div>`
    : `<div class="dbtns"><button class="dbtn y" data-dok="${idx}">${svg('check', 'currentColor', 16)} ${t('qOk')}</button><button class="dbtn n" data-dunclear="${idx}">${t('qUnclear')}</button></div>`;
  return head + `<div class="fin-in flow"><div class="frow"><small>${t('dockTitle')}</small><span class="fcount">${t('dockPoint', { i: idx + 1, n })}</span></div>${dots}
    <h4 class="fq" key="${idx}">${pts[idx]}</h4>${body}<div class="dxp"><span>${t('dockXp', { n })}</span><b>+${XP_LESSON} XP</b></div></div>`;
}
const curLesson = () => { const r = currentRoute(); return r.startsWith('lesson-') ? lessonById(+r.slice(7)) : null; };
const refreshDock = () => { const l = curLesson(), d = $('#finale'); if (l && d) d.innerHTML = finaleHTML(l); };
function refreshLessonChrome() {
  const l = curLesson(); if (!l) return;
  const a = $('#pnav'), b = $('#pseg'); if (a) a.innerHTML = partsNav(l); if (b) b.innerHTML = partSeg(l); refreshDock();
}
const rerender = () => { const y = scrollY; render(false); scrollTo(0, y); };
async function setCheck(id, i, status) { S.course = await api(`/api/lessons/${id}/checks/${i}?lang=${encodeURIComponent(S.lang)}`, { method: 'PUT', body: { status } }); }
async function showPart(i, { scroll = true } = {}) {
  const l = curLesson(); if (!l) return; S.partIdx[l.id] = Math.max(0, Math.min(i, l.parts.length - 1));
  const was = allOpened(l);
  $('#pbody').innerHTML = partBody(l); $('#pnav').innerHTML = partsNav(l);
  const fin = $('#finale'); if (fin) fin.hidden = S.partIdx[l.id] < l.parts.length - 1;
  if (scroll) { const t0 = $('#pnav'); if (t0 && t0.getBoundingClientRect().top < 70) scrollTo({ top: t0.getBoundingClientRect().top + scrollY - 90, behavior: 'smooth' }); }
  if (!partOpened(l, S.partIdx[l.id])) {
    try {
      S.course = await api(`/api/lessons/${l.id}/parts/${S.partIdx[l.id]}/open?lang=${encodeURIComponent(S.lang)}`, { method: 'POST' });
      const l2 = curLesson(); if (!l2) return;
      refreshLessonChrome();
      if (!was && allOpened(l2)) { const f = $('#finale'); f?.classList.remove('unlocking'); void f?.offsetWidth; f?.classList.add('unlocking'); }
    } catch (err) { console.error(err); }
  }
}
async function dockOk(i) { const l = curLesson(); await setCheck(l.id, i, 'ok'); S.dockIdx = null; S.dockEx = null; refreshLessonChrome(); renderHeader(currentRoute()); }
async function dockUnclear(i) {
  const l = curLesson(); await setCheck(l.id, i, 'review'); S.dockEx = { i, loading: true, text: '' }; refreshDock();
  let ex;
  try { const r = await api('/api/assistant', { method: 'POST', body: { mode: 'explain', lang: S.lang, lessonId: l.id, point: l.checkTexts[i].replace(/<[^>]*>/g, '') } }); ex = { i, loading: false, text: r.answer || t('exFallback'), sources: r.sources, helpdesk: null }; }
  catch (err) { ex = { i, loading: false, text: err?.status === 429 ? t('asstRate') : t('exFallback') }; }
  if (S.dockEx && S.dockEx.i === i) { S.dockEx = ex; refreshDock(); }
}
async function dockComplete() {
  const l = curLesson(), id = l.id; S.course = await api(`/api/lessons/${id}/complete?lang=${encodeURIComponent(S.lang)}`, { method: 'POST' });
  S.celebrate = id; confetti(); toast(`${svg('bolt', 'var(--accent)', 16)} ${esc(t('lessonToast', { id, xp: XP_LESSON }))}`);
  renderHeader(currentRoute()); refreshLessonChrome(); $('#finale')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
/* ---------- tracking: link clicks and reading (a part is read once its end has been scrolled into view) ---------- */
let reporting = false;
async function checkRead() {
  const l = curLesson(), box = $('#pbody'); if (!l || !box || reporting || document.hidden) return;
  const i = Math.min(S.partIdx[l.id] ?? 0, l.parts.length - 1); if (partOpened(l, i)) return;
  const r = box.getBoundingClientRect(); if (r.height < 40 || r.bottom > innerHeight + 24) return;   // end of the part not reached yet
  reporting = true; const was = allOpened(l);
  try {
    S.course = await api(`/api/lessons/${l.id}/parts/${i}/read?lang=${encodeURIComponent(S.lang)}`, { method: 'POST' });
    const l2 = curLesson(); if (l2) { refreshLessonChrome(); if (!was && allOpened(l2)) { const f = $('#finale'); f?.classList.remove('unlocking'); void f?.offsetWidth; f?.classList.add('unlocking'); } }
  } catch {} finally { reporting = false; }
}
setInterval(checkRead, 600);
document.addEventListener('click', e => {
  const a = e.target.closest?.('#pbody a[href^="https"]'); const l = curLesson(); if (!a || !l) return;
  api(`/api/lessons/${l.id}/links?lang=${encodeURIComponent(S.lang)}`, { method: 'POST', body: { url: a.href } }).then(c => { S.course = c; const p = $('#pseg'); const l2 = curLesson(); if (p && l2) p.innerHTML = partSeg(l2); }).catch(() => {});
}, true);
async function resetProgress() {
  if (!confirm(t('resetConfirm'))) return;
  S.quiz.data = null; S.quiz.result = null; S.quiz.idx = -1;
  S.course = await api('/api/reset?lang=' + encodeURIComponent(S.lang), { method: 'POST' });
  S.partIdx = {}; S.dockIdx = null; S.dockEx = null; S.celebrate = null; S.finalOk = false; S.prevDone = new Set();
  location.hash = 'home'; render(true); toast(esc(t('resetDone')));
}
const dockAct = async fn => { try { await fn(); } catch (err) { toast(esc(t('loadError'))); console.error(err); } };
function gotoLessons() { const go = () => $('#lessons')?.scrollIntoView({ behavior: 'smooth' }); if (currentRoute() === 'home') go(); else { location.hash = 'home'; setTimeout(go, 120); } }

/* ---------- AI assistant: answers from the Partner FAQ ---------- */
const AXIS = '/assets/brand/axis-face.png';
const trustImg = n => `/assets/trust/${encodeURIComponent(n)}.png?v=${S.ver || '0'}`;
const partImg = n => `/assets/parts/${encodeURIComponent(n)}.webp?v=${S.ver || '0'}`;   // version in the URL: a new deploy always shows new images
const botAv = () => `<span class="aav bot"><img src="${AXIS}" alt=""></span>`;
const meAv = () => { const ph = safePhoto(S.user.photo); return `<span class="aav me">${ph ? `<img src="${esc(ph)}" alt="" referrerpolicy="no-referrer">` : esc(initials(S.user.name))}</span>`; };
function mountAssistant() {
  S.chat = [];
  $('#asst-root').innerHTML = `<button class="fab" id="fab" aria-label="${esc(t('asstOpen'))}">${svg('spark', 'currentColor', 18)}<span>${t('asstTitle')}</span></button>
  <section class="apanel" id="apanel" hidden aria-label="${esc(t('asstTitle'))}"><i class="rz rz-n" data-rz="n"></i><i class="rz rz-w" data-rz="w"></i><i class="rz rz-nw" data-rz="nw"></i><div class="ahead"><span class="atitle">${botAv()}<b>${t('asstTitle')}</b></span><button id="aclose" aria-label="${esc(t('asstClose'))}">×</button></div>
  <div class="amsgs" id="amsgs"><div class="arow ai">${botAv()}<div class="amsg ai rt"><p>${esc(t('asstHint'))}</p></div></div></div>
  <form class="aform" id="aform"><textarea id="ain" rows="1" maxlength="500" placeholder="${esc(t('asstPlaceholder'))}" aria-label="${esc(t('asstPlaceholder'))}"></textarea><button class="btn primary" type="submit">${t('asstSend')}</button></form></section>`;
}
/* resizable window: drag the top, the side or the corner; the size is remembered */
const SZ_KEY = 'afs-asst-size';
function applyPanelSize() {
  const p = $('#apanel'); if (!p) return; let z = {}; try { z = JSON.parse(LS.get(SZ_KEY) || '{}'); } catch {}
  const w = Math.min(Math.max(+z.w || 400, 320), innerWidth - 24), h = Math.min(Math.max(+z.h || 560, 380), innerHeight - 100);
  p.style.width = w + 'px'; p.style.height = h + 'px';
}
function startResize(e) {
  const h = e.target.closest('[data-rz]'); if (!h) return; e.preventDefault();
  const p = $('#apanel'), r = p.getBoundingClientRect(), mode = h.dataset.rz, rtl = document.documentElement.dir === 'rtl';
  const x0 = e.clientX, y0 = e.clientY, w0 = r.width, h0 = r.height, maxW = innerWidth - 24, maxH = innerHeight - 100;
  const move = ev => {
    const dx = rtl ? ev.clientX - x0 : x0 - ev.clientX, dy = y0 - ev.clientY;
    if (mode.includes('w')) p.style.width = Math.min(Math.max(w0 + dx, 320), maxW) + 'px';
    if (mode.includes('n')) p.style.height = Math.min(Math.max(h0 + dy, 380), maxH) + 'px';
  };
  const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); LS.set(SZ_KEY, JSON.stringify({ w: p.offsetWidth, h: p.offsetHeight })); };
  addEventListener('pointermove', move); addEventListener('pointerup', up);
}
document.addEventListener('pointerdown', startResize);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeBadge(); });
document.addEventListener('pointermove', e => {   // neon follows the pointer a little (earned badge only)
  const w = e.target.closest?.('.lvwrap.earned'); if (!w) return; const r = w.getBoundingClientRect();
  w.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5).toFixed(2)); w.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5).toFixed(2));
});
addEventListener('resize', () => applyPanelSize());
const growInput = el => { el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight, 200) + 'px'; };
async function askAssistant(text) {
  const box = $('#amsgs');
  const add = (who, html) => { const row = document.createElement('div'); row.className = 'arow ' + who; row.innerHTML = (who === 'ai' ? botAv() : '') + `<div class="amsg ${who} rt">${html}</div>` + (who === 'me' ? meAv() : ''); box.appendChild(row); box.scrollTop = box.scrollHeight; return row.querySelector('.amsg'); };
  add('me', `<p>${esc(text).replace(/\n/g, '<br>')}</p>`); const wait = add('ai', `<p class="typing">${esc(t('exLoading'))}</p>`); const r0 = currentRoute(); const lid = r0.startsWith('lesson-') ? +r0.slice(7) : null;
  try {
    const r = await api('/api/assistant', { method: 'POST', body: { mode: 'ask', message: text, lang: S.lang, lessonId: lid, history: S.chat.slice(-6) } });
    wait.innerHTML = md(r.answer || t('asstFailed')) + sourcesHTML(r);
    S.chat.push({ role: 'user', content: text }, { role: 'assistant', content: r.answer || '' }); S.chat = S.chat.slice(-8);
  } catch (err) { wait.innerHTML = `<p>${esc(askFailText(err))}</p>`; }
  box.scrollTop = box.scrollHeight;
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
  if (S.lastRoute !== r) { S.dockIdx = null; S.dockEx = null; S.lastRoute = r; }
  renderHeader(r);
  $('#view').innerHTML = r === 'home' ? home() : r === 'review' ? reviewView() : lessonView(lessonById(+r.slice(7)));
  S.prevDone = new Set(lessons().filter(l => l.status === 'done').map(l => l.id));
  updateCalc(); if (scroll) window.scrollTo(0, 0);
  if (r.startsWith('lesson-')) { const l = lessonById(+r.slice(7)); if (!partOpened(l, S.partIdx[l.id] ?? 0)) showPart(S.partIdx[l.id] ?? 0, { scroll: false }); }
}

/* ---------- events ---------- */
window.addEventListener('hashchange', () => render(true));
document.addEventListener('input', e => { if (e.target.id === 'cSlider') { S.calc.users = posToUsers(+e.target.value); updateCalc(); } });
document.addEventListener('click', async e => {
  const el = e.target;
  if (el.closest('#quiz') && await quizAct(el)) return;
  const pt = el.closest('[data-pbt]'); if (pt) { const k = pt.dataset.pbt, root = pt.closest('.pbk'); root.querySelectorAll('.pbtab').forEach(b => b.classList.toggle('on', b === pt)); root.querySelectorAll('.pbp').forEach(p => { p.hidden = p.dataset.pbp !== k; }); return; }
  const ca = el.closest('[data-app],[data-mkt],[data-line],[data-bill]');
  if (ca) { const d = ca.dataset;
    if (d.mkt) { S.calc.market = d.mkt; return refreshCalc(); }
    if (d.line) { S.calc.line = d.line; return refreshCalc(); }
    if (d.bill !== undefined) { S.calc.bill = +d.bill; return refreshCalc(); }
    const i = +d.app; S.calc.on.has(i) ? S.calc.on.delete(i) : S.calc.on.add(i); ca.classList.toggle('on'); ca.setAttribute('aria-pressed', S.calc.on.has(i)); return updateCalc(); }
  if (el.closest('#themebtn')) { const m = THEMES[(THEMES.indexOf(themeMode()) + 1) % 3]; LS.set('afs-theme', m); applyTheme(); const nm = t('theme' + { auto: 'Auto', light: 'Light', dark: 'Dark' }[m]); return toast(esc(t('themeToast', { mode: m === 'auto' ? nm.split(' (')[0] + ' · ' + t('theme' + (resolveTheme('auto') === 'dark' ? 'Dark' : 'Light')) : nm }))); }
  const lk = el.closest('[data-locked]'); if (lk) { e.preventDefault(); return toast(esc(t('lockedToast'))); }
  const pc = el.closest('[data-part]'); if (pc) return dockAct(() => showPart(+pc.dataset.part));
  if (el.closest('[data-nextpart]')) return dockAct(() => showPart((S.partIdx[curLesson().id] ?? 0) + 1));
  if (el.closest('[data-prevpart]')) return dockAct(() => showPart((S.partIdx[curLesson().id] ?? 0) - 1));
  if (el.closest('[data-tocheck]')) { $('#finale')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  if (el.closest('#resetbtn')) return dockAct(resetProgress);
  const bdg = el.closest('[data-badge]'); if (bdg) return openBadge(bdg.dataset.badge);
  if (el.id === 'bdlg' || el.closest('[data-bdclose]')) return closeBadge();
  if (el.closest('#askhome')) { const p = $('#apanel'); if (p) { p.hidden = false; applyPanelSize(); $('#ain')?.focus(); } return; }
  const dok = el.closest('[data-dok]'); if (dok) return dockAct(() => dockOk(+dok.dataset.dok));
  const dun = el.closest('[data-dunclear]'); if (dun) return dockAct(() => dockUnclear(+dun.dataset.dunclear));
  const ddot = el.closest('[data-ddot]'); if (ddot) { S.dockIdx = +ddot.dataset.ddot; S.dockEx = null; return refreshDock(); }
  if (el.closest('[data-dcomplete]')) return dockAct(dockComplete);
  if (el.closest('[data-nav="lessons"]')) { e.preventDefault(); return gotoLessons(); }
  const go = el.closest('[data-go]'); if (go) { location.hash = go.dataset.go; return; }
  if (el.closest('#fab')) { const p = $('#apanel'); p.hidden = !p.hidden; if (!p.hidden) { applyPanelSize(); $('#ain').focus(); } return; }
  if (el.closest('#aclose')) { $('#apanel').hidden = true; return; }
  if (el.id === 'confirm') {
    try { S.course = await api('/api/confirm?lang=' + encodeURIComponent(S.lang), { method: 'POST' }); render(false); confetti(); toast(`${svg('trophy', 'var(--warning)', 16)} ${esc(t('rewardToast', { xp: XP_FINAL }))}`); } catch (err) { toast(esc(t('loadError'))); }
  }
});
document.addEventListener('submit', e => { if (e.target.id === 'aform') { e.preventDefault(); const i = $('#ain'), v = i.value.trim(); if (v) { i.value = ''; growInput(i); askAssistant(v); } } });
document.addEventListener('input', e => { if (e.target.id === 'ain') growInput(e.target); });
document.addEventListener('keydown', e => { if (e.target.id === 'ain' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('#aform').requestSubmit(); } });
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
    try { S.ver = (await (await fetch('/api/version', { cache: 'no-store' })).json()).version; } catch {}
    fetch('/api/version', { cache: 'no-store' }).then(r => r.json()).then(v => { $('#build').textContent = `Alaio Fast Start • ${/^\d+$/.test(String(v.version)) ? 'v' + v.version : v.version || 'dev'} • ${v.date || ''}`; }).catch(() => {});
    await loadCourse(); $('#top').hidden = false; mountAssistant(); render(false);
  } catch (e) { console.error(e); $('#boot')?.remove(); gate('Alaio Fast Start', t('loadError')); }
}
start();
