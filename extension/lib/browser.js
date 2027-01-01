export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function fetchOk(url) {
  const response = await fetch(url, { credentials: 'include', cache: 'no-store' });
  if (!response.ok) throw new Error(`${new URL(url).hostname}: HTTP ${response.status}`);
  return response;
}

export async function openBackgroundTab(url) {
  const tab = await chrome.tabs.create({ url, active: false });
  for (let i = 0; i < 45; i++) {
    await sleep(1000);
    if ((await chrome.tabs.get(tab.id)).status === 'complete') break;
  }
  return tab.id;
}

export const closeTab = (tabId) => chrome.tabs.remove(tabId).catch(() => {});
