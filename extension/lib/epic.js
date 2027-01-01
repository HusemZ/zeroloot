import { closeTab, fetchOk, openBackgroundTab, sleep } from './browser.js';

const STORE = 'https://store.epicgames.com/en-US';
const PROMOTIONS = 'https://store-site-backend-static.ak.epicgames.com/freeGamesPromotions';

const TIMEOUT_MS = 90_000;

export function parsePromotions(json, now = Date.now()) {
  // The originals are several thousand pixels wide.
  const thumbnail = (image) => image && `${image.url}?w=320&h=180&resize=1`;
  return json.data.Catalog.searchStore.elements.flatMap((item) => {
    const offer = (item.promotions?.promotionalOffers ?? [])
      .flatMap((group) => group.promotionalOffers)
      .find((o) =>
        o.discountSetting.discountPercentage === 0 &&
        Date.parse(o.startDate) <= now && now < Date.parse(o.endDate));
    if (!offer || item.price?.totalPrice?.discountPrice !== 0) return [];

    const slug = (
      item.offerMappings?.[0]?.pageSlug ??
      item.catalogNs?.mappings?.[0]?.pageSlug ??
      item.productSlug ?? ''
    ).replace(/\/home$/, '');
    const isBundle = item.categories?.some((category) => category.path === 'bundles');
    const images = item.keyImages ?? [];
    return [{
      key: `epic:${item.namespace}:${item.id}`,
      store: 'epic',
      title: item.title,
      image: thumbnail(images.find((i) => i.type === 'OfferImageWide') ?? images[0]),
      url: slug ? `${STORE}/${isBundle ? 'bundles' : 'p'}/${slug}` : `${STORE}/free-games`,
      hasPage: Boolean(slug),
      endsAt: offer.endDate,
    }];
  });
}

// Giveaways differ by country, and Epic's own host reports the visitor's.
async function getCountry() {
  const trace = await fetchOk('https://store.epicgames.com/cdn-cgi/trace').then((r) => r.text()).catch(() => '');
  return trace.match(/^loc=([A-Z]{2})$/m)?.[1] ?? 'US';
}

export async function findGames() {
  const country = await getCountry();
  const query = new URLSearchParams({ locale: 'en-US', country, allowCountries: country });
  return parsePromotions(await (await fetchOk(`${PROMOTIONS}?${query}`)).json());
}

const FINAL = {
  login: { status: 'login' },
  owned: { status: 'owned' },
  claimed: { status: 'claimed' },
  captcha: { status: 'manual', reason: 'captcha' },
  'not-free': { status: 'manual', reason: 'notFree' },
  'base-game': { status: 'skipped', reason: 'baseGame' },
  region: { status: 'skipped', reason: 'region' },
};

export async function claim(game) {
  if (!game.hasPage) return { status: 'manual', reason: 'noPage' };

  const tabId = await openBackgroundTab(game.url);
  try {
    return await completeInTab(tabId);
  } finally {
    await closeTab(tabId);
  }
}

async function completeInTab(tabId) {
  const deadline = Date.now() + TIMEOUT_MS;
  let ordered = false;
  while (Date.now() < deadline) {
    // Runs in every frame: the checkout is an iframe on the product page.
    let frames = [];
    try {
      frames = await chrome.scripting
        .executeScript({ target: { tabId, allFrames: true }, files: ['epic-step.js'] });
    } catch (error) {
      // Navigating frames reject briefly; a closed tab will not recover.
      if (/No tab with id/.test(error.message)) return { status: 'manual', reason: 'tabClosed' };
    }
    const states = frames.map((frame) => frame.result);
    if (states.includes('ordered')) ordered = true;

    const state = Object.keys(FINAL).find((name) => states.includes(name));
    if (state) {
      return state === 'owned' && ordered ? FINAL.claimed : FINAL[state];
    }
    await sleep(1500);
  }
  return {
    status: 'manual',
    reason: ordered ? 'unconfirmed' : 'stuck',
  };
}
