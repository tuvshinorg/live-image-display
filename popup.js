const displayUrl = chrome.runtime.getURL('display/index.html');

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

chrome.storage.local.get(['liveImage'], ({ liveImage }) => {
  if (!liveImage) return;
  const preview = document.getElementById('preview');
  preview.src = liveImage;
  preview.style.display = 'block';
});

document.getElementById('copy').addEventListener('click', () => {
  const addr = document.getElementById('wallet').textContent;
  navigator.clipboard.writeText(addr).then(() => {
    const btn = document.getElementById('copy');
    btn.textContent = 'Copied!';
    btn.classList.add('copied');
    setTimeout(() => {
      btn.textContent = 'Copy';
      btn.classList.remove('copied');
    }, 2000);
  });
});
