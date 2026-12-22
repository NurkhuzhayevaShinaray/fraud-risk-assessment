import ru from './ru.js';
import kk from './kk.js';
const dictionaries = { ru, kk };
const storageKey = 'alayaq.uiLanguage';
export function getLocale() {
  try { const value = localStorage.getItem(storageKey); if (Object.hasOwn(dictionaries, value)) return value; } catch {}
  return 'kk';
}
export function saveLocale(locale) {
  if (!Object.hasOwn(dictionaries, locale)) return;
  try { localStorage.setItem(storageKey, locale); } catch {}
}
export function translator(locale) {
  const dictionary = dictionaries[locale] || kk;
  return key => dictionary[key] ?? key;
}
