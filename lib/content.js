// Content loader: content/<lang>/*.json with fallback to English.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_LANG } from './langs.js';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'content');
const cache = new Map();
function read(lang, name) {
  const k = lang + '/' + name;
  if (cache.has(k)) return cache.get(k);
  let v = null;
  try { v = JSON.parse(fs.readFileSync(path.join(root, lang, name), 'utf8')); } catch {}
  cache.set(k, v); return v;
}
export const loadLessons = lang => read(lang, 'lessons.json') ?? read(DEFAULT_LANG, 'lessons.json') ?? [];
export const loadUiData = lang => read(lang, 'ui-data.json') ?? read(DEFAULT_LANG, 'ui-data.json') ?? {};
export const loadPlaybook = lang => read(lang, 'playbook.json') ?? read(DEFAULT_LANG, 'playbook.json') ?? null;
export const loadPartners = lang => read(lang, 'partners.json') ?? read(DEFAULT_LANG, 'partners.json') ?? [];
export const loadShared = () => JSON.parse(fs.readFileSync(path.join(root, 'shared.json'), 'utf8'));
export function loadStrings(lang) {
  const en = read(DEFAULT_LANG, 'strings.json') ?? {};
  return lang === DEFAULT_LANG ? en : { ...en, ...(read(lang, 'strings.json') ?? {}) };
}
export const loadQuiz = () => read(DEFAULT_LANG, 'quiz.json') ?? { questions: [], topics: {} };
