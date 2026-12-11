'use strict';

// Leest de live ondertitels van Google Meet en stuurt ze naar het zijpaneel.
// Meet heeft hier geen API voor, dus dit leest de pagina. Verandert Meet zijn
// opmaak, dan is de reservekeuze een eigen selector in de instellingen.

(() => {
  if (window.__edufaceLiveLoaded) return;
  window.__edufaceLiveLoaded = true;

  const SELF = /^(you|jij|u|je|tú|tu|du|vous|ich|você)$/i;
  const REGION_LABEL = /caption|ondertitel|untertitel|sous-titre|subt[ií]tulo|sottotitol|legenda/i;
  const CC_ON_LABEL = /(turn off|zet.*uit|uitzetten|schakel.*uit|ausschalten|desactiv|d[ée]sactiver).*(caption|ondertitel|untertitel|sous-titre|subt[ií]tulo)/i;
  const ICON_LINE = /^[a-z]+(?:_[a-z]+)+$/; // Material-iconen komen als tekst mee, bijv. "arrow_downward"

  const state = {
    entries: [],
    t0: 0,
    paused: false,
    captions: false,
    selector: '',
    ownName: '',
    dirty: -1,
    baseline: null, // na hervatten: wat er al op het scherm stond en dus niet meetelt
  };

  // ---- Hulpfuncties ---------------------------------------------------------

  function lines(el) {
    return (el.innerText || '')
      .split('\n')
      .map((s) => s.replace(/\s+/g, ' ').trim())
      .filter(Boolean);
  }

  function isSelf(name) {
    if (!name) return false;
    if (SELF.test(name)) return true;
    return !!state.ownName && name.toLowerCase().startsWith(state.ownName.toLowerCase());
  }

  function findRegion() {
    if (state.selector) {
      try {
        const el = document.querySelector(state.selector);
        if (el) return el;
      } catch (e) { /* ongeldige selector, negeren */ }
    }
    for (const el of document.querySelectorAll('[role="region"][aria-label]')) {
      if (REGION_LABEL.test(el.getAttribute('aria-label'))) return el;
    }
    return document.querySelector('[jsname="dsyhDe"]');
  }

  function captionsSwitchedOn() {
    for (const b of document.querySelectorAll('button[aria-label]')) {
      if (CC_ON_LABEL.test(b.getAttribute('aria-label'))) return true;
    }
    return false;
  }

  // ---- Blokken lezen: per spreker een naam en de tekst -----------------------

  function blocksOf(region) {
    const imgs = [...region.querySelectorAll('img')];
    const out = [];
    for (const img of imgs) {
      let el = img.parentElement;
      let found = null;
      while (el) {
        if (el.querySelectorAll('img').length > 1) break; // te ver omhoog, meerdere sprekers
        if (lines(el).length >= 2) { found = el; break; }
        if (el === region) break;
        el = el.parentElement;
      }
      if (found && !out.includes(found)) out.push(found);
    }
    if (out.length) return out;

    // Geen avatars: kinderen van de diepste container met meerdere kinderen.
    let box = region;
    while (box.children.length === 1) box = box.children[0];
    return [...box.children].filter((el) => lines(el).length >= 1);
  }

  function parseBlock(el) {
    const ls = lines(el).filter((l) => !ICON_LINE.test(l));
    if (!ls.length) return null;
    if (ls.length === 1) return { speaker: '', text: ls[0] };
    return { speaker: ls[0], text: ls.slice(1).join(' ') };
  }

  // ---- Samenvoegen: Meet past dezelfde regel steeds op zijn plek aan -----------

  const norm = (s) => s.toLowerCase().replace(/\s+/g, ' ').trim();

  function commonPrefix(a, b) {
    const n = Math.min(a.length, b.length);
    let i = 0;
    while (i < n && a[i] === b[i]) i++;
    return i;
  }

  function overlap(a, b) {
    // langste stuk dat het einde van a en het begin van b gemeen hebben
    const max = Math.min(a.length, b.length);
    for (let n = max; n >= 12; n--) {
      if (a.endsWith(b.slice(0, n))) return n;
    }
    return 0;
  }

  function touch(i) {
    if (state.dirty < 0 || i < state.dirty) state.dirty = i;
  }

  function merge(blocks) {
    let changed = false;
    for (const b of blocks) {
      let text = b.text;

      if (state.baseline) {
        const base = state.baseline.get(b.speaker);
        if (base !== undefined) {
          if (norm(text) === norm(base)) continue;
          if (text.startsWith(base)) text = text.slice(base.length).trim();
          else state.baseline.delete(b.speaker); // nieuwe uiting, geen deel van de pauze
          if (!text) continue;
        }
      }

      let idx = -1;
      for (let i = state.entries.length - 1; i >= Math.max(0, state.entries.length - 4); i--) {
        if (state.entries[i].speaker === b.speaker) { idx = i; break; }
      }
      const e = idx >= 0 ? state.entries[idx] : null;

      if (e) {
        if (norm(text) === norm(e.text)) continue;
        if (text.startsWith(e.text)) { e.text = text; touch(idx); changed = true; continue; }
        if (e.text.startsWith(text)) continue; // verouderde, kortere versie
        const ov = overlap(e.text, text);
        if (ov) { e.text = e.text + text.slice(ov); touch(idx); changed = true; continue; }
        const cp = commonPrefix(e.text, text);
        if (Math.min(e.text.length, text.length) >= 10 && cp >= Math.min(e.text.length, text.length) * 0.6) {
          e.text = text; touch(idx); changed = true; continue; // Meet verbeterde een woord
        }
      }

      if (!state.t0) state.t0 = Date.now();
      const entry = {
        i: state.entries.length,
        speaker: b.speaker,
        self: isSelf(b.speaker),
        text,
        t: Date.now() - state.t0,
      };
      state.entries.push(entry);
      touch(entry.i);
      changed = true;
    }
    return changed;
  }

  // ---- Naar het paneel -----------------------------------------------------

  function send(msg) {
    try {
      chrome.runtime.sendMessage(msg).catch(() => {});
    } catch (e) { /* extensie herladen, dit tabblad moet ook herladen */ }
  }

  function sendStatus() {
    send({ type: 'status', captions: state.captions, paused: state.paused });
  }

  function flush() {
    if (state.dirty < 0) return;
    const start = state.dirty;
    state.dirty = -1;
    send({ type: 'update', start, entries: state.entries.slice(start), t0: state.t0 });
  }

  function read() {
    const region = findRegion();
    const on = !!region || captionsSwitchedOn();
    if (on !== state.captions) { state.captions = on; sendStatus(); }
    if (!region || state.paused) return;
    const blocks = blocksOf(region).map(parseBlock).filter(Boolean);
    if (merge(blocks)) flush();
  }

  // ---- Start ------------------------------------------------------------------

  chrome.storage.local.get(['captionSelector', 'ownName']).then((v) => {
    state.selector = (v.captionSelector || '').trim();
    state.ownName = (v.ownName || '').trim();
  }).catch(() => {});

  chrome.storage.onChanged.addListener((changes) => {
    if (changes.captionSelector) state.selector = (changes.captionSelector.newValue || '').trim();
    if (changes.ownName) state.ownName = (changes.ownName.newValue || '').trim();
  });

  chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
    if (!msg || !msg.type) return;
    if (msg.type === 'hello') {
      reply({ entries: state.entries, t0: state.t0, captions: state.captions, paused: state.paused });
    } else if (msg.type === 'pause') {
      const wasPaused = state.paused;
      state.paused = !!msg.paused;
      if (wasPaused && !state.paused) {
        // Wat er tijdens de pauze op het scherm kwam telt niet mee.
        const region = findRegion();
        state.baseline = new Map();
        if (region) {
          for (const blk of blocksOf(region).map(parseBlock).filter(Boolean)) {
            state.baseline.set(blk.speaker, blk.text);
          }
        }
      }
      sendStatus();
    }
  });

  let tick = 0;
  new MutationObserver(() => {
    if (tick) return;
    tick = setTimeout(() => { tick = 0; read(); }, 250);
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
  setInterval(read, 1500);
  read();
})();
