'use strict';

const $ = (id) => document.getElementById(id);

const API = 'https://api.anthropic.com/v1/messages';
const DEFAULT_MODEL = 'claude-haiku-5-5';
const SILENCE_MS = 1200;   // zo lang stil na de ander, dan vragen we om een suggestie
const MAX_WAIT_MS = 10000; // praat de ander door, dan vragen we toch minstens zo vaak

// De vaste kern van het paneel: de vier letters van PULL (Rob Snyder). Een script is optioneel en vrije tekst.
const PULL_ROWS = ['Project', 'Urgent', 'List of options', 'Limitations'];
const MAX_SCRIPT = 20000; // tekens die we naar Claude sturen

const ICON = {
  genoeg: '<svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7"/></svg>',
  nu: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="3.5" fill="currentColor" stroke="none"/></svg>',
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
  cfg: { apiKey: '', model: DEFAULT_MODEL },
  sessionScript: '', // door jou geplakt, alleen voor dit gesprek, vrije tekst
  pasteOpen: false,
  clip: '',          // script dat op het klembord staat en nog niet gebruikt of genegeerd is
  clipDismissed: '',
  pull: [],          // vier rijen: { status: genoeg | nu | nog, note }
  playback: '',
  uitkomst: 'onbekend', // onbekend | pull | geen_pull
  positie: '',       // waar we in het script zitten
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
// Elk script ziet er anders uit (delen, vragen, vertakkingen). We lezen het dus niet zelf uit,
// Claude krijgt de tekst zoals je hem plakt.

function resetPull() {
  S.pull = PULL_ROWS.map(() => ({ status: 'nog', note: '' }));
  S.playback = '';
  S.uitkomst = 'onbekend';
  S.positie = '';
}

const hasScript = () => !!S.sessionScript.trim();

function scriptTitle(text) {
  const line = String(text || '').split(/\r?\n/).map((l) => l.replace(/^#+\s*/, '').trim()).find(Boolean) || 'Script';
  return line.length > 48 ? line.slice(0, 47) + '…' : line;
}

async function loadConfig() {
  const v = await chrome.storage.local.get(['apiKey', 'model']);
  S.cfg = { apiKey: (v.apiKey || '').trim(), model: (v.model || '').trim() || DEFAULT_MODEL };
  let sess = {};
  try { sess = await chrome.storage.session.get(['sessionScript']); } catch (e) { /* geen sessieopslag */ }
  S.sessionScript = sess.sessionScript || '';
  render();
}

const ready = () => !!S.cfg.apiKey;

async function setScript(text) {
  const t = String(text || '').trim();
  S.sessionScript = t;
  try {
    if (t) await chrome.storage.session.set({ sessionScript: t });
    else await chrome.storage.session.remove('sessionScript');
  } catch (e) { /* geen sessieopslag, het script blijft in het geheugen */ }
  S.pasteOpen = false;
  S.clip = '';
  S.positie = '';
  S.suggestion = null;
  S.lastKey = '';
  render();
  if (S.entries.length) ask(true);
}

// Lijkt de tekst op een gespreksscript? Delen of stappen, regels als `Dante: "..."`, of koppen met ##.
function looksLikeScript(text) {
  const t = String(text || '');
  if (t.length < 800) return false;
  const lines = t.split(/\r?\n/);
  const parts = lines.filter((l) => /^\s*(deel|part|stap|step)\s*\d/i.test(l)).length;
  const spoken = lines.filter((l) => /^\s*[\p{L}][\p{L} ]{1,24}:\s*["“]/u.test(l)).length;
  const heads = lines.filter((l) => /^#{1,3}\s+\S/.test(l)).length;
  return parts >= 2 || spoken >= 4 || heads >= 2;
}

// Staat er een script op het klembord, dan bieden we het aan.
// De inhoud van het klembord blijft in het geheugen en gaat nergens heen tot jij op Gebruik drukt.
async function checkClipboard() {
  if (S.pasteOpen) return;
  let text = '';
  try { text = await navigator.clipboard.readText(); } catch (e) { return; }
  const t = text.trim();
  if (looksLikeScript(t) && t !== S.sessionScript.trim() && t !== S.clipDismissed) S.clip = t;
  else S.clip = '';
  render();
}

async function pasteScript() {
  let text = '';
  try { text = await navigator.clipboard.readText(); } catch (e) { /* geen toegang, we vragen het in een veld */ }
  if (text && text.trim()) { await setScript(text); return; }
  S.pasteOpen = true;
  render();
  $('plak-tekst').focus();
}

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
  description: 'Geef de volgende vraag voor Dante, de playback en de PULL-stand.',
  input_schema: {
    type: 'object',
    properties: {
      vraag: { type: 'string', description: 'Wat Dante nu kan vragen of zeggen, in de taal van het gesprek.' },
      reden: { type: 'string', description: 'Nederlands, één zin, waarom nu.' },
      citaat: { type: 'string', description: 'Letterlijk stuk uit het transcript van de ander dat aanleiding was, of leeg.' },
      playback: { type: 'string', description: 'De playback in de taal van het gesprek, in de woorden van de ander, met … op elke plek die nog onbekend is. Leeg zolang er nog niets bekend is.' },
      pull: {
        type: 'array',
        description: 'Vier items, in deze volgorde: Project, Urgent, List of options, Limitations.',
        items: {
          type: 'object',
          properties: {
            status: { type: 'string', enum: ['genoeg', 'nu', 'nog'] },
            noot: { type: 'string', description: 'Wat we al weten, maximaal 8 woorden in de woorden van de ander, of leeg.' },
          },
          required: ['status'],
        },
      },
      uitkomst: { type: 'string', enum: ['onbekend', 'pull', 'geen_pull'] },
      positie: { type: 'string', description: 'Alleen met script: de eerste 4 tot 10 woorden, letterlijk uit het script, van de regel waar het gesprek nu zit of die Dante nu kan zeggen. Anders leeg.' },
    },
    required: ['vraag', 'reden', 'citaat', 'playback', 'pull', 'uitkomst', 'positie'],
  },
};

const RULES = [
  '- Geef één volgende vraag of zin die Dante hardop kan zeggen, in de taal waarin het gesprek gevoerd wordt (meestal Engels). Maximaal 25 woorden, spreektaal, geen opsommingen.',
  '- Pas de vraag aan op wat de ander net zei. Gebruik hun woorden en cijfers terug.',
  '- Stel geen vraag waarvan het antwoord al in het transcript staat.',
  '- Open vragen met een vraagwoord. Nooit afsluiten met "klopt dat?", "herkenbaar?" of "zou dat interessant zijn?". Budget en beslissers indirect bevragen.',
  '- Verzin geen productclaims, prijzen, voorwaarden, klantnamen of cijfers over Eduface. Staat het niet in het script of in het transcript, dan zeg je het niet.',
  '- "reden": één zin in het Nederlands, maximaal 20 woorden. Noem de ander bij voornaam of als "de ander", nooit met hij of zij.',
  '- "citaat": een kort letterlijk stuk (maximaal 20 woorden) uit de woorden van de ander dat deze vraag aanleiding gaf. Leeg als dat er niet is.',
];

const PULL_UITLEG = [
  'PULL (Rob Snyder, The Power of Pull). Iemand heeft PULL als een onvermijdelijk project botst op opties die niet werken. Vier letters:',
  '- Project: wat probeert de ander te bereiken, los van enig product ("beoordelingstijd omlaag", niet "een tool kopen").',
  '- Urgent: waarom staat het nu bovenaan en wanneer moet het af zijn. Een trigger of deadline, geen "belangrijk".',
  '- List of options: wat hebben ze al bekeken of gedaan (ChatGPT, zelf doen, een andere tool, niets).',
  '- Limitations: waarom die opties niet genoeg zijn.',
  'Dit is GEEN PULL: pijn of klagen, enthousiasme, complimenten, hypothetische vragen ("kan het ook...?"), "interessant, stuur maar een offerte". Klagen is niet overstappen.',
  'Mooie vragen: "What are you trying to accomplish right now?", "What moved this to the top of your list?", "When must it be done?", "What have you looked into so far?", "Are your existing options good enough?", "What did I get wrong?".',
].join('\n');

const MEDDICC_UITLEG = [
  'MEDDICC is kennis voor het vervolg, niet voor het begin. Pas als er PULL is vraag je er indirect naar: Metrics (wat moet veranderen, in cijfers), Economic Buyer (wie tekent), Decision Criteria en Decision Process (hoe gaat de beslissing, wat moet hij zien), Champion (wie draagt dit intern; de persoon met PULL), Competition (wat is het alternatief).',
].join('\n');

const OUTPUT_UITLEG = [
  '"pull": voor elke letter de stand. "genoeg" als uit het transcript blijkt wat het is, "nu" voor de letter waar Dante nu naar moet vragen (precies één, tenzij alles genoeg is), anders "nog". Het "noot"-veld zegt in maximaal 8 woorden wat we al weten. Een letter die genoeg was blijft genoeg, tenzij de ander het corrigeert.',
  '"playback": één tot drie zinnen in de woorden van de ander, in de taal van het gesprek, in dit patroon: "You are trying to [project]. It has to happen [urgent, wanneer en waarom]. You looked at [opties], but that is not good enough because [limitations]." Zet "…" op elke plek die nog niet bekend is. Verzin niets. Is er nog niets bekend, laat het veld dan leeg. Zijn alle vier de letters genoeg, laat de volgende zin dan de controle zijn: "Have I understood that correctly? What did I get wrong?"',
  '"uitkomst": "pull" als de ander zelf iets onvermijdelijks beschrijft waar opties niet werken en er een eigen tijdlijn is. "geen_pull" als het gesprek duidelijk laat zien dat er niets PULL-achtigs is (alles in de verre toekomst, geen opties bekeken, "nice to have"). Anders "onbekend". Bij twijfel "onbekend".',
].join('\n');

function volgendeStap() {
  return hasScript()
    ? 'Wat de volgende stap is bij PULL en bij geen PULL staat in het script. Volg dat.'
    : [
      'Geen script, dus gebruik Dante\'s standaard:',
      '- Er is PULL, maar de ander zit laag in de organisatie en tekent niet: stel een webinar voor als volgende stap, in hun woorden ("you said X has to happen by Y, what if we ran a session for your team on it"). Verzin geen datum, duur of inhoud. Vraag daarna wie er nog bij zou moeten zijn.',
      '- Er is PULL en de ander beslist zelf of is de champion: vraag naar het besluitproces en de volgende stap.',
      '- Geen PULL: geef een nette afsluiting, vriendelijk, zonder te pushen, en laat de deur open.',
    ].join('\n');
}

function systemPrompt() {
  const intro = 'Je bent een live salescoach voor Dante van Eduface (een AI-platform voor beoordelen en feedback in het hoger onderwijs). Je leest mee met een lopend gesprek op Google Meet. Dante voert een PULL-gesprek: hij zoekt uit of de ander PULL heeft, in plaats van te overtuigen. Je geeft hem steeds één ding: wat hij nu kan vragen of zeggen.';
  const parts = [intro, '', PULL_UITLEG, '', MEDDICC_UITLEG, ''];
  if (hasScript()) {
    const text = S.sessionScript.length > MAX_SCRIPT ? S.sessionScript.slice(0, MAX_SCRIPT) : S.sessionScript;
    parts.push(
      'Dante heeft een script geplakt voor dit gesprek. Elk script ziet er anders uit: delen, vragen, vertakkingen. Lees het zoals een mens het leest:',
      '- Regels als Naam: "..." zijn zinnen om te zeggen. Zeg die zin zo veel mogelijk letterlijk, met de plekken tussen [ ] of … ingevuld vanuit het gesprek.',
      '- "kies er één" of A/B/C: kies de variant die nu het best past. Vervolgvragen (1.1, 2.1) horen bij hun vraag.',
      '- "(als hij/zij dit zegt)" is een vertakking: staat de ander net in dat geval, geef dan het antwoord uit het script.',
      '- [Stil zijn] en [Speel terug] zijn aanwijzingen, geen zinnen. [Speel terug] is een playback-moment.',
      '- Een PULL-kompas of "niet in volgorde" betekent: pak de letter die nog niet genoeg is en de vraag die daarbij hoort.',
      '- Regels bovenaan (naam, functie, eerdere mail) zijn achtergrond over de ander, geen zinnen. Namen van collega\'s in het script (zoals Jeroen) zijn Eduface, niet de ander. Moet iemand anders dan Dante de zin zeggen, zeg dat dan in "reden".',
      '- Het script is een hulpmiddel, PULL leidt. Zegt de ander iets PULL-achtigs, ga daar dan op door, ook als het script elders zit.',
      '- Een prijs, voorwaarde of toezegging noem je alleen als hij zo in het script staat.',
      '',
      '"positie": de eerste 4 tot 10 woorden, letterlijk overgenomen, van de scriptregel waar het gesprek nu zit of die Dante nu kan zeggen. Zo markeert het paneel die regel.',
      '',
      'SCRIPT:',
      text,
      '',
      'EINDE SCRIPT',
      '',
      volgendeStap(),
    );
  } else {
    parts.push(
      'Dante heeft geen script geplakt. Je coacht op PULL zonder script. Laat "positie" leeg.',
      '',
      volgendeStap(),
    );
  }
  parts.push('', 'Regels:', ...RULES, OUTPUT_UITLEG);
  return parts.join('\n');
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
  const rows = PULL_ROWS.map((n, i) => `${n}: ${S.pull[i].status}${S.pull[i].note ? ` (${S.pull[i].note})` : ''}`).join('; ');
  return `${rows}. Uitkomst: ${S.uitkomst}.${S.playback ? ` Vorige playback: ${S.playback}` : ''}`;
}

class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

async function callClaude(signal) {
  const body = {
    model: S.cfg.model,
    max_tokens: 800,
    system: [{ type: 'text', text: systemPrompt(), cache_control: { type: 'ephemeral' } }],
    tools: [TOOL],
    tool_choice: { type: 'tool', name: 'suggest' },
    messages: [{
      role: 'user',
      content: `Vorige stand: ${previousState()}\n\nTranscript, onderaan het nieuwste:\n${transcriptText()}`,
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
  if (!block || !block.input || typeof block.input.vraag !== 'string' || !Array.isArray(block.input.pull)) throw new ApiError(0, 'Onverwacht antwoord');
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
  const prev = S.pull.slice();
  const next = PULL_ROWS.map((_, i) => {
    const item = out.pull[i] || {};
    const status = ['genoeg', 'nu', 'nog'].includes(item.status) ? item.status : 'nog';
    return { status, note: String(item.noot || '').trim() };
  });
  // precies één "nu": de eerste, de rest wordt "nog"
  let seen = false;
  next.forEach((r) => { if (r.status === 'nu') { if (seen) r.status = 'nog'; seen = true; } });
  // een letter die genoeg was blijft genoeg, tenzij het model hem bewust terugzet met een nieuwe noot
  next.forEach((r, i) => {
    if (prev[i].status === 'genoeg' && r.status !== 'genoeg' && !r.note) { r.status = 'genoeg'; r.note = prev[i].note; }
  });
  S.pull = next;
  S.playback = String(out.playback || '').trim();
  S.uitkomst = ['pull', 'geen_pull'].includes(out.uitkomst) ? out.uitkomst : 'onbekend';
  S.positie = hasScript() ? String(out.positie || '').trim() : '';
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
  if (!S.cfg.apiKey) return ['idle', 'API-sleutel nodig'];
  if (S.paused) return ['idle', 'Gepauzeerd'];
  if (S.error) return ['fout', S.error];
  if (!S.captions) return ['idle', 'Ondertitels lijken uit te staan, toets C in Meet'];
  return ['ok', 'Ondertitels lezen'];
}

const UITKOMST = { pull: 'Er is PULL', geen_pull: 'Geen PULL' };

function renderPull() {
  const list = $('pull');
  list.textContent = '';
  PULL_ROWS.forEach((name, i) => {
    const r = S.pull[i] || { status: 'nog', note: '' };
    const li = document.createElement('li');
    li.className = `stap ${r.status}`;
    if (r.status === 'nu') li.setAttribute('aria-current', 'step');
    const icon = document.createElement('span');
    icon.innerHTML = ICON[r.status]; // vaste constante, geen invoer
    const naam = document.createElement('span');
    naam.className = 'naam';
    naam.textContent = name;
    const noot = document.createElement('span');
    noot.className = 'noot';
    noot.textContent = r.note || (r.status === 'nu' ? 'hier vragen' : r.status === 'genoeg' ? 'genoeg' : 'nog niet');
    li.append(icon.firstChild, naam, noot);
    list.append(li);
  });
  const u = $('uitkomst');
  u.textContent = UITKOMST[S.uitkomst] || '';
  u.hidden = !UITKOMST[S.uitkomst];
}

function renderPlayback() {
  const box = $('playback-blok');
  const p = $('playback');
  p.textContent = '';
  if (!S.playback) { box.hidden = true; return; }
  box.hidden = false;
  S.playback.split(/(…|\.\.\.)/).forEach((part) => {
    if (part === '…' || part === '...') {
      const slot = document.createElement('span');
      slot.className = 'slot';
      slot.textContent = '…';
      p.append(slot);
    } else if (part) p.append(part);
  });
}

// Het script staat in het paneel zelf, met de regel waar je nu zit gemarkeerd.
const KOP = /^\s*(#{1,3}\s|(deel|part|stap|step)\s*\d)/i;

function findLine(lines, fragment) {
  const f = normText(fragment || '');
  if (f.length < 6) return -1;
  let hit = lines.findIndex((l) => normText(l).startsWith(f));
  if (hit < 0) hit = lines.findIndex((l) => normText(l).includes(f));
  return hit;
}

let scriptShown = '';
let scriptMark = -2;

function renderScript() {
  const has = hasScript();
  $('script-kop').textContent = has ? scriptTitle(S.sessionScript) : 'Script';
  $('wis').hidden = !has;
  $('plak').textContent = has ? 'Ander script' : 'Plak script';
  $('script-leeg').hidden = has;
  const view = $('script-tekst');
  view.hidden = !has;
  if (!has) { view.textContent = ''; scriptShown = ''; scriptMark = -2; return; }
  const lines = S.sessionScript.split(/\r?\n/);
  if (scriptShown !== S.sessionScript) {
    view.textContent = '';
    lines.forEach((l, i) => {
      if (!l.trim()) return;
      const p = document.createElement('p');
      p.dataset.i = String(i);
      p.className = KOP.test(l) ? 'sk' : 'sr';
      p.textContent = l.replace(/^#{1,3}\s*/, '');
      view.append(p);
    });
    scriptShown = S.sessionScript;
    scriptMark = -2;
  }
  const mark = S.positie ? findLine(lines, S.positie) : -1;
  if (mark !== scriptMark) {
    view.querySelectorAll('.nu').forEach((e) => e.classList.remove('nu'));
    const el = mark >= 0 ? view.querySelector(`[data-i="${mark}"]`) : null;
    if (el) {
      el.classList.add('nu');
      el.setAttribute('aria-current', 'true');
      const top = el.offsetTop - view.offsetTop - (view.clientHeight - el.offsetHeight) / 3;
      view.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
    scriptMark = mark;
  }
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
  $('plak-veld').hidden = !S.pasteOpen;
  $('klembord').hidden = !S.clip;
  if (S.clip) $('klembord-tekst').textContent = `Script op je klembord: ${scriptTitle(S.clip)}`;
  renderPlayback();
  renderPull();
  renderScript();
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

chrome.storage.onChanged.addListener((_changes, area) => { if (area === 'local') loadConfig(); });

$('pauze').addEventListener('click', togglePause);
$('opties').addEventListener('click', () => chrome.runtime.openOptionsPage());
$('plak').addEventListener('click', pasteScript);
$('wis').addEventListener('click', () => setScript(''));
$('plak-gebruik').addEventListener('click', () => setScript($('plak-tekst').value));
$('klembord-gebruik').addEventListener('click', () => setScript(S.clip));
$('klembord-negeer').addEventListener('click', () => { S.clipDismissed = S.clip; S.clip = ''; render(); });
$('plak-annuleer').addEventListener('click', () => { S.pasteOpen = false; render(); });
document.addEventListener('keydown', (e) => {
  if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
  if (e.key === 'n' || e.key === 'N') ask(true);
  if (e.key === 'p' || e.key === 'P') togglePause();
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) { hello(); checkClipboard(); } });
window.addEventListener('focus', checkClipboard);

resetPull();
setInterval(renderClock, 1000);
loadConfig().then(hello).then(checkClipboard);
