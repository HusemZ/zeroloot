import { pickLanguage } from './i18n.js';

export const STORE_NAMES = { steam: 'Steam', epic: 'Epic Games', gog: 'GOG' };

// Until the user picks a language, the browser's own language is used.
export async function getSettings() {
  const { settings } = await chrome.storage.local.get('settings');
  return {
    language: pickLanguage(chrome.i18n.getUILanguage()),
    auto: true,
    notifications: true,
    steam: true,
    epic: true,
    gog: true,
    ...settings,
  };
}

// Nothing runs until the user has agreed on the welcome page.
export async function hasConsent() {
  return Boolean((await chrome.storage.local.get('consentAt')).consentAt);
}

export async function saveSetting(name, value) {
  const { settings } = await chrome.storage.local.get('settings');
  await chrome.storage.local.set({ settings: { ...settings, [name]: value } });
}
