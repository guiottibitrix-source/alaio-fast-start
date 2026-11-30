// Supported UI/content languages. `rtl` flips layout direction.
export const LANGS = {
  en: { name: 'English' }, fr: { name: 'Français' }, es: { name: 'Español' },
  'pt-BR': { name: 'Português (Brasil)' }, it: { name: 'Italiano' }, pl: { name: 'Polski' },
  de: { name: 'Deutsch' }, ar: { name: 'العربية', rtl: true }, tr: { name: 'Türkçe' },
  id: { name: 'Bahasa Indonesia' }, zh: { name: '中文' }, ja: { name: '日本語' }, sr: { name: 'Srpski' }
};
export const DEFAULT_LANG = 'en';
export function pickLang(requested) {
  if (!requested) return DEFAULT_LANG;
  if (LANGS[requested]) return requested;
  const base = String(requested).split(/[-_]/)[0].toLowerCase();
  if (base === 'pt') return 'pt-BR';
  return LANGS[base] ? base : DEFAULT_LANG;
}
