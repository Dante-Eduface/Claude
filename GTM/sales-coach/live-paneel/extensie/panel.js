'use strict';

const $ = (id) => document.getElementById(id);

const API = 'https://api.anthropic.com/v1/messages';
const DEFAULT_MODEL = 'claude-haiku-5-5';
const SILENCE_MS = 1200;   // zo lang stil na de ander, dan vragen we om een suggestie
const MAX_WAIT_MS = 10000; // praat de ander door, dan vragen we toch minstens zo vaak

const ICON = {
  klaar: '<svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7"/></svg>',
  nu: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="3.5" fill="currentColor" stroke="none"/></svg>',
  overgeslagen: '<svg viewBox="0 0 16 16"><path d="M4 8h8"/></svg>',
  nog: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="4.5"/></svg>',
  pauze: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M5.5 3.5v9M10.5 3.5v9"/></svg>',
  hervat: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"><path d="M5 3.5v9l7-4.5z"/></svg>',
};

const S = {
  entries: [],
  t0: 0,
  captions: false,
  paused: false,
  tabId: null,
  cfg: { apiKey: '', model: DEFAULT_MODEL, script: '', extra: '' },
  steps: [],
  statuses: [],
  notes: [],
  suggestion: null,
  suggestedAt: 0,
  inflight: false,
  rerun: false,
  timer: 0,
  pendingSince: 0,
  lastKey: '',
  error: '',
};

// ---- Script -----------------------------------------------------------------

function parseScript(text) {
  const raw = String(text || '');
  const steps = [];
  let cur = null;
  for (const line of raw.split(/\r?\n/)) {
    const m = /^#{1,3}\s+(.+?)\s*$/.exec(line);
    if (m) { cur = { name: m[1], body: [] }; steps.push(cur); }
    else if (cur) cur.body.push(line);
  }
  if (!steps.length && raw.trim()) steps.push({ name: 'Script', body: raw.split(/\r?\n/) });
  return steps.map((s) => ({ name: s.name, body: s.body.join('\n').trim() }));
}

function resetSteps() {
  S.statuses = S.steps.map(() => 'nog');
  S.notes = S.steps.map(() => '');
}

async function loadConfig() {
  const v = await chrome.storage.local.get(['apiKey', 'model', 'script', 'extra']);
  S.cfg = {
    apiKey: (v.apiKey || '').trim(),
    model: (v.model || '').trim() || DEFAULT_MODEL,
    script: v.script || '',
    extra: (v.extra || '').trim(),
  };
  const before = JSON.stringify(S.steps.map((s) => s.name));
  S.steps = parseScript(S.cfg.script);
  if (JSON.stringify(S.steps.map((s) => s.name)) !== before) resetSteps();
  render();
}

const ready = () => !!S.cfg.apiKey && S.steps.length > 0;

// ---- Tijd en tekst -------------------------------------------------------------

function clock(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

const normText = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, '').replace(/\s+/g, ' ').trim();

function firstName(name) {
  const w = (name || '').trim().split(/\s+/)[0];
  return w || 'Ander';
}

function quoteTime(quote) {
  const q = normText(quote || '');
  if (q.length < 8) return null;
  for (let i = S.entries.length - 1; i >= 0; i--) {
    const e = S.entries[i];
    if (!e.self && normText(e.text).includes(q)) return e.t;
  }
  return null;
}

// ---- Claude -------------------------------------------------------------------

const TOOL = {
  name: 'suggest',
  description: 'Geef de volgende vraag voor Dante en de stand van het script.',
  input_schema: {
    type: 'object',
    properties: {
      vraag: { type: 'string', description: 'Wat Dante nu kan vragen of zeggen, in de taal van het gesprek.' },
      reden: { type: 'string', description: 'Nederlands, één zin, waarom nu.' },
      citaat: { type: 'string', description: 'Letterlijk stuk uit het transcript van de ander dat aanleiding was, of leeg.' },
      stappen: {
        type: 'array',
        description: 'Eén item per scriptstap, in dezelfde volgorde.',
        items: {
          type: 'object',
          properties: {
            status: { type: 'string', enum: ['klaar', 'nu', 'overgeslagen', 'nog'] },
            noot: { type: 'string', description: 'Alleen bij overgeslagen: maximaal 4 woorden waarom.' },
          },
          required: ['status'],
        },
      },
    },
    required: ['vraag', 'reden', 'citaat', 'stappen'],
  },
};

