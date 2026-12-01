// Partner FAQ mirror: downloads the article base from the source app (read-only External API),
// keeps a local copy in DATA_DIR/faq and searches it (BM25). The key never leaves the server.
import fs from 'node:fs/promises';
import path from 'node:path';

const HOST = 'https://vibecode.bitrix24.tech';
export const FAQ_LANGS = ['en', 'de', 'es', 'pl', 'pt-br'];   // the languages of the app, in FAQ spelling
export const toFaqLang = l => String(l || 'en').toLowerCase();

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', laquo: '«', raquo: '»', hellip: '…', ndash: '–', mdash: '—' };
export function htmlToText(html) {
  return String(html || '')
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\s*br\s*\/?>|<\/(p|div|li|h[1-6]|tr|ul|ol)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
      if (e[0] === '#') { const c = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return c > 0 && c < 0x110000 ? String.fromCodePoint(c) : ' '; }
      return ENT[e.toLowerCase()] ?? ' ';
    })
    .replace(/\[\/?[a-z]{1,2}\]/gi, ' ')          // portal service markers such as [w] [n] [h]
    .replace(/[ \t ]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

/* ---------- search (BM25 over title x3 + sections x2 + text) ---------- */
const fold = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l').replace(/ß/g, 'ss');
const STOP = new Set(('a an the and or of to in on for with is are be do does how what why can i my me you your it this that at as by from i o a os as um uma de da do das dos em no na nos nas para por com que e é se ao como der die das und oder ein eine ist zu von mit auf für im wie was el la los las un una y en es por con para del al como lo se su i w z na do nie jest sie czy jak co oraz dla ze').split(' ').map(fold));
const tok = s => (fold(s).match(/[\p{L}\p{N}]+/gu) || []).filter(w => w.length > 1 && !STOP.has(w));

// Original-form keywords of a question (used for Helpdesk search): content words, unique, max 6.
export function keywords(q) {
  const out = []; for (const w of String(q).toLowerCase().match(/[\p{L}\p{N}]+/gu) || []) if (w.length > 2 && !STOP.has(fold(w)) && !out.includes(w)) out.push(w);
  return out.slice(0, 6);
}
function buildIndex(articles) {
  const docs = articles.map(a => {
    const t = tok(a.name), s = tok((a.sections || []).join(' ')), b = tok(a.text);
    const tf = new Map(), add = (ws, w) => ws.forEach(x => tf.set(x, (tf.get(x) || 0) + w));
    add(t, 3); add(s, 2); add(b, 1);
    return { a, tf, len: t.length * 3 + s.length * 2 + b.length };
  });
  const df = new Map(); docs.forEach(d => d.tf.forEach((_, w) => df.set(w, (df.get(w) || 0) + 1)));
  return { docs, df, avg: docs.reduce((x, d) => x + d.len, 0) / Math.max(1, docs.length) };
}
function snippet(text, qs, max = 1400) {
  if (text.length <= max) return text;
  const low = fold(text); let best = 0, bestScore = -1;
  for (let i = 0; i < text.length; i += 300) { const w = low.slice(i, i + max); let sc = 0; for (const q of qs) if (w.includes(q)) sc++; if (sc > bestScore) { bestScore = sc; best = i; } }
  return (best > 0 ? '… ' : '') + text.slice(best, best + max).trim();
}

export function createFaq({ dir, key, appId, fetchImpl = fetch, embed = null, log = console }) {
  const base = () => `${HOST}/v1/applications/${appId}/api/mirror`;
  const file = l => path.join(dir, `${l}.json`), vfile = l => path.join(dir, `${l}.vec.json`);
  const qcache = new Map();
  const cache = new Map(); let syncing = null;

  async function call(p, params = {}, attempt = 0) {
    const url = new URL(base() + p); Object.entries(params).forEach(([k, v]) => { if (v !== '' && v != null) url.searchParams.set(k, String(v)); });
    const res = await fetchImpl(url, { headers: { 'X-Api-Key': key, Accept: 'application/json' }, signal: AbortSignal.timeout(35000), redirect: 'error' });
    const body = await res.json().catch(() => ({}));
    const platform = res.headers.has('x-vibecode-proxy-error');
    if (res.ok && !platform) return body;
    if ((res.status === 429 || res.status === 503) && attempt < 2) { await new Promise(r => setTimeout(r, Math.min(Number(res.headers.get('retry-after')) || 3, 20) * 1000)); return call(p, params, attempt + 1); }
    throw Object.assign(new Error('faq_source_error'), { status: res.status, code: platform ? body?.error?.code : `SOURCE_${res.status}` });
  }
  async function load(l) {
    if (cache.has(l)) return cache.get(l);
    let data = null; try { data = JSON.parse(await fs.readFile(file(l), 'utf8')); } catch {}
    let vec = null; try { const v = JSON.parse(await fs.readFile(vfile(l), 'utf8')); if (data && v.rev === data.rev && v.vectors.length === data.articles.length) vec = v.vectors; } catch {}
    const v = data && { ...data, vec, index: buildIndex(data.articles) }; cache.set(l, v); return v;
  }
  const configured = () => !!(key && appId);

  async function sync({ force = false } = {}) {
    if (!configured()) throw Object.assign(new Error('faq_not_configured'), { code: 'FAQ_NOT_CONFIGURED' });
    if (syncing) return syncing;
    syncing = (async () => {
      const man = await call('');
      if (man.format !== 1) throw Object.assign(new Error('faq_format'), { code: 'FORMAT_' + man.format });
      await fs.mkdir(dir, { recursive: true }); const report = [];
      for (const info of man.langs) {
        const l = toFaqLang(info.lang); if (!FAQ_LANGS.includes(l)) continue;
        const cur = await load(l);
        if (!force && cur && cur.rev === info.rev) { report.push({ lang: l, skipped: true, total: cur.articles.length }); continue; }
        let offset = 0, first = null; const arts = [];
        do { const part = await call('/' + encodeURIComponent(info.lang), { offset }); first ??= part; arts.push(...part.articles); offset = part.next; } while (offset !== null && offset !== undefined);
        const articles = arts.filter(a => a.status === 'active' && !a.needsId && a.url).map(a => ({ id: String(a.id), code: a.code || '', name: a.name, url: a.url, sections: a.sections || [], updatedAt: a.updatedAt, text: htmlToText(a.html) }));
        const data = { lang: l, rev: first.rev, generatedAt: first.generatedAt, urlBase: info.urlBase, syncedAt: new Date().toISOString(), articles };
        let vectors = null;
        if (embed) { try { vectors = []; for (let i = 0; i < articles.length; i += 32) vectors.push(...await embed(articles.slice(i, i + 32).map(a => `${a.name}\n${a.text.slice(0, 1500)}`))); } catch (e) { log.warn?.('faq embeddings failed:', e.message); vectors = null; } }
        const tmp = file(l) + '.tmp'; await fs.writeFile(tmp, JSON.stringify(data), { mode: 0o600 }); await fs.rename(tmp, file(l));   // atomic: nothing is stored on a half-way failure
        if (vectors) { await fs.writeFile(vfile(l) + '.tmp', JSON.stringify({ rev: data.rev, vectors }), { mode: 0o600 }); await fs.rename(vfile(l) + '.tmp', vfile(l)); } else await fs.rm(vfile(l), { force: true });
        cache.delete(l); report.push({ lang: l, total: articles.length, skipped: false });
      }
      return { at: new Date().toISOString(), report };
    })().finally(() => { syncing = null; });
    return syncing;
  }
  async function status() {
    const out = {};
    for (const l of FAQ_LANGS) { const d = await load(l); out[l] = d ? { total: d.articles.length, rev: d.rev, syncedAt: d.syncedAt, semantic: !!d.vec } : null; }
    return { configured: configured(), syncing: !!syncing, langs: out };
  }
  async function hasData() { return (await Promise.all(FAQ_LANGS.map(load))).some(Boolean); }
  async function stale(hours = 24) { for (const l of FAQ_LANGS) { const d = await load(l); if (!d || Date.now() - Date.parse(d.syncedAt) > hours * 3600e3) return true; } return false; }

  const cos = (a, b) => { let x = 0; for (let i = 0; i < a.length; i++) x += a[i] * b[i]; return x; };   // vectors are unit length
  async function qvec(q) {
    if (qcache.has(q)) return qcache.get(q);
    const [v] = await embed([q]); qcache.set(q, v); if (qcache.size > 300) qcache.delete(qcache.keys().next().value); return v;
  }
  // Hybrid retrieval: BM25 (words) + embeddings (meaning), fused by reciprocal rank. Returns focused excerpts.
  async function search(lang, query, k = 4) {
    const d = await load(toFaqLang(lang)); if (!d) return [];
    const qs = [...new Set(tok(query))];
    const { docs, df, avg } = d.index, N = docs.length, K1 = 1.4, B = 0.75;
    const bm = new Map();
    for (let i = 0; i < docs.length; i++) {
      const doc = docs[i]; let s = 0;
      for (const q of qs) { const f = doc.tf.get(q); if (!f) continue; const n = df.get(q) || 0, idf = Math.log(1 + (N - n + .5) / (n + .5)); s += idf * (f * (K1 + 1)) / (f + K1 * (1 - B + B * doc.len / avg)); }
      if (s > 0) bm.set(i, s);
    }
    const rank = m => new Map([...m].sort((x, y) => y[1] - x[1]).map(([i], r) => [i, r]));
    const rb = rank(bm); let sim = new Map(), rv = new Map();
    if (embed && d.vec) { try { const qv = await qvec(query); d.vec.forEach((v, i) => sim.set(i, cos(qv, v))); rv = rank(sim); } catch (e) { log.warn?.('faq query embedding failed:', e.message); } }
    const ids = new Set([...rb.keys(), ...[...rv.keys()].slice(0, 30)]);
    const fused = [...ids].map(i => ({ i, s: (rb.has(i) ? 1 / (60 + rb.get(i)) : 0) + (rv.has(i) && rv.get(i) < 30 ? 1 / (60 + rv.get(i)) : 0) })).sort((x, y) => y.s - x.s).slice(0, k);
    return fused.map(({ i, s }) => { const a = docs[i].a; return { score: s, similarity: sim.get(i) ?? null, id: a.id, title: a.name, url: a.url, sections: a.sections, excerpt: snippet(a.text, qs.length ? qs : [''], 1400) }; });
  }
  return { sync, status, search, configured, hasData, stale };
}
