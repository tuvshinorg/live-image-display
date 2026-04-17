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

const buttons = new Map(); // img element -> button element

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
  // Жижиг эсвэл харагдахгүй зураг дээр товч нуух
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
  if (buttons.has(img)) return;
  if (img.naturalWidth < 30) {
    // Ачааллаагүй бол load дуусахыг хүлээ
    img.addEventListener('load', () => tryInit(img), { once: true });
    return;
  }
  createButton(img);
}

// Хуудас дахь бүх зураг дээр товч үүсгэ
document.querySelectorAll('img').forEach(tryInit);

// Динамик зураг (lazy load гэх мэт) ажиглах
const observer = new MutationObserver((mutations) => {
  for (const m of mutations) {
    for (const node of m.addedNodes) {
      if (node.nodeName === 'IMG') tryInit(node);
      else if (node.querySelectorAll) node.querySelectorAll('img').forEach(tryInit);
    }
  }
});
observer.observe(document.documentElement, { childList: true, subtree: true });

// Scroll/resize үед байрлал шинэчлэх
window.addEventListener('scroll', updateAll, { passive: true, capture: true });
window.addEventListener('resize', updateAll, { passive: true });

// Layout өөрчлөлтөд зориулж аажим давтамжтай шинэчлэл
setInterval(updateAll, 500);