function systemPrompt() {
  const script = S.steps.map((s, i) => `${i + 1}. ${s.name}\n${s.body}`.trim()).join('\n\n');
  return [
    'Je bent een live salescoach voor Dante van Eduface (een AI-platform voor beoordelen en feedback in het hoger onderwijs). Je leest mee met een lopend gesprek op Google Meet en geeft Dante steeds één ding: wat hij nu kan vragen of zeggen.',
    '',
    'Het script van Dante, stappen in volgorde:',
    script,
    '',
    'Regels:',
    '- Geef één volgende vraag of zin die Dante hardop kan zeggen, in de taal waarin het gesprek gevoerd wordt (meestal Engels). Maximaal 25 woorden, spreektaal, geen opsommingen.',
    '- Kies uit het script wat nu logisch is en pas het aan op wat de ander net zei. Gebruik hun woorden en cijfers terug.',
    '- Stel geen vraag waarvan het antwoord al in het transcript staat.',
    '- Open vragen met een vraagwoord. Nooit afsluiten met "klopt dat?", "herkenbaar?" of "zou dat interessant zijn?". Budget en beslissers indirect bevragen.',
    '- Staat er in de huidige scriptstap een vaste zin die Dante moet zeggen, geef dan die zin.',
    '- Verzin geen productclaims, prijzen, klantnamen of cijfers over Eduface. Staat het niet in het script, dan zeg je het niet.',
    '- "reden": één zin in het Nederlands, maximaal 20 woorden. Noem de ander bij voornaam of als "de ander", nooit met hij of zij.',
    '- "citaat": een kort letterlijk stuk (maximaal 20 woorden) uit de woorden van de ander dat deze vraag aanleiding gaf. Leeg als dat er niet is.',
    '- "stappen": per scriptstap de stand. "klaar" alleen als het doel van de stap uit het transcript blijkt. "nu" voor de stap waar het gesprek nu zit, precies één. "overgeslagen" als de ander het doel al beantwoordde zonder dat Dante de stap deed, met een noot van maximaal 4 woorden. Anders "nog". Een stap die eerder klaar of overgeslagen was blijft dat.',
    S.cfg.extra ? `\nExtra instructies van Dante:\n${S.cfg.extra}` : '',
  ].join('\n');
}

function transcriptText() {
  const lines = [];
  let size = 0;
  for (let i = S.entries.length - 1; i >= 0; i--) {
    const e = S.entries[i];
    const line = `[${clock(e.t)}] ${e.self ? 'Dante' : (e.speaker || 'Ander')}: ${e.text}`;
    size += line.length;
    if (size > 14000) break;
    lines.unshift(line);
  }
  return lines.join('\n');
}

function previousState() {
  return S.steps.map((s, i) => `${i + 1}. ${s.name}: ${S.statuses[i]}`).join('; ');
}

class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

