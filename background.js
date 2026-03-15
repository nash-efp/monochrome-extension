const DEFAULT_SITES = ['x.com', 'twitter.com', 'youtube.com'];

// インストール時にデフォルトサイトを保存
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.get(['sites', 'enabled'], (data) => {
    if (!data.sites) {
      chrome.storage.sync.set({ sites: DEFAULT_SITES });
    }
    if (data.enabled === undefined) {
      chrome.storage.sync.set({ enabled: true });
    }
  });
});

// タブ読み込み時に対象サイトならcontent.jsを注入
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status !== 'loading' || !tab.url) return;

  let url;
  try {
    url = new URL(tab.url);
  } catch {
    return;
  }

  chrome.storage.sync.get(['enabled', 'sites'], (data) => {
    const sites = data.sites || DEFAULT_SITES;
    const matches = sites.some((site) => {
      const hostname = url.hostname;
      return hostname === site || hostname.endsWith('.' + site);
    });
    if (matches) {
      chrome.scripting.executeScript({
        target: { tabId },
        files: ['content.js'],
      });
    }
  });
});
