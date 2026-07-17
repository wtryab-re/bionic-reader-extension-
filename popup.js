// Flowcus Extension Popup Script - Optimized for Manifest V3 Storage Synchronization
let settings = {
  masterEnabled: false,
  bionicEnabled: true,
  bionicColor: '#FF6B35',
  bionicRatio: 0.4,
  bionicStyle: 'middle',
  audioEnabled: false,
  audioVolume: 0.5,
  audioMode: 'mix',
  audioFreq: 40,
  fontEnabled: false,
  fontFamily: 'System'
};

document.addEventListener('DOMContentLoaded', () => {
  // Load settings from Chrome local storage
  chrome.storage.local.get(['flowcusSettings'], (result) => {
    if (result.flowcusSettings) {
      settings = result.flowcusSettings;
    }
    syncUI();
  });

  // Attach Event Listeners
  
  // Master Switch
  const masterToggle = document.getElementById('masterToggle');
  masterToggle.addEventListener('click', () => {
    settings.masterEnabled = !settings.masterEnabled;
    if (settings.masterEnabled) {
      settings.bionicEnabled = true;
    }
    saveSettings();
  });

  // Bionic toggle
  const bionicToggle = document.getElementById('bionicToggle');
  bionicToggle.addEventListener('change', (e) => {
    settings.bionicEnabled = e.target.checked;
    saveSettings();
  });

  // Font Toggle
  const fontToggle = document.getElementById('fontToggle');
  fontToggle.addEventListener('change', (e) => {
    settings.fontEnabled = e.target.checked;
    saveSettings();
  });


  // Style buttons (Middle letters vs Bionic classic)
  const styleMiddleBtn = document.getElementById('styleMiddleBtn');
  const styleClassicBtn = document.getElementById('styleClassicBtn');
  
  styleMiddleBtn.addEventListener('click', () => {
    settings.bionicStyle = 'middle';
    saveSettings();
  });
  
  styleClassicBtn.addEventListener('click', () => {
    settings.bionicStyle = 'bionic';
    saveSettings();
  });

  // Focal Weight slider
  const bionicRatioSlider = document.getElementById('bionicRatio');
  bionicRatioSlider.addEventListener('input', (e) => {
    settings.bionicRatio = parseFloat(e.target.value);
    document.getElementById('weightVal').textContent = Math.round(settings.bionicRatio * 100) + '%';
    saveSettings();
  });

  // Presets
  const presetButtons = document.querySelectorAll('.preset-btn');
  presetButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const color = btn.getAttribute('data-color');
      settings.bionicColor = color;
      saveSettings();
    });
  });

  // Custom Hex text input
  const customColorText = document.getElementById('customColorText');
  customColorText.addEventListener('input', (e) => {
    let val = e.target.value.trim();
    if (val === '' || /^#[0-9A-F]{6}$/i.test(val)) {
      settings.bionicColor = val;
      document.getElementById('highlightColor').value = val || '#000000';
      saveSettings();
    }
  });

  // Custom color picker input
  const highlightColorPicker = document.getElementById('highlightColor');
  highlightColorPicker.addEventListener('input', (e) => {
    settings.bionicColor = e.target.value;
    document.getElementById('customColorText').value = e.target.value;
    saveSettings();
  });

  // Audio Toggle
  const audioToggle = document.getElementById('audioToggle');
  audioToggle.addEventListener('change', (e) => {
    settings.audioEnabled = e.target.checked;
    saveSettings();
  });

  // Profile buttons (ADHD Mix, Brownian, 40Hz Sine)
  const profileButtons = document.querySelectorAll('.profile-btn');
  profileButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      settings.audioMode = btn.getAttribute('data-mode');
      saveSettings();
    });
  });

  // Volume slider
  const audioVolumeSlider = document.getElementById('audioVolume');
  audioVolumeSlider.addEventListener('input', (e) => {
    settings.audioVolume = parseFloat(e.target.value);
    document.getElementById('volumeVal').textContent = Math.round(settings.audioVolume * 100) + '%';
    saveSettings();
  });

  // Font button selectors
  const fontButtons = document.querySelectorAll('.font-btn');
  fontButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      settings.fontFamily = btn.getAttribute('data-font');
      saveSettings();
    });
  });
});

