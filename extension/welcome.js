import { LANGUAGES, translator } from './lib/i18n.js';
import { getSettings, hasConsent, saveSetting } from './lib/settings.js';

const $ = (id) => document.getElementById(id);

async function render() {
  const { language } = await getSettings();
  const consent = await hasConsent();
  const t = translator(language);
  document.documentElement.lang = language;
  for (const el of document.querySelectorAll('[data-text]')) el.textContent = t(el.dataset.text);
  for (const el of document.querySelectorAll('[data-label]')) el.ariaLabel = t(el.dataset.label);
  $('language').value = language;
  $('accept').hidden = consent;
  $('done').hidden = !consent;
}

$('language').append(...Object.entries(LANGUAGES).map(([code, name]) => new Option(name, code)));
$('language').onchange = async () => {
  await saveSetting('language', $('language').value);
  await render();
};
$('accept').onclick = async () => {
  await chrome.storage.local.set({ consentAt: Date.now() });
  chrome.runtime.sendMessage({ type: 'check' });
  await render();
};
render();
