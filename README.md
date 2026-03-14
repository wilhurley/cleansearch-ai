# CleanSearch AI

CleanSearch‑AI transforms Google Search into a fast, clean, ad‑free experience. It removes ads, sponsored blocks, and injected clutter so you can focus on real results. The extension works primarily on your device using local processing, and it can optionally connect to multiple AI providers for enhanced features. If you choose to enable AI features, you supply your own API key. Your key is never collected, stored, or transmitted anywhere except directly to the provider you select.

CleanSearch‑AI automatically removes top and bottom ads, inline sponsored results, shopping ads, product carousels, "related products and services" blocks, and dynamically injected or delayed‑load ads. It also cleans up visual clutter that slows down your search experience.

CleanSearch‑AI is compatible with Chrome, Edge, Brave, and other Chromium‑based browsers.

---

## Features

- **Real‑time ad removal** — Automatically hides top ads, bottom ads, inline sponsored results, shopping ads, product carousels, and "related products and services" blocks
- **Dynamic ad blocking** — Catches delayed‑load and scroll‑triggered ads via MutationObserver
- **Sponsored label cleanup** — Removes orphaned "Sponsored" and "Sponsored results" text labels Google injects into the DOM
- **Optional AI Overview toggle** — Hide or keep Google's AI answer block — your choice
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

CleanSearch‑AI is privacy‑first: it does not track you, collect data, or send information to external servers. All core functionality runs locally in your browser.

- **No data collection** — no analytics, no tracking, no telemetry
- **API keys stay on your device** — stored locally in `chrome.storage.local` and only used to communicate directly with the AI provider you choose
- **Page content is opt‑in** — only sent to the AI when you actively click "Ask" with "Include page content" enabled
- **AI features are optional** — the extension works fully without any API key

---

## License

MIT
