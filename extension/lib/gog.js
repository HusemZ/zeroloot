import { fetchOk } from './browser.js';

const STORE = 'https://www.gog.com';

const decode = (text) => text
  .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
  .replace(/&quot;/g, '"').replace(/&amp;/g, '&');

// GOG runs one giveaway at a time, shown as a banner on the home page.
export function parseHome(html) {
  const start = html.indexOf('id="giveaway"');
  if (start < 0) return [];
  const banner = html.slice(start, start + 10_000);
  const url = banner.match(/href="(https:\/\/www\.gog\.com\/[^"]*game\/([^"/?]+))"/);
  const title = banner.match(/alt="([^"]+?) giveaway"/)?.[1];
  if (!url || !title) return [];
  return [{
    key: `gog:${url[2]}`,
    store: 'gog',
    title: decode(title),
    image: banner.match(/https:\/\/images\.gog-statics\.com\/\w+_giveaway_465w\.jpg/)?.[0],
    url: url[1],
  }];
}

export async function findGames() {
  return parseHome(await (await fetchOk(`${STORE}/en`)).text());
}

// The endpoint behind the banner's button. It answers {} on success.
export async function claim() {
  const response = await fetch(`${STORE}/giveaway/claim`, { credentials: 'include', cache: 'no-store' });
  const { message } = await response.json().catch(() => ({ message: `HTTP ${response.status}` }));
  if (message === 'Unauthorized') return { status: 'login' };
  if (message === 'Already claimed') return { status: 'owned' };
  if (message === 'Giveaway has ended') return { status: 'skipped', reason: 'ended' };
  if (response.ok && !message) return { status: 'claimed' };
  return { status: 'manual', reason: 'error', info: message ?? `HTTP ${response.status}` };
}
