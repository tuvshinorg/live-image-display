const img = document.getElementById('img');
const placeholder = document.getElementById('placeholder');
const overlay = document.getElementById('drop-overlay');

function showImage(url) {
  if (!url) return;
  placeholder.style.display = 'none';
  img.classList.remove('visible');
  const tmp = new Image();
  tmp.onload = () => {
    img.src = url;
    img.classList.add('visible');
  };
  tmp.onerror = () => {
    placeholder.style.display = 'block';
  };
  tmp.src = url;
}

chrome.storage.local.get(['liveImage'], ({ liveImage }) => {
  if (liveImage) showImage(liveImage);
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.ts) {
    chrome.storage.local.get(['liveImage'], ({ liveImage }) => {
      if (liveImage) showImage(liveImage);
    });
  }
});

// Windows Explorer drag & drop
let dragCounter = 0;

document.addEventListener('dragenter', (e) => {
  e.preventDefault();
  dragCounter++;
  overlay.classList.add('active');
});

document.addEventListener('dragleave', () => {
  dragCounter--;
  if (dragCounter === 0) overlay.classList.remove('active');
});

document.addEventListener('dragover', (e) => e.preventDefault());

document.addEventListener('drop', (e) => {
  e.preventDefault();
  dragCounter = 0;
  overlay.classList.remove('active');

  const file = e.dataTransfer.files[0];
  if (!file || !file.type.startsWith('image/')) return;

  const reader = new FileReader();
  reader.onload = (ev) => {
    const dataUrl = ev.target.result;
    showImage(dataUrl);
    chrome.storage.local.set({ liveImage: dataUrl, ts: Date.now() });
  };
  reader.readAsDataURL(file);
});
