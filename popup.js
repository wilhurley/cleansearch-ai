// popup.js

const PROVIDERS = {
  openai: {
    name: 'OpenAI (ChatGPT)',
    models: [
      { id: 'gpt-4o-mini',     name: 'GPT-4o mini — fast & affordable' },
      { id: 'gpt-4o',          name: 'GPT-4o — most capable' },
      { id: 'gpt-3.5-turbo',   name: 'GPT-3.5 Turbo — legacy' },
    ],
    keyPlaceholder: 'sk-...',
    keyLink: 'https://platform.openai.com/api-keys',
  },
  anthropic: {
    name: 'Anthropic (Claude)',
    models: [
      { id: 'claude-3-5-haiku-20241022',  name: 'Claude 3.5 Haiku — fast' },
      { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet — best' },
    ],
    keyPlaceholder: 'sk-ant-...',
    keyLink: 'https://console.anthropic.com/settings/keys',
  },
  gemini: {
    name: 'Google (Gemini)',
    models: [
      { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash — fast' },
      { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash' },
      { id: 'gemini-1.5-pro',   name: 'Gemini 1.5 Pro — best' },
    ],
    keyPlaceholder: 'AIza...',
    keyLink: 'https://aistudio.google.com/app/apikey',
  },
  grok: {
    name: 'xAI (Grok)',
    models: [
      { id: 'grok-2-mini', name: 'Grok 2 mini — fast' },
      { id: 'grok-2',      name: 'Grok 2' },
    ],
    keyPlaceholder: 'xai-...',
    keyLink: 'https://console.x.ai/',
  },
};

// ── DOM Refs ─────────────────────────────────────────────────
const tabBtns       = document.querySelectorAll('.tab');
const panelAsk      = document.getElementById('panel-ask');
const panelSettings = document.getElementById('panel-settings');
const questionEl    = document.getElementById('question');
const includePageEl = document.getElementById('include-page');
const sendBtn       = document.getElementById('send-btn');
const loadingEl     = document.getElementById('loading');
const errorEl       = document.getElementById('error-area');
const responseArea  = document.getElementById('response-area');
const responseText  = document.getElementById('response-text');
const responseProvider = document.getElementById('response-provider');
const clearBtn      = document.getElementById('clear-btn');
const badgeText     = document.getElementById('badge-text');
const providerSelect  = document.getElementById('provider-select');
const modelSelect     = document.getElementById('model-select');
const apiKeyInput     = document.getElementById('api-key');
const toggleKeyBtn    = document.getElementById('toggle-key');
const getKeyLink      = document.getElementById('get-key-link');
const removeAdsToggle    = document.getElementById('remove-ads');
const cleanLabelsToggle  = document.getElementById('clean-labels');
const hideAIOverviewToggle = document.getElementById('hide-ai-overview');
const showBadgeToggle    = document.getElementById('show-badge');
const saveBtn         = document.getElementById('save-btn');
const saveStatus      = document.getElementById('save-status');

let settings = {
  provider:       'openai',
  model:          'gpt-4o-mini',
  apiKey:         '',
  removeAds:      true,
  cleanLabels:    true,
  hideAIOverview: false,
  showBadge:      true,
};

// ── Init ─────────────────────────────────────────────────────
async function init() {
  const stored = await chrome.storage.local.get('settings');
  if (stored.settings) Object.assign(settings, stored.settings);
  applySettingsToUI();
  updateProviderBadge();
  questionEl.addEventListener('input', updateSendBtn);
  updateSendBtn();
}

function applySettingsToUI() {
  providerSelect.value    = settings.provider;
  updateModelOptions(settings.provider, settings.model);
  apiKeyInput.value       = settings.apiKey || '';
  removeAdsToggle.checked       = settings.removeAds !== false;
  cleanLabelsToggle.checked     = settings.cleanLabels !== false;
  hideAIOverviewToggle.checked  = settings.hideAIOverview === true;
  showBadgeToggle.checked       = settings.showBadge !== false;
  const p = PROVIDERS[settings.provider];
  if (p) {
    getKeyLink.href       = p.keyLink;
    apiKeyInput.placeholder = p.keyPlaceholder;
  }
}

function updateModelOptions(provider, selectedModel) {
  const models = PROVIDERS[provider]?.models || [];
  modelSelect.innerHTML = models
    .map(m => `<option value="${m.id}" ${m.id === selectedModel ? 'selected' : ''}>${m.name}</option>`)
    .join('');
}

function updateProviderBadge() {
  if (!settings.apiKey) {
    badgeText.textContent = 'Configure AI in Settings →';
    return;
  }
  const p = PROVIDERS[settings.provider];
  const modelName = p?.models.find(m => m.id === settings.model)?.name.split(' — ')[0] || settings.model;
  badgeText.textContent = `${p?.name || settings.provider}  ·  ${modelName}`;
}

function updateSendBtn() {
  sendBtn.disabled = !questionEl.value.trim() || !settings.apiKey;
}

// ── Tab Switching ─────────────────────────────────────────────
tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;
    tabBtns.forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    panelAsk.classList.toggle('hidden', tab !== 'ask');
    panelSettings.classList.toggle('hidden', tab !== 'settings');
  });
});

