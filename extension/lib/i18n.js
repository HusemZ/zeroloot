import * as en from './languages/en.js';
import * as de from './languages/de.js';
import * as es from './languages/es.js';
import * as fr from './languages/fr.js';
import * as it from './languages/it.js';
import * as pl from './languages/pl.js';
import * as pt from './languages/pt.js';
import * as tr from './languages/tr.js';
import * as ru from './languages/ru.js';
import * as ja from './languages/ja.js';
import * as ko from './languages/ko.js';
import * as zh from './languages/zh.js';

// chrome.i18n always follows the browser, so it cannot offer a language setting.
// It is only used for the manifest; everything else is translated here.
const ALL = { en, de, es, fr, it, pl, pt, tr, ru, ja, ko, zh };
const mapAll = (pick) => Object.fromEntries(Object.entries(ALL).map(([code, file]) => [code, pick(file)]));

export const LANGUAGES = mapAll((file) => file.name);
export const MESSAGES = mapAll((file) => file.messages);

export function pickLanguage(browserLanguage) {
  const code = browserLanguage.split('-')[0].toLowerCase();
  return code in MESSAGES ? code : 'en';
}

export const translator = (language) => (key, ...values) =>
  MESSAGES[language][key].replace(/\{(\d)\}/g, (_, index) => values[index]);
