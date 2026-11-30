// Per-user progress store. File-backed JSON with atomic writes.
// Swap this module for the VibeCode appDb adapter later; keep get/set signatures.
import fs from 'node:fs/promises';
import path from 'node:path';

export function createFileStore(dir) {
  const file = path.join(dir, 'progress.json');
  let cache = null, chain = Promise.resolve();
  const load = async () => {
    if (cache) return cache;
    try { cache = JSON.parse(await fs.readFile(file, 'utf8')); } catch { cache = {}; }
    return cache;
  };
  const persist = async () => {
    await fs.mkdir(dir, { recursive: true });
    const tmp = file + '.tmp';
    await fs.writeFile(tmp, JSON.stringify(cache), { mode: 0o600 });
    await fs.rename(tmp, file);
  };
  return {
    async get(key) { return (await load())[key] ?? null; },
    // Serialised read-modify-write per process.
    update(key, fn) {
      const run = chain.then(async () => {
        const db = await load();
        db[key] = fn(db[key] ?? null);
        await persist();
        return db[key];
      });
      chain = run.catch(() => {});
      return run;
    }
  };
}
