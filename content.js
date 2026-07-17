// Flowcus Content Script - DOM Bolding & Typography Overrides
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

const nodeMap = new WeakMap();

// Sync settings from local storage initially
chrome.storage.local.get(['flowcusSettings'], (result) => {
  if (result.flowcusSettings) {
    settings = result.flowcusSettings;
    applyFlowcus();
  }
});

// React immediately to any setting modifications in the popup
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.flowcusSettings) {
    settings = changes.flowcusSettings.newValue;
    applyFlowcus();
  }
});

function applyFlowcus() {
  // 1. Typography Font Override
  removeFontOverride();
  if (settings.masterEnabled && settings.fontEnabled) {
    applyFontOverride(settings.fontFamily);
  }

  // 2. Bionic Bold Overlays
  revertBionic();
  if (settings.masterEnabled && settings.bionicEnabled) {
    traverseAndBionic(document.body);
  }
}

// 1. Font Overrides with Dynamic Google Fonts Import
function applyFontOverride(fontFamily) {
  const style = document.createElement('style');
  style.id = 'flowcus-font-override';
  
  let fontImport = '';
  let fontCSS = fontFamily;
  
  if (fontFamily === 'Comic Neue') {
    fontImport = "@import url('https://fonts.googleapis.com/css2?family=Comic+Neue:wght@400;700&display=swap');\n";
    fontCSS = '"Comic Neue", "Comic Sans MS", cursive';
  } else if (fontFamily === 'Open Sans') {
    fontImport = "@import url('https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600;700&display=swap');\n";
    fontCSS = '"Open Sans", sans-serif';
  } else if (fontFamily === 'Verdana') {
    fontCSS = 'Verdana, Geneva, sans-serif';
  } else if (fontFamily === 'System') {
    fontCSS = 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  }
  
  style.textContent = `
    ${fontImport}
    body, p, li, span, h1, h2, h3, h4, h5, h6, article, section, td, th, div, input, textarea, button {
      font-family: ${fontCSS} !important;
    }
  `;
  document.head.appendChild(style);
}

function removeFontOverride() {
  const existing = document.getElementById('flowcus-font-override');
  if (existing) existing.remove();
}

// Helper to prevent recursive traversals and skip critical script / style parents (solves Google Search rules issue)
function isInsideFlowcus(node) {
  let parent = node.parentNode;
  const ignoredTags = ['SCRIPT', 'STYLE', 'PRE', 'CODE', 'INPUT', 'TEXTAREA', 'NOSCRIPT', 'SVG', 'CANVAS', 'IFRAME', 'AUDIO', 'VIDEO'];
  while (parent) {
    if (parent.tagName && ignoredTags.includes(parent.tagName.toUpperCase())) {
      return true;
    }
    if (parent.classList && (parent.classList.contains('flowcus-container-span') || parent.classList.contains('flowcus-bold'))) {
      return true;
    }
    parent = parent.parentNode;
  }
  return false;
}

// 2. Bionic DOM Reading Traversal
function traverseAndBionic(element) {
  if (!element) return;
  const ignoredTags = ['SCRIPT', 'STYLE', 'PRE', 'CODE', 'INPUT', 'TEXTAREA', 'NOSCRIPT', 'SVG', 'CANVAS', 'IFRAME', 'AUDIO', 'VIDEO'];
  if (ignoredTags.includes(element.tagName)) return;
  if (element.isContentEditable) return;

  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, null, false);
  const textNodes = [];
  while (walker.nextNode()) {
    textNodes.push(walker.currentNode);
  }

  textNodes.forEach(node => {
    if (!node.nodeValue.trim()) return;
    if (isInsideFlowcus(node)) return;
    
    if (!nodeMap.has(node)) {
      nodeMap.set(node, node.nodeValue);
    }

    const text = nodeMap.get(node);
    const parsedHTML = bionicProcess(text);
    
    if (parsedHTML !== text) {
      const span = document.createElement('span');
      span.className = 'flowcus-container-span';
      span.innerHTML = parsedHTML;
      node.parentNode.replaceChild(span, node);
    }
  });
}

function revertBionic() {
  const containers = document.querySelectorAll('.flowcus-container-span');
  containers.forEach(span => {
    const parent = span.parentNode;
    if (parent) {
      const originalText = span.textContent;
      const textNode = document.createTextNode(originalText);
      parent.replaceChild(textNode, span);
    }
  });
}

function bionicProcess(text) {
  return text.replace(/([a-zA-ZÀ-ÿ0-9'\-]+)/g, (word) => {
    if (/^\d+$/.test(word)) return word;
    const L = word.length;
    let startIdx = 0;
    let boldLen = 0;

    if (settings.bionicStyle === 'bionic') {
      boldLen = Math.max(1, Math.round(L * settings.bionicRatio));
    } else {
      if (L <= 2) {
        boldLen = 1;
      } else {
        boldLen = Math.max(1, Math.round(L * settings.bionicRatio));
        if (boldLen > L - 2 && L > 3) {
          boldLen = L - 2;
        }
        startIdx = Math.floor((L - boldLen) / 2);
      }
    }

    const prefix = word.substring(0, startIdx);
    const boldPart = word.substring(startIdx, startIdx + boldLen);
    const suffix = word.substring(startIdx + boldLen);

    const styleAttr = settings.bionicColor ? `style="color: ${settings.bionicColor}; font-weight: 800;"` : 'style="font-weight: 800;"';
    return `${prefix}<span class="flowcus-bold" ${styleAttr}>${boldPart}</span>${suffix}`;
  });
}

// Dynamic Observer for SPAs & Dynamic lists (Infinite scrolls)
let mutationTimeout = null;
const observer = new MutationObserver((mutations) => {
  if (!settings.masterEnabled || !settings.bionicEnabled) return;
  
  const isSelfChange = mutations.some(m => {
    return (m.target && m.target.classList && (m.target.classList.contains('flowcus-container-span') || m.target.classList.contains('flowcus-bold')));
  });
  if (isSelfChange) return;

  clearTimeout(mutationTimeout);
  mutationTimeout = setTimeout(() => {
    traverseAndBionic(document.body);
  }, 400);
});
observer.observe(document.body, { childList: true, subtree: true });

// Note: Acoustic Focus Shield audio playback is handled centrally via background.js and offscreen.js.
// This prevents multiple overlapping audio streams on active page tab switches, solving double-volume bugs!
