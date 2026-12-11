// Test van panel.js met een nagebootste chrome-API en een nagebootste Claude-API.
// Let op: dit test de logica van het paneel, niet de echte Anthropic API. Daar had ik geen sleutel voor.
// Draaien: NODE_PATH=$(npm root -g) node test/panel.test.js

const { chromium } = require('playwright');
const assert = require('assert');
const path = require('path');

const PANEL = 'file://' + path.join(__dirname, '..', 'extensie', 'panel.html');
const OUT = path.join(__dirname, 'renders');

const SCRIPT = [
  '## Opening', 'Hi, met Dante van Eduface.',
  '## Knelpunt', 'Hoe pakken ze beoordelen nu aan?',
  '## Impact', 'Wat kost dat hen?',
  '## Systemen', 'Welk LMS gebruiken ze?',
  '## Beslissers', 'Wie beslist hierover meestal?',
  '## Vervolg', 'Plan een volgende afspraak.',
].join('\n');

const SNAPSHOT = {
  t0: Date.now() - 872000,
  captions: true,
  paused: false,
  entries: [
    { i: 0, speaker: 'You', self: true, t: 70000, text: 'And how does that play out in semester two?' },
    { i: 1, speaker: 'Hannah de Vries', self: false, t: 81000, text: 'Honestly it is the bottleneck. Forty markers, three thousand scripts, and moderation takes weeks.' },
    { i: 2, speaker: 'Hannah de Vries', self: false, t: 95000, text: 'Students chase us for results and we just do not have a date to give them.' },
  ],
};

const SUGGESTION = {
  vraag: 'When moderation slips, what does that do to the date students get their feedback?',
  reden: 'Hannah noemde moderatie als knelpunt, maar nog niet wat het kost.',
  citaat: 'Forty markers, three thousand scripts, and moderation takes weeks.',
  stappen: [
    { status: 'klaar' }, { status: 'klaar' }, { status: 'nu' },
    { status: 'overgeslagen', noot: 'Canvas al genoemd' }, { status: 'nog' }, { status: 'nog' },
  ],
};

