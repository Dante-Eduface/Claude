'use strict';

const $ = (id) => document.getElementById(id);
const FIELDS = ['apiKey', 'model', 'ownName', 'captionSelector'];
const DEFAULT_MODEL = 'claude-haiku-5-5';

function say(text, bad) {
  const m = $('melding');
  m.textContent = text;
  m.className = bad ? 'fout' : '';
}

if (chrome.runtime.getManifest) $('versie').textContent = 'Versie ' + chrome.runtime.getManifest().version;

chrome.storage.local.get(FIELDS).then((v) => {
  for (const f of FIELDS) $(f).value = v[f] || '';
  if (!$('model').value) $('model').value = DEFAULT_MODEL;
});

$('opslaan').addEventListener('click', async () => {
  const out = {};
  for (const f of FIELDS) out[f] = $(f).value.trim();
  if (!out.model) out.model = DEFAULT_MODEL;
  await chrome.storage.local.set(out);
  say('Opgeslagen');
});

$('test').addEventListener('click', async () => {
  const key = $('apiKey').value.trim();
  if (!key) { say('Vul eerst een API-sleutel in', true); return; }
  say('Testen...');
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: $('model').value.trim() || DEFAULT_MODEL,
        max_tokens: 10,
        messages: [{ role: 'user', content: 'Zeg ok.' }],
      }),
    });
    if (res.ok) { say('Verbinding werkt'); return; }
    const json = await res.json().catch(() => ({}));
    say(`Fout ${res.status}: ${(json.error && json.error.message) || 'onbekend'}`, true);
  } catch (e) {
    say('Geen verbinding met api.anthropic.com', true);
  }
});
