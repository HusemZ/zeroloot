import { LANGUAGES, translator } from './lib/i18n.js';
import { getSettings, hasConsent, saveSetting, STORE_NAMES } from './lib/settings.js';

const TONES = { claimed: 'good', owned: 'good', manual: 'warn', login: 'warn' };
const STATUSES = ['claimed', 'owned', 'manual', 'login', 'skipped'];
const $ = (id) => document.getElementById(id);

function gameRow(key, game, t) {
  const row = document.createElement('li');
  const open = document.createElement('button');
  const cover = document.createElement(game.image ? 'img' : 'span');
  cover.className = 'cover';
  if (game.image) Object.assign(cover, { src: game.image, alt: '' });
  const info = document.createElement('div');
  info.className = 'info';
  const title = document.createElement('strong');
  title.textContent = game.title;
  const line = document.createElement('p');
  const status = document.createElement('span');
  status.className = TONES[game.status] ?? '';
  status.textContent = t(STATUSES.includes(game.status) ? game.status : 'pending');
  line.append(`${STORE_NAMES[game.store]} · `, status);
  info.append(title, line);
  if (game.reason) {
    const reason = document.createElement('p');
    reason.textContent = t(game.reason, game.info);
    info.append(reason);
  }
  open.append(cover, info);
  open.onclick = () => chrome.runtime.sendMessage({ type: 'open', key });
  row.append(open);
  return row;
}

async function render() {
  const settings = await getSettings();
  const { games, stores, lastCheck } = await chrome.storage.local.get({ games: {}, stores: {}, lastCheck: null });
  const { running } = await chrome.storage.session.get('running');
  const consent = await hasConsent();
  const t = translator(settings.language);

  document.documentElement.lang = settings.language;
  for (const el of document.querySelectorAll('[data-text]')) el.textContent = t(el.dataset.text);
  for (const el of document.querySelectorAll('[data-label]')) el.title = el.ariaLabel = t(el.dataset.label);

  $('setup').hidden = consent;
  $('check').hidden = !consent;
  $('check').disabled = Boolean(running);
  $('check').querySelector('span').textContent = t(running ? 'checking' : 'check');
  $('last').textContent = lastCheck
    ? t('lastCheck', new Date(lastCheck).toLocaleString(settings.language, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }))
    : t('neverChecked');

  $('messages').replaceChildren(...Object.entries(stores).flatMap(([name, state]) => {
    const message = state.error ? t('storeError', STORE_NAMES[name], state.error)
      : state.login ? t('storeLogin', STORE_NAMES[name]) : null;
    if (!message || !settings[name]) return [];
    const line = document.createElement('p');
    line.textContent = message;
    return [line];
  }));

  const rows = Object.entries(games).sort(([, a], [, b]) => b.at - a.at);
  $('games').replaceChildren(...rows.map(([key, game]) => gameRow(key, game, t)));
  $('empty').hidden = rows.length > 0 || !consent;

  $('language').value = settings.language;
  for (const box of document.querySelectorAll('[data-setting]')) box.checked = settings[box.dataset.setting];
}

function showSettings(visible) {
  $('settings').hidden = !visible;
  $('home').hidden = visible;
  $(visible ? 'close-settings' : 'open-settings').focus({ focusVisible: false });
}

$('language').append(...Object.entries(LANGUAGES).map(([code, name]) => new Option(name, code)));
$('language').onchange = () => saveSetting('language', $('language').value);
for (const box of document.querySelectorAll('[data-setting]')) {
  box.onchange = () => saveSetting(box.dataset.setting, box.checked);
}
$('open-settings').onclick = () => showSettings(true);
$('close-settings').onclick = () => showSettings(false);
$('open-welcome').onclick = () => chrome.tabs.create({ url: 'welcome.html' });
$('check').onclick = () => chrome.runtime.sendMessage({ type: 'check' });
chrome.storage.onChanged.addListener(render);
render();