function stub({ cfg, snapshot, response }) {
  return `
    window.__calls = [];
    window.__tabMsgs = [];
    window.__handlers = [];
    window.chrome = {
      storage: {
        local: { get: () => Promise.resolve(${JSON.stringify(cfg)}) },
        onChanged: { addListener: () => {} },
      },
      tabs: {
        query: () => Promise.resolve([{ id: 7, active: true }]),
        sendMessage: (id, m) => { window.__tabMsgs.push(m); return Promise.resolve(m.type === 'hello' ? ${JSON.stringify(snapshot)} : undefined); },
      },
      runtime: {
        onMessage: { addListener: (fn) => window.__handlers.push(fn) },
        openOptionsPage: () => { window.__optionsOpened = true; },
      },
    };
    window.__response = ${JSON.stringify(response)};
    window.fetch = async (url, opts) => {
      window.__calls.push({ url, headers: opts.headers, body: JSON.parse(opts.body) });
      const r = window.__response;
      return { ok: r.ok, status: r.status || 200, json: async () => r.json };
    };
  `;
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function open(browser, opts, dark) {
  const ctx = await browser.newContext({
    viewport: { width: 380, height: 760 },
    deviceScaleFactor: 2,
    colorScheme: dark ? 'dark' : 'light',
  });
  const page = await ctx.newPage();
  await page.addInitScript(stub(opts));
  await page.goto(PANEL);
  return page;
}

async function run() {
  const browser = await chromium.launch();
  const cfg = { apiKey: 'sk-test', model: '', script: SCRIPT, extra: '' };
  const okResponse = { ok: true, json: { content: [{ type: 'tool_use', name: 'suggest', input: SUGGESTION }] } };

  // ---- Live ----
  const page = await open(browser, { cfg, snapshot: SNAPSHOT, response: okResponse });
  await wait(2200); // stilte van 1,2 s, dan de aanvraag
  const calls = await page.evaluate(() => window.__calls);
  assert.strictEqual(calls.length, 1, 'precies één aanvraag na de stilte');
  const c = calls[0];
  assert.strictEqual(c.url, 'https://api.anthropic.com/v1/messages');
  assert.strictEqual(c.headers['x-api-key'], 'sk-test');
  assert.strictEqual(c.body.model, 'claude-haiku-5-5', 'standaardmodel');
  assert.deepStrictEqual(c.body.tool_choice, { type: 'tool', name: 'suggest' });
  assert.ok(!('temperature' in c.body), 'geen temperature meesturen');
  assert.ok(c.body.system[0].text.includes('## ') === false && c.body.system[0].text.includes('3. Impact'), 'script zit in de systeemprompt');
  const user = c.body.messages[0].content;
  assert.ok(user.includes('Hannah de Vries: Honestly it is the bottleneck'), 'transcript zit in het bericht');
  assert.ok(user.includes('Dante: And how does that play out'), 'eigen woorden als Dante gelabeld');

  assert.strictEqual(await page.textContent('#vraag-tekst'), SUGGESTION.vraag);
  assert.strictEqual(await page.textContent('#status-tekst'), 'Ondertitels lezen');
  assert.strictEqual(await page.getAttribute('#status', 'data-kind'), 'ok');
  const classes = await page.$$eval('#stappen li', (els) => els.map((e) => e.className));
  assert.deepStrictEqual(classes, ['stap klaar', 'stap klaar', 'stap nu', 'stap overgeslagen', 'stap nog', 'stap nog']);
  assert.strictEqual(await page.textContent('.stap.overgeslagen .noot'), 'Canvas al genoemd');
  const citaat = await page.textContent('#citaat');
  assert.ok(citaat.includes('Forty markers') && citaat.includes('1:21'), 'citaat met tijdstip uit het transcript: ' + citaat);
  const wie = await page.$$eval('.regel .wie', (els) => els.map((e) => e.textContent));
  assert.deepStrictEqual(wie, ['Jij', 'Hannah', 'Hannah']);
  await page.screenshot({ path: path.join(OUT, 'extensie-live-light.png') });

  // Doorlopende stappen: klaar blijft klaar, ook als het model terugvalt
  await page.evaluate(() => {
    window.__response = { ok: true, json: { content: [{ type: 'tool_use', input: {
      vraag: 'Who decides on this, usually?', reden: 'Volgende stap.', citaat: '',
      stappen: [{ status: 'nog' }, { status: 'nog' }, { status: 'klaar' }, { status: 'nog' }, { status: 'nu' }, { status: 'nog' }] } }] } };
    window.__handlers.forEach((fn) => fn({ type: 'update', start: 3, t0: Date.now() - 900000,
      entries: [{ i: 3, speaker: 'Hannah de Vries', self: false, t: 120000, text: 'It takes weeks every time.' }] }, { tab: { id: 7 } }));
  });
  await wait(2200);
  const classes2 = await page.$$eval('#stappen li', (els) => els.map((e) => e.className));
  assert.deepStrictEqual(classes2, ['stap klaar', 'stap klaar', 'stap klaar', 'stap overgeslagen', 'stap nu', 'stap nog']);
  assert.strictEqual((await page.evaluate(() => window.__calls)).length, 2);

  // Fout: 401. De vorige suggestie blijft staan, de status zegt wat er mis is.
  await page.evaluate(() => {
    window.__response = { ok: false, status: 401, json: { error: { message: 'invalid x-api-key' } } };
  });
  await page.keyboard.press('n');
  await wait(500);
  assert.strictEqual(await page.getAttribute('#status', 'data-kind'), 'fout');
  assert.strictEqual(await page.textContent('#status-tekst'), 'API-sleutel afgewezen');
  assert.strictEqual(await page.textContent('#vraag-tekst'), 'Who decides on this, usually?');
  await page.screenshot({ path: path.join(OUT, 'extensie-fout-light.png') });

  // Pauze: geen aanvragen meer, tab krijgt bericht
  await page.click('#pauze');
  assert.strictEqual(await page.textContent('#status-tekst'), 'Gepauzeerd');
  assert.strictEqual(await page.textContent('#pauze-tekst'), 'Hervat');
  const msgs = await page.evaluate(() => window.__tabMsgs);
  assert.ok(msgs.some((m) => m.type === 'pause' && m.paused === true));
  const before = (await page.evaluate(() => window.__calls)).length;
  await page.keyboard.press('n');
  await wait(300);
  assert.strictEqual((await page.evaluate(() => window.__calls)).length, before, 'tijdens pauze geen aanvraag');
  await page.close();

  // ---- Donker ----
  const dark = await open(browser, { cfg, snapshot: SNAPSHOT, response: okResponse }, true);
  await wait(2200);
  await dark.screenshot({ path: path.join(OUT, 'extensie-live-dark.png') });
  await dark.close();

  // ---- Eerst instellen ----
  const setup = await open(browser, { cfg: {}, snapshot: SNAPSHOT, response: okResponse });
  await wait(500);
  assert.strictEqual(await setup.getAttribute('body', 'data-state'), 'setup');
  assert.strictEqual(await setup.textContent('#status-tekst'), 'Instellingen nodig');
  assert.strictEqual((await setup.evaluate(() => window.__calls)).length, 0, 'zonder sleutel geen aanvragen');
  await setup.click('#opties');
  assert.ok(await setup.evaluate(() => window.__optionsOpened));
  await setup.screenshot({ path: path.join(OUT, 'extensie-instellen-light.png') });
  await setup.close();

  // ---- Ondertitels uit ----
  const off = await open(browser, { cfg, snapshot: { entries: [], t0: 0, captions: false, paused: false }, response: okResponse });
  await wait(500);
  assert.ok((await off.textContent('#vraag-tekst')).includes('Zet ondertitels aan'));
  assert.ok((await off.textContent('#status-tekst')).includes('Ondertitels lijken uit te staan'));
  await off.close();

  await browser.close();
  console.log('panel.js: alle tests geslaagd');
}

run().catch((e) => { console.error(e); process.exit(1); });
