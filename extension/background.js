import * as steam from './lib/steam.js';
import * as epic from './lib/epic.js';
import * as gog from './lib/gog.js';
import { translator } from './lib/i18n.js';
import { getSettings, hasConsent, STORE_NAMES } from './lib/settings.js';

const STORES = { steam, epic, gog };
const DONE = ['claimed', 'owned'];
const CHECK_EVERY_MIN = 6 * 60;
const RETRY_AFTER_MS = 20 * 60 * 60 * 1000;
const LOGIN_REMINDER_MS = 24 * 60 * 60 * 1000;

let running = null;

const load = () => chrome.storage.local.get({ games: {}, stores: {} });

// Takes a callback so the text uses the language selected at that moment.
async function notify(id, write) {
  const { language, notifications } = await getSettings();
  if (!notifications) return;
  const [title, message] = write(translator(language));
  await chrome.notifications.create(id, { type: 'basic', iconUrl: 'icons/128.png', title, message });
}

// Avoids reopening tabs at every check for a game that did not go through.
function shouldTry(previous, force) {
  if (DONE.includes(previous?.status)) return false;
  if (!['manual', 'skipped'].includes(previous?.status)) return true;
  return force || Date.now() - previous.at > RETRY_AFTER_MS;
}

async function checkStore(name, force) {
  const { games, stores } = await load();
  const state = { ...stores[name], error: null, login: false };
  const save = () => chrome.storage.local.set({ games, stores: { ...stores, [name]: state } });

  try {
    const found = await STORES[name].findGames();
    const active = new Set(found.map((game) => game.key));
    for (const [key, game] of Object.entries(games)) {
      if (game.store === name && !active.has(key) && !DONE.includes(game.status)) delete games[key];
    }

    for (const game of found) {
      const previous = games[game.key];
      if (!shouldTry(previous, force)) continue;
      if (state.login) {
        games[game.key] = { ...game, status: 'login', at: Date.now() };
        continue;
      }

      const result = await STORES[name].claim(game)
        .catch((error) => ({ status: 'manual', reason: 'error', info: error.message }));
      games[game.key] = { ...game, ...result, at: Date.now() };
      if (result.status === 'login') state.login = true;
      if (result.status === 'claimed') {
        await notify(game.key, (t) => [t('notifyClaimed', STORE_NAMES[name]), game.title]);
      }
      if (result.status === 'manual') {
        await notify(game.key, (t) => [
          t('notifyManual', STORE_NAMES[name]),
          t('notifyManualText', game.title, t(result.reason, result.info)),
        ]);
      }
      await save();
    }
  } catch (error) {
    state.error = error.message;
  }

  if (state.login && Date.now() - (state.remindedAt ?? 0) > LOGIN_REMINDER_MS) {
    state.remindedAt = Date.now();
    await notify(`login:${name}`, (t) => [t('notifyLogin', STORE_NAMES[name]), t('notifyLoginText')]);
  }
  await save();
}

function check(force = false) {
  running ??= (async () => {
    try {
      if (!await hasConsent()) return;
      await chrome.storage.session.set({ running: true });
      const settings = await getSettings();
      for (const name of Object.keys(STORES)) {
        if (settings[name]) await checkStore(name, force);
      }
      await chrome.storage.local.set({ lastCheck: Date.now() });
    } finally {
      await chrome.storage.session.set({ running: false });
      running = null;
    }
  })();
  return running;
}

async function openGame(key) {
  const { games } = await load();
  if (games[key]) await chrome.tabs.create({ url: games[key].url });
}

// A service worker stopped mid-check would leave this set.
chrome.storage.session.set({ running: false });

chrome.runtime.onInstalled.addListener(async () => {
  chrome.alarms.create('check', { delayInMinutes: 0.5, periodInMinutes: CHECK_EVERY_MIN });
  if (!await hasConsent()) await chrome.tabs.create({ url: 'welcome.html' });
});
chrome.runtime.onStartup.addListener(() => {
  chrome.alarms.create('check', { delayInMinutes: 1, periodInMinutes: CHECK_EVERY_MIN });
});
chrome.alarms.onAlarm.addListener(async () => {
  if ((await getSettings()).auto) check();
});

chrome.runtime.onMessage.addListener((message, _sender, reply) => {
  const work = message.type === 'check' ? check(true) : openGame(message.key);
  work.then(() => reply(true), () => reply(false));
  return true;
});

chrome.notifications.onClicked.addListener((id) => {
  chrome.notifications.clear(id);
  if (id === 'login:steam') chrome.tabs.create({ url: 'https://store.steampowered.com/login/' });
  else if (id === 'login:epic') chrome.tabs.create({ url: 'https://store.epicgames.com/en-US/free-games' });
  else if (id === 'login:gog') chrome.tabs.create({ url: 'https://www.gog.com/en' });
  else openGame(id);
});
