chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action !== 'sendToLive') return;
  // Tab руу шилжихгүй — зөвхөн storage шинэчлэх
  chrome.storage.local.set({ liveImage: msg.url, ts: Date.now() });
});
