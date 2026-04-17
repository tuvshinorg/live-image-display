const STYLE = `
  position: fixed;
  z-index: 2147483647;
  padding: 4px 10px;
  background: rgba(21, 101, 192, 0.9);
  color: #fff;
  border: none;
  border-radius: 4px;
  font-size: 11px;
  font-family: Arial, sans-serif;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(0,0,0,0.5);
  pointer-events: auto;
  white-space: nowrap;
`;

let enabled = true;
const buttons = new Map();

// Check saved state on load
chrome.storage.local.get(['liveEnabled'], ({ liveEnabled }) => {
  enabled = liveEnabled !== false;
  if (enabled) initAll();
});

// Listen for toggle from popup
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action !== 'setEnabled') return;
  enabled = msg.enabled;
  if (enabled) {
    initAll();
  } else {
    removeAll();
  }
});

function createButton(img) {
  if (buttons.has(img)) return;

  const btn = document.createElement('button');
  btn.textContent = '▶ Live';
  btn.style.cssText = STYLE;
  document.body.appendChild(btn);
  buttons.set(img, btn);

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    e.preventDefault();
    const src = img.currentSrc || img.src;
    if (!src) return;
    if (confirm('Энэ зургийг Live дэлгэц рүү илгээх үү?')) {
      chrome.runtime.sendMessage({ action: 'sendToLive', url: src });
    }
  });
}

function updatePosition(img, btn) {
  const r = img.getBoundingClientRect();
  if (r.width < 30 || r.height < 30 ||
      r.bottom < 0 || r.top > window.innerHeight ||
      r.right < 0 || r.left > window.innerWidth) {
    btn.style.display = 'none';
    return;
  }
  btn.style.display = 'block';
  btn.style.left = Math.max(0, r.right - 82) + 'px';
  btn.style.top  = Math.max(0, r.bottom - 26) + 'px';
}

function updateAll() {
  if (!enabled) return;
  buttons.forEach((btn, img) => {
    if (!document.body.contains(img)) {
      btn.remove();
      buttons.delete(img);
    } else {
      updatePosition(img, btn);
    }
  });
}

function tryInit(img) {
  if (!enabled || buttons.has(img)) return;
  if (img.naturalWidth < 30) {
    img.addEventListener('load', () => tryInit(img), { once: true });
    return;
  }
  createButton(img);
}

function initAll() {
  document.querySelectorAll('img').forEach(tryInit);
}

function removeAll() {
  buttons.forEach((btn) => btn.remove());
  buttons.clear();
}

// Watch for new images
const observer = new MutationObserver((mutations) => {
  if (!enabled) return;
  for (const m of mutations) {
    for (const node of m.addedNodes) {
      if (node.nodeName === 'IMG') tryInit(node);
      else if (node.querySelectorAll) node.querySelectorAll('img').forEach(tryInit);
    }
  }
});
observer.observe(document.documentElement, { childList: true, subtree: true });

window.addEventListener('scroll', updateAll, { passive: true, capture: true });
window.addEventListener('resize', updateAll, { passive: true });
setInterval(updateAll, 500);
