# CleanSearch AI — Chrome Extension

A Chrome Extension that removes Google ads from search results and lets you ask AI questions about any page you're browsing. Supports OpenAI (GPT-4), Anthropic (Claude), Google (Gemini), and xAI (Grok).

---

## Features

- **Ad Removal** — Automatically hides sponsored ads from Google Search results
- **Ask AI about any page** — Click the extension icon on any website and ask a question; the AI reads the page content for context
- **Multi-provider AI** — Choose your preferred AI assistant:
  - OpenAI: GPT-4o mini, GPT-4o
  - Anthropic: Claude 3.5 Haiku, Claude 3.5 Sonnet
  - Google: Gemini 2.0 Flash, Gemini 1.5 Pro
  - xAI: Grok 2, Grok 2 mini
- **Your API key, your cost** — Each user enters their own API key; nothing is sent to any third-party server
- **Badge notification** — Subtle toast showing how many ads were removed

---

## Installation (Local / Developer)

1. Clone or download this repository
2. Generate the icons (open `icons/generate-icons.html` in your browser and click Download)
3. Open Chrome and navigate to `chrome://extensions`
4. Enable **Developer mode** (toggle in top-right corner)
5. Click **Load unpacked** and select the `cleansearch` folder
6. The extension icon will appear in your toolbar

---

## Setup

1. Click the CleanSearch AI extension icon
2. Go to the **⚙ Settings** tab
3. Select your AI provider and model
4. Paste your API key (click "Get your API key →" for a link to get one)
5. Click **Save Settings**

That's it — ad removal works immediately on Google Search, and you can now ask AI about any page.

---

## Getting API Keys

| Provider | Link |
|---|---|
| OpenAI (GPT-4) | https://platform.openai.com/api-keys |
| Anthropic (Claude) | https://console.anthropic.com/settings/keys |
| Google (Gemini) | https://aistudio.google.com/app/apikey |
| xAI (Grok) | https://console.x.ai/ |

---

## Publishing to Chrome Web Store

1. Zip the entire `cleansearch` folder (make sure icons are present)
2. Go to the [Chrome Developer Dashboard](https://chrome.google.com/webstore/devconsole)
3. Pay the one-time $5 developer registration fee
4. Click **New Item** → upload your zip
5. Fill in the store listing (description, screenshots, privacy policy)
6. Submit for review (usually 1-3 business days)

---

## File Structure

```
cleansearch/
├── manifest.json       # Extension config (Manifest V3)
├── background.js       # Service worker — handles AI API calls
├── content.js          # Runs on Google Search — strips ads, provides page text
├── popup.html          # Extension popup UI
├── popup.js            # Popup logic
├── styles/
│   ├── popup.css       # Popup styles
│   └── content.css     # Injected Google page styles (badge)
├── icons/
│   ├── generate-icons.html   # Open in browser to generate PNG icons
│   ├── icon16.png
│   ├── icon32.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```

---

## Privacy

- API keys are stored locally in `chrome.storage.local` and never leave your device except for direct calls to the AI provider you chose
- Page content is only sent to the AI when you actively click "Ask" with "Include page content" enabled
- No analytics, no tracking, no data collection

---

## License

MIT
