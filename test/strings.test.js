import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { LANGS } from '../lib/langs.js';

const read = l => { try { return JSON.parse(fs.readFileSync(`content/${l}/strings.json`, 'utf8')); } catch { return {}; } };
const ph = s => (s.match(/\{[a-zA-Z]+\}/g) || []).sort().join();
const en = read('en');

test('every supported language has known keys and the same {placeholders} as English', () => {
  for (const lang of Object.keys(LANGS)) {
    const d = read(lang);
    for (const [k, v] of Object.entries(d)) {
      assert.ok(k in en, `${lang}: unknown key ${k}`);
      assert.equal(ph(v), ph(en[k]), `${lang}.${k}: placeholders differ`);
    }
  }
});
test('DE, ES, PL and PT-BR cover nearly all English UI strings', () => {
  for (const lang of ['de', 'es', 'pl', 'pt-BR']) {
    const missing = Object.keys(en).filter(k => !(k in read(lang)));
    assert.ok(missing.length <= 12, `${lang}: ${missing.length} untranslated: ${missing.join(',')}`);
  }
});