// ── Ask AI ────────────────────────────────────────────────────
sendBtn.addEventListener('click', sendQuestion);
questionEl.addEventListener('keydown', e => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) sendQuestion();
});
clearBtn.addEventListener('click', () => {
  responseArea.classList.add('hidden');
  responseText.textContent = '';
});

async function sendQuestion() {
  const question = questionEl.value.trim();
  if (!question || !settings.apiKey) return;

  setLoading(true);
  clearError();
  responseArea.classList.add('hidden');

  try {
    const messages = [];

    if (includePageEl.checked) {
      // Ask content script for the page text
      let pageContext = '';
      try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        const result = await chrome.tabs.sendMessage(tab.id, { type: 'GET_PAGE_TEXT' });
        if (result?.text) {
          pageContext = `\n\nPage title: ${result.title}\nURL: ${result.url}\nPage content:\n${result.text}`;
        }
      } catch {
        // Content script not available on this page (e.g. chrome://) — ask without context
      }

      if (pageContext) {
        messages.push({
          role: 'system',
          content: 'You are a helpful assistant. The user is asking about the webpage they are currently viewing. Use the page content to answer when relevant.',
        });
        messages.push({ role: 'user', content: question + pageContext });
      } else {
        messages.push({ role: 'user', content: question });
      }
    } else {
      messages.push({ role: 'user', content: question });
    }

    const response = await chrome.runtime.sendMessage({
      type:     'AI_QUERY',
      provider: settings.provider,
      model:    settings.model,
      apiKey:   settings.apiKey,
      messages,
    });

    if (response.error) throw new Error(response.error);

    const providerName = PROVIDERS[settings.provider]?.name || settings.provider;
    responseProvider.textContent = providerName;
    responseText.textContent = response.text;
    responseArea.classList.remove('hidden');
  } catch (err) {
    showError(err.message);
  } finally {
    setLoading(false);
  }
}

function setLoading(on) {
  loadingEl.classList.toggle('hidden', !on);
  sendBtn.disabled = on || !questionEl.value.trim() || !settings.apiKey;
}

function showError(msg) {
  errorEl.textContent = '⚠  ' + msg;
  errorEl.classList.remove('hidden');
}

function clearError() {
  errorEl.textContent = '';
  errorEl.classList.add('hidden');
}

// ── Settings ──────────────────────────────────────────────────
providerSelect.addEventListener('change', () => {
  const p = providerSelect.value;
  updateModelOptions(p, PROVIDERS[p].models[0].id);
  getKeyLink.href         = PROVIDERS[p].keyLink;
  apiKeyInput.placeholder = PROVIDERS[p].keyPlaceholder;
});

toggleKeyBtn.addEventListener('click', () => {
  apiKeyInput.type = apiKeyInput.type === 'password' ? 'text' : 'password';
});

saveBtn.addEventListener('click', async () => {
  settings = {
    provider:  providerSelect.value,
    model:     modelSelect.value,
    apiKey:    apiKeyInput.value.trim(),
    removeAds:      removeAdsToggle.checked,
    cleanLabels:    cleanLabelsToggle.checked,
    hideAIOverview: hideAIOverviewToggle.checked,
    showBadge:      showBadgeToggle.checked,
  };

  await chrome.storage.local.set({ settings });
  updateProviderBadge();
  updateSendBtn();

  saveStatus.classList.remove('hidden');
  setTimeout(() => saveStatus.classList.add('hidden'), 2000);
});

init();
