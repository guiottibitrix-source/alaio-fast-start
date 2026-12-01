// Thin client for the VibeCode AI router (OpenAI-compatible). The key stays on the server.
const API = 'https://vibecode.bitrix24.com';
export function createAi({ key, model = 'bitrix/bitrixgpt-5.5', fetchImpl = fetch }) {
  const call = async (path, body, ms = 60000) => {
    const res = await fetchImpl(API + path, { method: 'POST', headers: { 'X-Api-Key': key, 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(ms), redirect: 'error' });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error('ai_error'), { status: res.status, code: data?.error?.code || data?.error?.type || String(res.status) });
    return data;
  };
  return {
    configured: !!key,
    async embed(texts) {                       // unit-length vectors, 512 dimensions, 4 decimals
      const d = await call('/v1/embeddings', { model: 'bitrix/embeddings', input: texts, dimensions: 512 }, 60000);
      return d.data.sort((a, b) => a.index - b.index).map(x => x.embedding.map(v => Math.round(v * 1e4) / 1e4));
    },
    async chatJson(messages, schema, { max_tokens = 900, temperature = 0.2 } = {}) {
      const d = await call('/v1/chat/completions', { model, messages, temperature, max_tokens, response_format: { type: 'json_schema', json_schema: { name: 'answer', strict: true, schema } } });
      const txt = d.choices?.[0]?.message?.content; return JSON.parse(txt);
    }
  };
}
