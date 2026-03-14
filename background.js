// background.js — Service Worker
// Routes AI API calls for all providers (avoids CORS from content scripts)

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'AI_QUERY') {
    handleAIQuery(message)
      .then(sendResponse)
      .catch(err => sendResponse({ error: err.message }));
    return true; // keep message channel open for async response
  }
});

async function handleAIQuery({ provider, model, apiKey, messages }) {
  switch (provider) {
    case 'openai':
      return callOpenAICompatible('https://api.openai.com/v1/chat/completions', model, apiKey, messages);
    case 'grok':
      return callOpenAICompatible('https://api.x.ai/v1/chat/completions', model, apiKey, messages);
    case 'anthropic':
      return callAnthropic(model, apiKey, messages);
    case 'gemini':
      return callGemini(model, apiKey, messages);
    default:
      throw new Error('Unknown provider: ' + provider);
  }
}

async function callOpenAICompatible(url, model, apiKey, messages) {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ model, messages }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `API error ${res.status}`);
  }
  const data = await res.json();
  return { text: data.choices[0].message.content };
}

async function callAnthropic(model, apiKey, messages) {
  const systemMsg = messages.find(m => m.role === 'system')?.content;
  const userMessages = messages.filter(m => m.role !== 'system');
  const body = { model, max_tokens: 2048, messages: userMessages };
  if (systemMsg) body.system = systemMsg;

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `API error ${res.status}`);
  }
  const data = await res.json();
  return { text: data.content[0].text };
}

async function callGemini(model, apiKey, messages) {
  const systemInstruction = messages.find(m => m.role === 'system')?.content;
  const contents = messages
    .filter(m => m.role !== 'system')
    .map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

  const body = { contents };
  if (systemInstruction) {
    body.system_instruction = { parts: [{ text: systemInstruction }] };
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `API error ${res.status}`);
  }
  const data = await res.json();
  return { text: data.candidates[0].content.parts[0].text };
}
