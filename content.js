// content.js — Runs on https://www.google.com/search*
// 1) Removes ads from Google search results
// 2) Provides page text to the popup for AI context

let settings = { removeAds: true, cleanLabels: true, hideAIOverview: false, showBadge: true };
let adsRemovedCount = 0;

// Selectors for known Google ad containers
const AD_SELECTORS = [
  '#tads',
  '#tadsb',
  '#bottomads',
  '.commercial-unit-desktop-top',
  '.commercial-unit-desktop-rhs',
  '.commercial-unit-mobile-top',
  '[data-text-ad]',
];

// Load settings then initialize
chrome.storage.local.get('settings', ({ settings: stored }) => {
  if (stored) Object.assign(settings, stored);
  if (settings.removeAds !== false) init();
});

// React to settings changes from popup
chrome.storage.onChanged.addListener((changes) => {
  if (changes.settings?.newValue) {
    Object.assign(settings, changes.settings.newValue);
  }
});

function removeAds() {
  let count = 0;

  // Remove by known stable selectors
  AD_SELECTORS.forEach(sel => {
    document.querySelectorAll(sel).forEach(el => {
      if (!el.dataset.csRemoved) {
        el.dataset.csRemoved = 'true';
        el.style.cssText = 'display:none!important';
        count++;
      }
    });
  });

  // Remove containers with a visible "Sponsored" label (Google ad requirement)
  document.querySelectorAll('span, div').forEach(el => {
    if (el.children.length > 0) return;
    const txt = el.textContent.trim();
    if (txt !== 'Sponsored' && txt !== 'Ad') return;

    // Walk up to find the result card (reasonably sized container)
    let parent = el.parentElement;
    for (let i = 0; i < 10; i++) {
      if (!parent || parent === document.body) break;
      if (
        parent.offsetHeight > 80 &&
        parent.offsetWidth > 400 &&
        !parent.dataset.csRemoved
      ) {
        parent.dataset.csRemoved = 'true';
        parent.style.cssText = 'display:none!important';
        count++;
        break;
      }
      parent = parent.parentElement;
    }
  });

  // Clean up orphaned "Sponsored" / "Sponsored results" text labels
  if (settings.cleanLabels !== false) {
    document.querySelectorAll('span, div, p').forEach(el => {
      if (el.dataset.csLabelRemoved) return;
      const txt = el.textContent.trim();
      if (
        txt === 'Sponsored' ||
        txt === 'Sponsored results' ||
        txt === 'Ad' ||
        txt === 'Ads'
      ) {
        el.dataset.csLabelRemoved = 'true';
        el.style.cssText = 'display:none!important';
      }
    });
  }

  return count;
}

// AI Overview selectors (Google's generative AI answer block)
const AI_OVERVIEW_SELECTORS = [
  'div[data-attrid="wa:/description"]',
  '[jsname="yEVEwb"]',        // AI Overview wrapper
  '.M8OgIe',                   // Common AI overview class
  '[data-q="ai-overview"]',
  'div[id^="aiOverview"]',
  '.e2BEnf',                   // AI overview container
  '[data-hveid] .kp-blk',
];

function toggleAIOverview(hide) {
  AI_OVERVIEW_SELECTORS.forEach(sel => {
    document.querySelectorAll(sel).forEach(el => {
      el.style.cssText = hide ? 'display:none!important' : '';
    });
  });
}

function showBadge(count) {
  if (!settings.showBadge || count === 0) return;

  let badge = document.getElementById('cleansearch-badge');
  if (!badge) {
    badge = document.createElement('div');
    badge.id = 'cleansearch-badge';
    document.body.appendChild(badge);
  }
  badge.textContent = `🔍 CleanSearch: ${count} ad${count !== 1 ? 's' : ''} removed`;
  badge.classList.remove('fade-out');

  // Fade out after 4 seconds
  clearTimeout(badge._fadeTimer);
  badge._fadeTimer = setTimeout(() => {
    badge.classList.add('fade-out');
    setTimeout(() => badge.remove(), 600);
  }, 4000);
}

function init() {
  adsRemovedCount += removeAds();
  if (settings.hideAIOverview) toggleAIOverview(true);
  showBadge(adsRemovedCount);

  // Watch for dynamically loaded ads + AI overview (infinite scroll, etc.)
  const observer = new MutationObserver(() => {
    const newCount = removeAds();
    if (settings.hideAIOverview) toggleAIOverview(true);
    if (newCount > 0) {
      adsRemovedCount += newCount;
      showBadge(adsRemovedCount);
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

// ── Page Text Extraction ─────────────────────────────────────
function getPageText() {
  const clone = document.body.cloneNode(true);

  // Strip non-content elements
  ['script', 'style', 'nav', 'header', 'footer', 'aside', 'noscript', 'iframe'].forEach(tag => {
    clone.querySelectorAll(tag).forEach(el => el.remove());
  });

  const text = clone.textContent.replace(/\s+/g, ' ').trim();
  // Limit to ~4000 words to stay within AI token limits
  return text.split(' ').slice(0, 4000).join(' ');
}

// ── Message Listener ─────────────────────────────────────────
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_PAGE_TEXT') {
    sendResponse({
      text: getPageText(),
      title: document.title,
      url: location.href,
    });
    return true;
  }
});
