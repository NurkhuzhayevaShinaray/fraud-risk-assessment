import type { Locale, Translator } from '../types.js';
import ru from './ru.js';
import kk from './kk.js';
const dictionaries = { ru, kk };
const storageKey = 'alayaq.uiLanguage';
export function getLocale(): Locale {
  try { const value = localStorage.getItem(storageKey); if (value === 'ru' || value === 'kk') return value; } catch {}
  return 'kk';
}
export function saveLocale(locale: Locale) {
  if (!Object.hasOwn(dictionaries, locale)) return;
  try { localStorage.setItem(storageKey, locale); } catch {}
}
export function translator(locale: Locale): Translator {
  const dictionary = dictionaries[locale] || kk;
  return key => Object.hasOwn(dictionary, key) ? (dictionary as Record<string, string>)[key] : key;
}
