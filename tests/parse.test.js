import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDetails, parseSearch } from '../extension/lib/steam.js';
import { parsePromotions } from '../extension/lib/epic.js';
import { parseHome } from '../extension/lib/gog.js';

const row = (id, price, discount) =>
  `<a href="x" data-ds-appid="${id}"><div data-price-final="${price}" data-discount="${discount}"></div></a>`;

test('Steam: only 100% discounts count', () => {
  const games = parseSearch(row(1, 299, 80) + row(2, 0, 100) + row(3, 0, 0));
  assert.deepEqual(games.map((g) => g.appid), [2]);
});

test('Steam: picks the free package, never the paid one', () => {
  const paid = { packageid: 10, is_free_license: false, price_in_cents_with_discount: 399 };
  const free = { packageid: 11, is_free_license: true, price_in_cents_with_discount: 0 };
  assert.equal(parseDetails({ name: 'A', package_groups: [{ subs: [paid, free] }] }).subid, 11);
  assert.equal(parseDetails({ name: 'A', package_groups: [{ subs: [paid] }] }).subid, undefined);
});

const NOW = Date.parse('2027-01-02T00:00:00Z');
const item = (over = {}, offer = {}) => ({
  title: 'Game', id: 'i', namespace: 'n', productSlug: 'game/home',
  price: { totalPrice: { discountPrice: 0 } },
  promotions: { promotionalOffers: [{ promotionalOffers: [{
    startDate: '2027-01-01T00:00:00Z', endDate: '2027-01-08T00:00:00Z',
    discountSetting: { discountPercentage: 0 }, ...offer }] }] },
  ...over,
});
const parse = (...elements) => parsePromotions({ data: { Catalog: { searchStore: { elements } } } }, NOW);

test('Epic: active giveaway gets a product URL', () => {
  assert.equal(parse(item())[0].url, 'https://store.epicgames.com/en-US/p/game');
  assert.equal(parse(item({ offerMappings: [{ pageSlug: 'game-ab12' }] }))[0].url,
    'https://store.epicgames.com/en-US/p/game-ab12');
});

test('Epic: ignores upcoming, expired, discounted and paid items', () => {
  assert.equal(parse(
    item({ promotions: null }),
    item({}, { startDate: '2027-01-05T00:00:00Z' }),
    item({}, { endDate: '2027-01-01T12:00:00Z' }),
    item({}, { discountSetting: { discountPercentage: 50 } }),
    item({ price: { totalPrice: { discountPrice: 500 } } }),
  ).length, 0);
});

test('GOG: reads the giveaway banner, and nothing when there is none', () => {
  const image = 'https://images.gog-statics.com/ab12_giveaway_465w.jpg';
  const [game] = parseHome(`<div id="giveaway"><a href="https://www.gog.com/en/game/annas_quest"></a>
    <source srcset="${image}, x 2x"><img alt="Anna&#39;s Quest giveaway"></div>`);
  assert.deepEqual(game, {
    key: 'gog:annas_quest', store: 'gog', title: "Anna's Quest", image,
    url: 'https://www.gog.com/en/game/annas_quest',
  });
  assert.deepEqual(parseHome('<style>.giveaway{}</style>'), []);
});
