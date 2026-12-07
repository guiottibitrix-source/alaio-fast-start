// Bitrix24 Helpdesk: public search, one domain per language. Used only to suggest technical reading.
const HOSTS = { en: 'helpdesk.bitrix24.com', de: 'helpdesk.bitrix24.de', es: 'helpdesk.bitrix24.es', pl: 'helpdesk.bitrix24.pl', 'pt-br': 'helpdesk.bitrix24.com.br' };
export const helpdeskHost = lang => HOSTS[String(lang || 'en').toLowerCase()] || HOSTS.en;
export const helpdeskHome = lang => `https://${helpdeskHost(lang)}/`;
const clean = s => s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const cache = new Map();
export async function helpdeskSearch(lang, query, { k = 3, fetchImpl = fetch } = {}) {
  const host = helpdeskHost(lang), key = host + '|' + query.toLowerCase().slice(0, 200), hit = cache.get(key);
  if (hit && Date.now() - hit.t < 10 * 60e3) return hit.v;
  try {
    const res = await fetchImpl(`https://${host}/search.php?q=${encodeURIComponent(query.slice(0, 200))}`, { signal: AbortSignal.timeout(8000), redirect: 'follow', headers: { 'user-agent': 'AlaioFastStart/1.0', accept: 'text/html' } });
    if (!res.ok) throw new Error('status ' + res.status);
    const html = await res.text(), out = [], seen = new Set();
    for (const m of html.matchAll(/<a[^>]+href="(?:https?:\/\/[^"/]+)?(\/open\/(\d+)\/)[^"]*"[^>]*>([\s\S]*?)<\/a>/g)) {
      const title = clean(m[3]); if (!title || seen.has(m[2])) continue; seen.add(m[2]); out.push({ title, url: `https://${host}${m[1]}` }); if (out.length >= k) break;
    }
    cache.set(key, { t: Date.now(), v: out }); if (cache.size > 300) cache.delete(cache.keys().next().value); return out;
  } catch { return []; }
}

// Plain text of one Helpdesk article (the part after the title), so the assistant can answer product questions from it.
const artCache = new Map();
export async function helpdeskArticle(url, { max = 1800, fetchImpl = fetch } = {}) {
  if (!/^https:\/\/helpdesk\.bitrix24\.[a-z.]+\/open\/\d+\//.test(url)) return '';
  const hit = artCache.get(url); if (hit && Date.now() - hit.t < 30 * 60e3) return hit.v;
  try {
    const res = await fetchImpl(url, { signal: AbortSignal.timeout(8000), redirect: 'follow', headers: { 'user-agent': 'AlaioFastStart/1.0', accept: 'text/html' } });
    if (!res.ok) throw new Error('status ' + res.status);
    let html = await res.text(); const i = html.search(/<h1[^>]*class="article-title"/); if (i < 0) return '';
    html = html.slice(i).replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, ' ');
    const v = clean(html.replace(/<\/(p|li|h\d|div|tr)>/gi, '. ')).replace(/(\. ){2,}/g, '. ').slice(0, max);
    artCache.set(url, { t: Date.now(), v }); if (artCache.size > 200) artCache.delete(artCache.keys().next().value); return v;
  } catch { return ''; }
}
