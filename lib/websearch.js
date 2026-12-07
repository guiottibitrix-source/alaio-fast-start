// Web search for the assistant, scoped to Bitrix24 / Alaio topics.
// Uses the Brave Search API when WEB_SEARCH_KEY is set (free tier is enough). Without a key it returns [],
// and the app still offers ready-made search links (see searchLinks) so the learner can keep looking.
const cache = new Map();
const text = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
export function createWebSearch({ key = '', fetchImpl = fetch } = {}) {
  const search = async (query, { k = 3, lang = 'en' } = {}) => {
    if (!key) return [];
    const q = `Bitrix24 ${query}`.slice(0, 200), ck = lang + '|' + q.toLowerCase(), hit = cache.get(ck);
    if (hit && Date.now() - hit.t < 10 * 60e3) return hit.v;
    try {
      const res = await fetchImpl(`https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(q)}&count=10&safesearch=moderate&search_lang=${encodeURIComponent(lang.slice(0, 2))}`, { signal: AbortSignal.timeout(8000), headers: { accept: 'application/json', 'X-Subscription-Token': key } });
      if (!res.ok) throw new Error('status ' + res.status);
      const d = await res.json(), out = [];
      for (const r of d?.web?.results || []) {
        if (!/^https:\/\//.test(r.url || '')) continue;
        if (!/bitrix|alaio/i.test(`${r.title} ${r.description} ${r.url}`)) continue;     // keep it on topic
        out.push({ title: text(r.title).slice(0, 140), url: r.url, snippet: text(r.description).slice(0, 220) }); if (out.length >= k) break;
      }
      cache.set(ck, { t: Date.now(), v: out }); if (cache.size > 300) cache.delete(cache.keys().next().value); return out;
    } catch { return []; }
  };
  return { configured: !!key, search };
}
// Always-available search links (no API): YouTube and the open web, already scoped to the product.
export const searchLinks = (query, label = {}) => [
  { title: label.youtube || 'YouTube', url: `https://www.youtube.com/results?search_query=${encodeURIComponent('Bitrix24 ' + query)}` },
  { title: label.web || 'Web', url: `https://www.google.com/search?q=${encodeURIComponent('Bitrix24 ' + query)}` }
];
