const displayUrl = chrome.runtime.getURL('display/index.html');
const toggleEl  = document.getElementById('toggle');
const statusEl  = document.getElementById('status');

function applyStatus(enabled) {
  statusEl.textContent = enabled ? 'Buttons visible on all images' : 'Buttons hidden';
  statusEl.className   = 'status-text ' + (enabled ? 'on' : 'off');
}

// Load saved state
chrome.storage.local.get(['liveEnabled'], ({ liveEnabled }) => {
  const enabled = liveEnabled !== false; // default ON
  toggleEl.checked = enabled;
  applyStatus(enabled);
});

// Load last image preview
chrome.storage.local.get(['liveImage'], ({ liveImage }) => {
  if (!liveImage) return;
  const preview = document.getElementById('preview');
  preview.src = liveImage;
  preview.style.display = 'block';
});

// Toggle changed
toggleEl.addEventListener('change', async () => {
  const enabled = toggleEl.checked;
  applyStatus(enabled);
  chrome.storage.local.set({ liveEnabled: enabled });

  // Notify all tabs
  const tabs = await chrome.tabs.query({});
  for (const tab of tabs) {
    chrome.tabs.sendMessage(tab.id, { action: 'setEnabled', enabled }).catch(() => {});
  }
});

// Open display screen
document.getElementById('open').addEventListener('click', async () => {
  const tabs = await chrome.tabs.query({});
  const existing = tabs.find(t => t.url === displayUrl);
  if (existing) {
    chrome.tabs.update(existing.id, { active: true });
  } else {
    chrome.tabs.create({ url: displayUrl });
  }
  window.close();
});

// Copy wallet
document.getElementById('copy').addEventListener('click', () => {
  const addr = document.getElementById('wallet').textContent;
  navigator.clipboard.writeText(addr).then(() => {
    const btn = document.getElementById('copy');
    btn.textContent = 'Copied!';
    btn.classList.add('copied');
    setTimeout(() => { btn.textContent = 'Copy'; btn.classList.remove('copied'); }, 2000);
  });
});
