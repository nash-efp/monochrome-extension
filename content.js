function applyFilter(enabled) {
  document.documentElement.style.filter = enabled ? 'grayscale(100%)' : '';
}

// 初期状態を取得して適用
chrome.storage.sync.get('enabled', (data) => {
  const enabled = data.enabled !== false; // デフォルトON
  applyFilter(enabled);
});

// ポップアップからのメッセージを受信
chrome.runtime.onMessage.addListener((message) => {
  if (typeof message.enabled === 'boolean') {
    applyFilter(message.enabled);
  }
});