function syncUI() {
  const active = settings.masterEnabled;
  
  // Update Master Toggle Button
  const mt = document.getElementById('masterToggle');
  mt.innerHTML = active ? '<span>⏻</span> <span>DISABLE</span>' : '<span>⏻</span> <span>ENABLE</span>';
  if (active) {
    mt.classList.add('active');
  } else {
    mt.classList.remove('active');
  }

  // Toggle opacity and interactions on the entire settings panel
  const panel = document.getElementById('settingsPanel');
  if (active) {
    panel.classList.remove('disabled');
  } else {
    panel.classList.add('disabled');
  }

  // Toggle master warning bar
  const disabledWarning = document.getElementById('disabledWarning');
  if (active) {
    disabledWarning.classList.add('hide');
  } else {
    disabledWarning.classList.remove('hide');
  }

  // 1. Sync Bionic Emboldener
  document.getElementById('bionicToggle').checked = settings.bionicEnabled;
  const bionicSub = document.getElementById('bionicSub');
  if (active && settings.bionicEnabled) {
    bionicSub.classList.remove('hide');
  } else {
    bionicSub.classList.add('hide');
  }
  
  // Sync Bionic Style buttons
  const styleMiddleBtn = document.getElementById('styleMiddleBtn');
  const styleClassicBtn = document.getElementById('styleClassicBtn');
  if (settings.bionicStyle === 'middle') {
    styleMiddleBtn.classList.add('active');
    styleClassicBtn.classList.remove('active');
  } else {
    styleMiddleBtn.classList.remove('active');
    styleClassicBtn.classList.add('active');
  }

  // Sync Focal Weight slider
  document.getElementById('bionicRatio').value = settings.bionicRatio;
  document.getElementById('weightVal').textContent = Math.round(settings.bionicRatio * 100) + '%';

  // 2. Sync Highlight Colors
  const presetButtons = document.querySelectorAll('.preset-btn');
  presetButtons.forEach(btn => {
    const btnColor = btn.getAttribute('data-color');
    if (settings.bionicColor === btnColor) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
  
  document.getElementById('customColorText').value = settings.bionicColor || '';
  document.getElementById('highlightColor').value = settings.bionicColor || '#000000';
  
  const customColorRow = document.getElementById('customColorRow');
  if (active && settings.bionicEnabled) {
    customColorRow.style.display = 'flex';
  } else {
    customColorRow.style.display = 'none';
  }

  // 3. Sync Acoustic Shield
  document.getElementById('audioToggle').checked = settings.audioEnabled;
  const audioSub = document.getElementById('audioSub');
  if (active && settings.audioEnabled) {
    audioSub.classList.remove('hide');
  } else {
    audioSub.classList.add('hide');
  }

  // Sync Audio Mode Profiles
  const profileButtons = document.querySelectorAll('.profile-btn');
  profileButtons.forEach(btn => {
    const btnMode = btn.getAttribute('data-mode');
    if (settings.audioMode === btnMode) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Sync Audio sliders
  document.getElementById('audioVolume').value = settings.audioVolume;
  document.getElementById('volumeVal').textContent = Math.round(settings.audioVolume * 100) + '%';
  
  // Sync Font buttons
  document.getElementById('fontToggle').checked = settings.fontEnabled;
  const fontGrid = document.getElementById('fontGrid');
  if (active && settings.fontEnabled) {
    fontGrid.classList.remove('hide');
  } else {
    fontGrid.classList.add('hide');
  }

  const fontButtons = document.querySelectorAll('.font-btn');
  fontButtons.forEach(btn => {
    const btnFont = btn.getAttribute('data-font');
    if (settings.fontFamily === btnFont) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
}

function saveSettings() {
  chrome.storage.local.set({ flowcusSettings: settings }, () => {
    syncUI();
  });
}