async function callClaude(signal) {
  const body = {
    model: S.cfg.model,
    max_tokens: 600,
    system: [{ type: 'text', text: systemPrompt(), cache_control: { type: 'ephemeral' } }],
    tools: [TOOL],
    tool_choice: { type: 'tool', name: 'suggest' },
    messages: [{
      role: 'user',
      content: `Vorige stand van het script: ${previousState()}\n\nTranscript, onderaan het nieuwste:\n${transcriptText()}`,
    }],
  };
  const res = await fetch(API, {
    method: 'POST',
    signal,
    headers: {
      'content-type': 'application/json',
      'x-api-key': S.cfg.apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, (json.error && json.error.message) || `HTTP ${res.status}`);
  const block = (json.content || []).find((b) => b.type === 'tool_use');
  if (!block || !block.input || typeof block.input.vraag !== 'string') throw new ApiError(0, 'Onverwacht antwoord');
  return block.input;
}

function explain(e) {
  if (e && e.name === 'AbortError') return 'Claude reageert te traag';
  if (e instanceof ApiError) {
    if (e.status === 401 || e.status === 403) return 'API-sleutel afgewezen';
    if (e.status === 404) return 'Model niet gevonden, check de instellingen';
    if (e.status === 429) return 'Te veel verzoeken, wacht even';
    if (e.status >= 500) return 'Claude is even onbereikbaar';
    return 'Claude gaf een fout';
  }
  return 'Geen verbinding met Claude';
}

function applySuggestion(out) {
  const n = S.steps.length;
  const prev = S.statuses.slice();
  const next = [];
  const notes = [];
  for (let i = 0; i < n; i++) {
    const item = (out.stappen && out.stappen[i]) || {};
    let st = ['klaar', 'nu', 'overgeslagen', 'nog'].includes(item.status) ? item.status : 'nog';
    // klaar en overgeslagen blijven staan
    if (prev[i] === 'klaar' || prev[i] === 'overgeslagen') st = prev[i];
    next.push(st);
    notes.push(st === 'overgeslagen' ? (item.noot || S.notes[i] || 'overgeslagen') : '');
  }
  // precies één "nu": de eerste, de rest wordt "nog"
  let seen = false;
  for (let i = 0; i < n; i++) {
    if (next[i] === 'nu') { if (seen) next[i] = 'nog'; seen = true; }
  }
  S.statuses = next;
  S.notes = notes;
  S.suggestion = {
    vraag: out.vraag.trim(),
    reden: (out.reden || '').trim(),
    citaat: (out.citaat || '').trim(),
    citaatT: quoteTime(out.citaat),
  };
  S.suggestedAt = Date.now();
}

// ---- Wanneer vragen we een suggestie --------------------------------------------

function schedule() {
  clearTimeout(S.timer);
  if (S.paused || !ready()) return;
  const last = S.entries[S.entries.length - 1];
  if (!last || last.self) return; // wacht tot de ander iets zegt
  const now = Date.now();
  if (!S.pendingSince) S.pendingSince = now;
  const wait = Math.min(SILENCE_MS, Math.max(0, MAX_WAIT_MS - (now - S.pendingSince)));
  S.timer = setTimeout(() => ask(false), wait);
}

async function ask(force) {
  clearTimeout(S.timer);
  if (S.paused || !ready()) return;
  const last = S.entries[S.entries.length - 1];
  if (!last) return;
  if (S.inflight) { S.rerun = true; return; }
  const key = `${S.entries.length}:${last.text}`;
  if (!force && key === S.lastKey) return;
  S.lastKey = key;
  S.pendingSince = 0;
  S.inflight = true;
  S.rerun = false;
  const ctrl = new AbortController();
  const to = setTimeout(() => ctrl.abort(), 15000);
  try {
    applySuggestion(await callClaude(ctrl.signal));
    S.error = '';
  } catch (e) {
    S.error = explain(e);
  } finally {
    clearTimeout(to);
    S.inflight = false;
    render();
    if (S.rerun) schedule();
  }
}

// ---- Weergave -----------------------------------------------------------------

function status() {
  if (!S.cfg.apiKey || !S.steps.length) return ['idle', 'Instellingen nodig'];
  if (S.paused) return ['idle', 'Gepauzeerd'];
  if (S.error) return ['fout', S.error];
  if (!S.captions) return ['idle', 'Ondertitels lijken uit te staan, toets C in Meet'];
  return ['ok', 'Ondertitels lezen'];
}

function renderSteps() {
  const list = $('stappen');
  list.textContent = '';
  S.steps.forEach((s, i) => {
    const st = S.statuses[i] || 'nog';
    const li = document.createElement('li');
    li.className = `stap ${st}`;
    if (st === 'nu') li.setAttribute('aria-current', 'step');
    const icon = document.createElement('span');
    icon.innerHTML = ICON[st]; // vaste constante, geen invoer
    const naam = document.createElement('span');
    naam.className = 'naam';
    naam.textContent = s.name;
    const noot = document.createElement('span');
    noot.className = 'noot';
    noot.textContent = st === 'overgeslagen' ? (S.notes[i] || 'overgeslagen') : st;
    li.append(icon.firstChild, naam, noot);
    list.append(li);
  });
}

function renderWords() {
  const box = $('regels');
  box.textContent = '';
  const tail = S.entries.slice(-3);
  tail.forEach((e, i) => {
    const p = document.createElement('p');
    p.className = 'regel' + (i === tail.length - 1 ? ' laatste' : '');
    const wie = document.createElement('span');
    wie.className = 'wie';
    wie.textContent = e.self ? 'Jij' : firstName(e.speaker);
    const tekst = document.createElement('span');
    tekst.textContent = e.text;
    p.append(wie, tekst);
    box.append(p);
  });
}

function renderQuestion() {
  const sug = S.suggestion;
  const h1 = $('vraag-tekst');
  if (sug) {
    h1.textContent = sug.vraag;
    h1.lang = '';
    $('reden').textContent = sug.reden;
    const c = $('citaat');
    c.textContent = '';
    if (sug.citaat) {
      c.append(`“${sug.citaat}”`);
      if (sug.citaatT !== null) {
        const cite = document.createElement('cite');
        cite.style.fontStyle = 'normal';
        cite.textContent = ' ' + clock(sug.citaatT);
        c.append(cite);
      }
    }
    $('reden-blok').hidden = false;
  } else {
    h1.textContent = S.captions
      ? 'Zodra de ander iets zegt, staat hier je volgende vraag.'
      : 'Zet ondertitels aan in Meet (toets C) en begin het gesprek.';
    $('reden-blok').hidden = true;
  }
}

function renderClock() {
  $('timer').textContent = S.t0 ? clock(Date.now() - S.t0) : '0:00';
  $('leeftijd').textContent = S.suggestion
    ? `${Math.max(0, Math.round((Date.now() - S.suggestedAt) / 1000))} s geleden`
    : '';
}

function render() {
  document.body.dataset.state = ready() ? 'live' : 'setup';
  const [kind, tekst] = status();
  $('status').dataset.kind = kind;
  $('status-tekst').textContent = tekst;
  $('pauze-icoon').innerHTML = ICON[S.paused ? 'hervat' : 'pauze']; // vaste constante
  $('pauze-tekst').textContent = S.paused ? 'Hervat' : 'Pauzeer';
  renderQuestion();
  renderSteps();
  renderWords();
  renderClock();
}

// ---- Berichten met het Meet-tabblad ---------------------------------------------

function applyUpdate(msg) {
  if (msg.start > S.entries.length) { hello(); return; } // we misten iets, haal alles op
  S.entries.length = msg.start;
  S.entries.push(...msg.entries);
  S.t0 = msg.t0 || S.t0;
  S.captions = true;
  render();
  schedule();
}

function applySnapshot(snap) {
  S.entries = snap.entries || [];
  S.t0 = snap.t0 || 0;
  S.captions = !!snap.captions;
  S.paused = !!snap.paused;
  render();
  schedule();
}

async function findTab() {
  const tabs = await chrome.tabs.query({ url: 'https://meet.google.com/*' });
  return tabs.find((t) => t.active) || tabs[0] || null;
}

async function hello() {
  try {
    const tab = await findTab();
    if (!tab) { S.captions = false; render(); return; }
    S.tabId = tab.id;
    const snap = await chrome.tabs.sendMessage(tab.id, { type: 'hello' });
    if (snap) applySnapshot(snap);
  } catch (e) {
    // Het Meet-tabblad is van voor de installatie: herlaad het tabblad.
  }
}

function togglePause() {
  S.paused = !S.paused;
  if (S.tabId !== null) chrome.tabs.sendMessage(S.tabId, { type: 'pause', paused: S.paused }).catch(() => {});
  if (S.paused) clearTimeout(S.timer);
  render();
  if (!S.paused) schedule();
}

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (!msg || !msg.type) return;
  if (sender && sender.tab) S.tabId = sender.tab.id;
  if (msg.type === 'update') applyUpdate(msg);
  else if (msg.type === 'status') { S.captions = msg.captions; S.paused = msg.paused; render(); }
  else if (msg.type === 'toggle-pause') togglePause();
});

chrome.storage.onChanged.addListener(() => { loadConfig(); });

$('pauze').addEventListener('click', togglePause);
$('opties').addEventListener('click', () => chrome.runtime.openOptionsPage());
document.addEventListener('keydown', (e) => {
  if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
  if (e.key === 'n' || e.key === 'N') ask(true);
  if (e.key === 'p' || e.key === 'P') togglePause();
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) hello(); });

setInterval(renderClock, 1000);
loadConfig().then(hello);
