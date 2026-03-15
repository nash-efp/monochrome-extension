const toggle = document.getElementById('toggleSwitch');
const status = document.getElementById('status');
const siteInput = document.getElementById('siteInput');
const addBtn = document.getElementById('addBtn');
const siteList = document.getElementById('site-list');
const errorMsg = document.getElementById('error-msg');

// --- トグル ---

chrome.storage.sync.get('enabled', (data) => {
  const enabled = data.enabled !== false;
  toggle.checked = enabled;
  status.textContent = enabled ? 'ON' : 'OFF';
});

toggle.addEventListener('change', () => {
  const enabled = toggle.checked;
  status.textContent = enabled ? 'ON' : 'OFF';
  chrome.storage.sync.set({ enabled }, () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, { enabled }).catch(() => {});
      }
    });
  });
});

// --- サイト管理 ---

function normalizeSite(input) {
  let s = input.trim().toLowerCase();
  // http(s):// や パス を除去
  s = s.replace(/^https?:\/\//i, '').replace(/\/.*$/, '');
  return s;
}

function isValidHostname(hostname) {
  return /^[a-z0-9][a-z0-9\-\.]*\.[a-z]{2,}$/.test(hostname);
}

function renderSites(sites) {
  siteList.innerHTML = '';
  sites.forEach((site) => {
    const li = document.createElement('li');
    li.textContent = site;

    const btn = document.createElement('button');
    btn.className = 'delete-btn';
    btn.textContent = '×';
    btn.title = '削除';
    btn.addEventListener('click', () => {
      chrome.storage.sync.get('sites', (data) => {
        const updated = (data.sites || []).filter((s) => s !== site);
        chrome.storage.sync.set({ sites: updated }, () => renderSites(updated));
      });
    });

    li.appendChild(btn);
    siteList.appendChild(li);
  });
}

chrome.storage.sync.get('sites', (data) => {
  renderSites(data.sites || []);
});

addBtn.addEventListener('click', addSite);
siteInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addSite();
});

function addSite() {
  errorMsg.textContent = '';
  const hostname = normalizeSite(siteInput.value);

  if (!hostname) return;

  if (!isValidHostname(hostname)) {
    errorMsg.textContent = '有効なドメインを入力してください';
    return;
  }

  chrome.storage.sync.get('sites', (data) => {
    const sites = data.sites || [];
    if (sites.includes(hostname)) {
      errorMsg.textContent = '既に登録されています';
      return;
    }
    const updated = [...sites, hostname];
    chrome.storage.sync.set({ sites: updated }, () => {
      siteInput.value = '';
      renderSites(updated);
    });
  });
}
