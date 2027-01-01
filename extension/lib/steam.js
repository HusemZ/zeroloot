import { fetchOk, sleep } from './browser.js';

const STORE = 'https://store.steampowered.com';
const SEARCH = `${STORE}/search/results/?query&start=0&count=100&maxprice=free&specials=1&infinite=1`;

// Only 100%-off items are "free to keep". Free weekends and free-to-play games
// never carry a 100% discount, so they are left out here.
export function parseSearch(html) {
  return html.split('<a href="').slice(1).flatMap((row) => {
    const appid = row.match(/data-ds-appid="(\d+)"/)?.[1];
    const isFree = /data-price-final="0"/.test(row) && /data-discount="100"/.test(row);
    if (!appid || !isFree) return [];
    return [{ key: `steam:${appid}`, store: 'steam', appid: Number(appid), url: `${STORE}/app/${appid}/` }];
  });
}

export function parseDetails(data) {
  const subs = (data.package_groups ?? []).flatMap((group) => group.subs);
  const free = subs.find((sub) => sub.is_free_license && sub.price_in_cents_with_discount === 0);
  return {
    title: data.name,
    image: data.header_image,
    subid: free?.packageid,
    baseAppid: data.type === 'dlc' && data.fullgame ? Number(data.fullgame.appid) : undefined,
    baseName: data.fullgame?.name,
  };
}

const getOwned = async () => {
  const data = await (await fetchOk(`${STORE}/dynamicstore/userdata/?t=${Date.now()}`)).json();
  return { apps: new Set(data.rgOwnedApps), packages: new Set(data.rgOwnedPackages) };
};

export async function findGames() {
  const { results_html: html } = await (await fetchOk(SEARCH)).json();
  const games = [];
  for (const game of parseSearch(html)) {
    const body = await (await fetchOk(`${STORE}/api/appdetails?appids=${game.appid}`)).json();
    const entry = body?.[game.appid];
    // Not available in this account's region.
    if (!entry?.success) continue;
    games.push({ ...game, ...parseDetails(entry.data) });
  }
  return games;
}

// Same request as the "Add to Account" button on the store page.
async function submitLicense(subid, sessionId) {
  const body = new FormData();
  body.set('action', 'add_to_cart');
  body.set('sessionid', sessionId);
  body.set('subid', String(subid));
  const response = await fetch(`${STORE}/freelicense/addfreelicense/`, {
    method: 'POST', body, credentials: 'include',
  });
  return response.status;
}

export async function claim(game) {
  const home = await (await fetchOk(`${STORE}/about/`)).text();
  const account = home.match(/g_AccountID\s*=\s*(\d+)/)?.[1];
  const sessionId = home.match(/g_sessionID\s*=\s*"([^"]+)"/)?.[1];
  if (account === undefined || !sessionId) return { status: 'manual', reason: 'steamSession' };
  if (account === '0') return { status: 'login' };

  const owned = await getOwned();
  if (owned.apps.has(game.appid) || owned.packages.has(game.subid)) return { status: 'owned' };
  if (!game.subid) return { status: 'manual', reason: 'noPackage' };

  const httpStatus = await submitLicense(game.subid, sessionId);
  for (let i = 0; i < 3; i++) {
    await sleep(2000);
    const now = await getOwned();
    if (now.apps.has(game.appid) || now.packages.has(game.subid)) return { status: 'claimed' };
  }
  // Some items listed as DLC work without the base game, so this is only
  // reported after Steam has actually declined the request.
  if (game.baseAppid && !owned.apps.has(game.baseAppid)) {
    return { status: 'skipped', reason: 'steamBaseGame', info: game.baseName };
  }
  return { status: 'manual', reason: 'steamUnconfirmed', info: httpStatus };
}
