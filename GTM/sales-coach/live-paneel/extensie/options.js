'use strict';

const $ = (id) => document.getElementById(id);
const FIELDS = ['apiKey', 'model', 'script', 'extra', 'ownName', 'captionSelector'];
const DEFAULT_MODEL = 'claude-haiku-5-5';

function say(text, bad) {
  const m = $('melding');
  m.textContent = text;
  m.className = bad ? 'fout' : '';
}

function countSteps() {
  const n = $('script').value.split(/\r?\n/).filter((l) => /^#{1,3}\s+\S/.test(l)).length;
  $('telling').textContent = n
    ? `${n} ${n === 1 ? 'stap' : 'stappen'} gevonden.`
    : 'Zet boven elke stap een regel die begint met ##. Wat eronder staat leest Claude als de inhoud van die stap.';
}

chrome.storage.local.get(FIELDS).then((v) => {
  for (const f of FIELDS) $(f).value = v[f] || '';
  if (!$('model').value) $('model').value = DEFAULT_MODEL;
  countSteps();
});

$('script').addEventListener('input', countSteps);

$('opslaan').addEventListener('click', async () => {
  const out = {};
  for (const f of FIELDS) out[f] = $(f).value.trim();
  if (!out.model) out.model = DEFAULT_MODEL;
  // het script bewaren we zoals getypt, zonder de regeleinden te trimmen
  out.script = $('script').value;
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
