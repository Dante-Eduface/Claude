// Test van content.js tegen een nagebootste Meet-pagina.
// Let op: dit test mijn leeslogica, niet de echte opmaak van Meet. Die kan afwijken.
// Draaien: NODE_PATH=$(npm root -g) node test/content.test.js

const { chromium } = require('playwright');
const assert = require('assert');
const path = require('path');

const CONTENT = path.join(__dirname, '..', 'extensie', 'content.js');

const STUB = `
  window.__sent = [];
  window.__listeners = [];
  window.chrome = {
    runtime: {
      sendMessage: (m) => { window.__sent.push(JSON.parse(JSON.stringify(m))); return Promise.resolve(); },
      onMessage: { addListener: (fn) => window.__listeners.push(fn) },
    },
    storage: {
      local: { get: () => Promise.resolve({}) },
      onChanged: { addListener: () => {} },
    },
  };
`;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const block = (name, text) => `
  <div class="blok">
    <div class="kop"><img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt=""><div>${name}</div></div>
    <div class="tekst"><span>${text}</span></div>
  </div>`;

const region = (inner, label = 'Captions') =>
  `<div role="region" aria-label="${label}" style="width:400px">${inner}</div>`;

async function run() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent('<body><div id="app"></div></body>');
  await page.addScriptTag({ content: STUB });
  await page.addScriptTag({ path: CONTENT });

  const set = (html) => page.evaluate((h) => { document.getElementById('app').innerHTML = h; }, html);
  const entries = async () => {
    const sent = await page.evaluate(() => window.__sent);
    const upd = sent.filter((m) => m.type === 'update');
    return { sent, last: upd[upd.length - 1] };
  };
  const hello = () => page.evaluate(() => {
    let out;
    window.__listeners.forEach((fn) => fn({ type: 'hello' }, {}, (r) => { out = r; }));
    return out;
  });
  const send = (msg) => page.evaluate((m) => window.__listeners.forEach((fn) => fn(m, {}, () => {})), msg);

  // 1. Geen ondertitelregio: geen update
  await set('<p>Meet</p>');
  await wait(400);
  let snap = await hello();
  assert.strictEqual(snap.entries.length, 0, 'geen entries zonder regio');
  assert.strictEqual(snap.captions, false);

  // 2. Regio met één spreker
  await set(region(block('Hannah de Vries', 'We have forty markers')));
  await wait(400);
  snap = await hello();
  assert.strictEqual(snap.captions, true);
  assert.strictEqual(snap.entries.length, 1);
  assert.strictEqual(snap.entries[0].speaker, 'Hannah de Vries');
  assert.strictEqual(snap.entries[0].text, 'We have forty markers');
  assert.strictEqual(snap.entries[0].self, false);

  // 3. De tekst groeit: dezelfde entry, geen nieuwe
  await set(region(block('Hannah de Vries', 'We have forty markers for three thousand scripts')));
  await wait(400);
  snap = await hello();
  assert.strictEqual(snap.entries.length, 1, 'groeiende tekst blijft één entry');
  assert.strictEqual(snap.entries[0].text, 'We have forty markers for three thousand scripts');

  // 4. Jijzelf erbij: tweede entry, self = true
  await set(region(
    block('Hannah de Vries', 'We have forty markers for three thousand scripts') +
    block('You', 'And how does moderation work there?')));
  await wait(400);
  snap = await hello();
  assert.strictEqual(snap.entries.length, 2);
  assert.strictEqual(snap.entries[1].self, true);

  // 5. Het oude blok verdwijnt, de ander begint een nieuwe zin
  await set(region(block('Hannah de Vries', 'Honestly it is the bottleneck for us in semester two')));
  await wait(400);
  snap = await hello();
  assert.strictEqual(snap.entries.length, 3, 'nieuwe zin is een nieuwe entry');
  assert.strictEqual(snap.entries[2].speaker, 'Hannah de Vries');

  // 6. Meet verbetert een woord: geen dubbele entry
  await set(region(block('Hannah de Vries', 'Honestly it is the bottleneck for us in semester too')));
  await wait(400);
  snap = await hello();
  assert.strictEqual(snap.entries.length, 3, 'verbeterd woord geeft geen nieuwe entry');

  // 7. Updates bevatten alleen het gewijzigde staartstuk
  const { last } = await entries();
  assert.ok(last.start <= 2 && last.entries.length >= 1);

  // 8. Pauze: tijdens de pauze komt er niets bij, na hervatten telt het scherm niet mee
  await send({ type: 'pause', paused: true });
  await set(region(block('Hannah de Vries', 'Honestly it is the bottleneck for us in semester too. This is said during the pause.')));
  await wait(400);
  snap = await hello();
  assert.strictEqual(snap.entries.length, 3, 'tijdens pauze geen nieuwe entries');
  assert.strictEqual(snap.paused, true);
  await send({ type: 'pause', paused: false });
  await wait(400);
  snap = await hello();
  assert.strictEqual(snap.entries.length, 3, 'na hervatten telt wat al op het scherm stond niet mee');
  await set(region(block('Hannah de Vries', 'Honestly it is the bottleneck for us in semester too. This is said during the pause. And now we are back.')));
  await wait(400);
  snap = await hello();
  assert.strictEqual(snap.entries.length, 4);
  assert.strictEqual(snap.entries[3].text, 'And now we are back.');

  // 9. Nederlandse interface: aria-label met ondertiteling, en icoontekst wordt genegeerd
  await set(region(
    '<button><span>arrow_downward</span> Naar beneden</button>' + block('Jij', 'Dat klinkt als een knelpunt.'),
    'Ondertiteling'));
  await wait(400);
  snap = await hello();
  const lastEntry = snap.entries[snap.entries.length - 1];
  assert.strictEqual(lastEntry.speaker, 'Jij');
  assert.strictEqual(lastEntry.self, true);
  assert.strictEqual(lastEntry.text, 'Dat klinkt als een knelpunt.');

  await browser.close();
  console.log('content.js: alle tests geslaagd');
}

run().catch((e) => { console.error(e); process.exit(1); });
