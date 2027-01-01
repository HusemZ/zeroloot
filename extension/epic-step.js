// Injected into every frame of an Epic product tab about once a second.
// Looks at the frame, performs at most one click, and returns a state name.
(() => {
  const memory = (globalThis.__freeGames ??= { clicks: {}, ordered: false });
  const visible = (el) => {
    const box = el.getBoundingClientRect();
    return box.width > 0 && box.height > 0 && getComputedStyle(el).visibility !== 'hidden';
  };
  const text = (el) => (el.innerText ?? '').trim().replace(/\s+/g, ' ');
  const button = (pattern) =>
    [...document.querySelectorAll('button')].find((b) => !b.disabled && visible(b) && pattern.test(text(b)));
  const click = (name, el) => {
    if (Date.now() - (memory.clicks[name] ?? 0) < 10_000) return;
    memory.clicks[name] = Date.now();
    el.click();
  };

  // 'zero' or 'paid' from the row labelled "Total", 'unknown' if there is none.
  const readTotal = () => {
    const label = [...document.querySelectorAll('body *')].find(
      (el) => !el.children.length && visible(el) && /^(order )?(total|toplam):?$/i.test(text(el)));
    for (let row = label?.parentElement, i = 0; row && i < 3; row = row.parentElement, i++) {
      const amounts = text(row).match(/\d[\d.,]*/g);
      if (amounts) return amounts.some((amount) => /[1-9]/.test(amount)) ? 'paid' : 'zero';
    }
    return 'unknown';
  };

  const body = document.body?.innerText ?? '';
  if (/thanks for your order|it[’']s all yours/i.test(body)) return 'claimed';

  const captcha = [...document.querySelectorAll('iframe[src*="captcha"]')].some((frame) => {
    const box = frame.getBoundingClientRect();
    return visible(frame) && box.height > 200 && box.width > 200 && box.top >= 0 && box.top < innerHeight;
  });
  if (captcha) return 'captcha';

  // Checkout frame. Free games get "Add to library", a button that paid orders
  // do not have, and may show no total. "Place Order" needs a total of zero.
  const isCheckout = window !== window.top;
  const addToLibrary = isCheckout && button(/^(add to library|kütüphaneye ekle)$/i);
  const order = addToLibrary || (isCheckout && button(/^(place order|sipariş ver)$/i));
  if (order) {
    if (memory.ordered) return 'ordered';
    memory.firstSeen ??= Date.now();
    const total = readTotal();
    const isFree = total === 'zero' || (addToLibrary && total === 'unknown');
    if (!isFree) return Date.now() - memory.firstSeen > 15_000 ? 'not-free' : 'waiting';
    memory.ordered = true;
    order.click();
    return 'ordered';
  }
  if (memory.ordered) {
    // EU accounts confirm giving up the right of withdrawal.
    const accept = button(/^(i accept|i agree|kabul ediyorum)$/i);
    if (accept) click('accept', accept);
    return 'ordered';
  }
  if (/unavailable in your region/i.test(body)) return 'region';
  if (window !== window.top) return 'waiting';

  // Product page.
  const lasts = (name, active, ms) => {
    if (!active) delete memory[name];
    else memory[name] ??= Date.now();
    return active && Date.now() - memory[name] > ms;
  };
  // Epic's security page often clears by itself, so give it a moment.
  if (lasts('securityPage', /one more step|son bir adım/i.test(body), 15_000)) return 'captcha';
  if (location.pathname.startsWith('/id/login')) return 'login';
  const signedOut = document.querySelector('egs-navigation')?.getAttribute('isloggedin') === 'false';
  if (lasts('signedOut', signedOut, 4_000)) return 'login';
  if (signedOut) return 'waiting';

  // Age gate and "device not supported" both use this button.
  const proceed = button(/^(continue|yes, buy now)$/i);
  if (proceed) {
    click('continue', proceed);
    return 'waiting';
  }

  // Since the late 2026 redesign the main button has no id of its own: it is the
  // first unlabelled button in the sidebar. The older markup is still accepted.
  const cta = document.querySelector('button[data-testid="purchase-cta-button"]')
    ?? document.querySelector('section[class*="_sidebar_"] button:not([aria-label])');
  const checkout = document.querySelector('#webPurchaseContainer iframe, iframe[src*="/checkout?"]');
  const label = cta ? text(cta).toLowerCase() : '';
  if (label === 'in library') return 'owned';
  if (label === 'requires base game') return 'base-game';
  // Paid offers say "Buy Now"; only an exact "Get" is ever clicked.
  if (label === 'get' && !cta.disabled && !checkout) click('get', cta);
  return 'waiting';
})();
