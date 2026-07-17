let settings = null;

chrome.storage.local.get(['flowcusSettings'], (res) => {
  if (res.flowcusSettings) {
    settings = res.flowcusSettings;
    syncOffscreen();
  }
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.flowcusSettings) {
    settings = changes.flowcusSettings.newValue;
    syncOffscreen();
  }
});

async function syncOffscreen() {
  const shouldPlay = settings && settings.masterEnabled && settings.audioEnabled;
  const hasDoc = await chrome.offscreen.hasDocument();

  if (shouldPlay) {
    if (!hasDoc) {
      try {
        await chrome.offscreen.createDocument({
          url: 'offscreen.html',
          reasons: ['AUDIO_PLAYBACK'],
          justification: 'ADHD focus mask playing centrally to bypass autoplay blockers.'
        });
      } catch (e) { console.warn(e); }
    }
    chrome.runtime.sendMessage({ action: 'syncAudio', settings }).catch(e => {
      // Receiver may not be active yet during initial creation; retry once loaded
      setTimeout(() => {
        chrome.runtime.sendMessage({ action: 'syncAudio', settings }).catch(err => console.warn(err));
      }, 300);
    });
  } else {
    if (hasDoc) {
      try { await chrome.offscreen.closeDocument(); } catch (e) { console.warn(e); }
    }
  }
}