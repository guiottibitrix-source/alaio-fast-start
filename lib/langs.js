// Supported UI/content languages. `rtl` flips layout direction.
export const LANGS = {
  en: { name: 'English' }, de: { name: 'Deutsch' }, es: { name: 'Español' },
  'pt-BR': { name: 'Português (Brasil)' }, pl: { name: 'Polski' }
};
export const DEFAULT_LANG = 'en';
export function pickLang(requested) {
  if (!requested) return DEFAULT_LANG;
  if (LANGS[requested]) return requested;
  const base = String(requested).split(/[-_]/)[0].toLowerCase();
  if (base === 'pt') return 'pt-BR';
  return LANGS[base] ? base : DEFAULT_LANG;
}
