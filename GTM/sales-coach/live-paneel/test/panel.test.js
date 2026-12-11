// Test van panel.js met een nagebootste chrome-API en een nagebootste Claude-API.
// Let op: dit test de logica van het paneel, niet de echte Anthropic API. Daar had ik geen sleutel voor.
// Draaien: NODE_PATH=$(npm root -g) node test/panel.test.js

const { chromium } = require('playwright');
const assert = require('assert');
const path = require('path');

const PANEL = 'file://' + path.join(__dirname, '..', 'extensie', 'panel.html');
const OUT = path.join(__dirname, 'renders');

// Een script in de stijl van Dante's echte scripts: delen, gesproken regels, vertakkingen, aanwijzingen.
const SCRIPT = [
  'Northfield University',
  '11 Dec 2026 · @Eduface',
  'Hannah de Vries, Head of Assessment bij Northfield University.',
  '',
  'Deel 1: Kennismaking',
  'Dante: "Hi Hannah, good morning... thank you so much for making time for us today. How are you doing?"',
  'Dante: "You reached out to us in November... and you already shared a lot of detail. Does it sound okay if we ask a few questions first?"',
  'Hannah (als ze dit zegt): "Can you just send us the quote?"',
  'Dante: "We will definitely work on a proposal for you... but honestly, it is a bit too early for a price right now."',
  '',
  'Deel 2: Discovery',
  'Waarom nu (Jeroen)',
  'Jeroen, vraag 1 (kies er één)',
  'A: "You reached out to us yourself... what made you reach out to us in November?"',
  'B: "Could you tell me what made automated grading a priority at this moment?"',
  'Follow-up 1.1: "And why is it important to do this now... and not, for example, next year?"',
  'Andere oplossingen (Dante)',
  'Dante, vraag 2: "Before you found us... did you also look at other tools? I am curious what you have seen so far."',
  'Follow-up 2.1: "What did you like about it... and what was missing?"',
  'Jeroen: [Speel terug] "So if I understand you correctly... [samenvatting]. Have I understood that correctly?"',
  '',
  'Deel 3: Afsluiten',
  'Dante of Jeroen: "It seems like you might have some next steps in mind?"',
  '[Stil zijn]',
  'Dante of Jeroen: "Thank you so much, Hannah... this was really helpful."',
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

const KOMPAS = (titel, stand, ...rows) => ({ titel, stand, rijen: rows.map(([naam, status, noot]) => ({ naam, status, noot: noot || '' })) });
const PULLK = (stand, ...st) => KOMPAS('PULL', stand, ...['Project', 'Urgent', 'List of options', 'Limitations'].map((n, i) => [n, ...(st[i] || ['nog'])]));

const SUGGESTION = {
  vraag: 'And why is it important to do this now, and not next year?',
  reden: 'Hannah noemde het knelpunt, maar nog niet waarom het nu moet.',
  citaat: 'Forty markers, three thousand scripts, and moderation takes weeks.',
  playback: 'You are trying to get feedback to students on time. It has to happen … You looked at …, but that is not good enough because moderation takes weeks.',
  kompas: PULLK('', ['genoeg', 'feedback on time'], ['nu'], ['nog'], ['genoeg', 'moderation takes weeks']),
  positie: 'Follow-up 1.1: "And why is it important to do this now',
};

const GENERIC_SUGGESTION = {
  vraag: 'What have you looked into so far to fix that?',
  reden: 'Hannah noemde het knelpunt, de opties zijn nog onbekend.',
  citaat: 'Forty markers, three thousand scripts, and moderation takes weeks.',
  playback: 'You are trying to get feedback to students on time. It has to happen … You looked at …, but …',
  kompas: PULLK('', ['genoeg', 'feedback on time'], ['nog'], ['nu'], ['nog']),
  positie: '',
};

const ok = (input) => ({ ok: true, json: { content: [{ type: 'tool_use', name: 'suggest', input }] } });

function stub({ cfg, session, clipboard, snapshot, response }) {
  return `
    window.__calls = [];
    window.__tabMsgs = [];
    window.__handlers = [];
    window.__session = ${JSON.stringify(session || {})};
    window.__clipboard = ${JSON.stringify(clipboard || '')};
    window.chrome = {
      storage: {
        local: { get: () => Promise.resolve(${JSON.stringify(cfg)}) },
        session: {
          get: () => Promise.resolve({ ...window.__session }),
          set: (o) => { Object.assign(window.__session, o); return Promise.resolve(); },
          remove: (k) => { delete window.__session[k]; return Promise.resolve(); },
        },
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
    Object.defineProperty(navigator, 'clipboard', { value: { readText: () => Promise.resolve(window.__clipboard) } });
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
    viewport: { width: 380, height: 900 },
    deviceScaleFactor: 2,
    colorScheme: dark ? 'dark' : 'light',
  });
  const page = await ctx.newPage();
  await page.addInitScript(stub(opts));
  await page.goto(PANEL);
  return page;
}

const classes = (page) => page.$$eval('#kompas li', (els) => els.map((e) => e.className));

async function run() {
  const browser = await chromium.launch();
  const cfg = { apiKey: 'sk-test', model: '' };

  // ---- Zonder script: PULL-coach ----
  const gen = await open(browser, { cfg, snapshot: SNAPSHOT, response: ok(GENERIC_SUGGESTION) });
  await wait(2200);
  let calls = await gen.evaluate(() => window.__calls);
  assert.strictEqual(calls.length, 1, 'zonder script wordt er toch meegelezen');
  const sys = calls[0].body.system[0].text;
  assert.ok(sys.includes('geen script of context geplakt') && sys.includes('Limitations') && sys.includes('Het zijn gereedschap, geen standaard'), 'prompt zonder script, PULL als gereedschap');
  assert.ok(!sys.includes('BRIEFING:'));
  assert.deepStrictEqual(calls[0].body.tools[0].input_schema.properties.kompas.properties.rijen.items.properties.status.enum, ['genoeg', 'nu', 'nog']);
  assert.strictEqual(await gen.textContent('#kompas-kop'), 'PULL');
  assert.deepStrictEqual(await classes(gen), ['stap genoeg', 'stap nog', 'stap nu', 'stap nog']);
  assert.strictEqual(await gen.textContent('#kompas li:first-child .noot'), 'feedback on time');
  assert.strictEqual(await gen.textContent('#kompas li:nth-child(3) .noot'), 'hier vragen');
  assert.strictEqual(await gen.isHidden('#wis'), true, 'Wis alleen bij een geplakt script');
  assert.strictEqual(await gen.isHidden('#script-leeg'), false);
  assert.ok((await gen.textContent('#script-kop')).includes('Script of context'));
  assert.strictEqual(await gen.isHidden('#script-tekst'), true);
  assert.strictEqual(await gen.isHidden('#stand'), true, 'geen stand zolang er geen conclusie is');
  assert.strictEqual(await gen.$$eval('#playback .slot', (e) => e.length), 3, 'lege plekken in de playback als slot');
  assert.strictEqual(await gen.isHidden('#klembord'), true, 'geen melding zonder script op het klembord');
  await gen.screenshot({ path: path.join(OUT, 'extensie-pull-light.png') });
  await gen.close();

  // ---- Script op het klembord: melding, dan gebruiken ----
  const clip = await open(browser, { cfg, clipboard: SCRIPT, snapshot: SNAPSHOT, response: ok(SUGGESTION) });
  await wait(2400);
  assert.strictEqual(await clip.isHidden('#klembord'), false, 'melding bij script op het klembord');
  assert.ok((await clip.textContent('#klembord-tekst')).includes('Northfield University'));
  await clip.screenshot({ path: path.join(OUT, 'extensie-klembord-light.png') });
  const before = (await clip.evaluate(() => window.__calls)).length;
  await clip.click('#klembord-gebruik');
  await wait(600);
  assert.strictEqual(await clip.textContent('#script-kop'), 'Northfield University');
  assert.strictEqual(await clip.isHidden('#wis'), false);
  assert.strictEqual(await clip.isHidden('#script-tekst'), false);
  assert.strictEqual(await clip.isHidden('#klembord'), true, 'melding weg na gebruiken');
  assert.ok((await clip.evaluate(() => window.__session.sessionScript)).includes('Deel 3: Afsluiten'), 'script in sessieopslag');
  calls = await clip.evaluate(() => window.__calls);
  assert.strictEqual(calls.length, before + 1, 'direct een nieuwe suggestie op het nieuwe script');
  const sys2 = calls[calls.length - 1].body.system[0].text;
  assert.ok(sys2.includes('Follow-up 1.1') && sys2.includes('EINDE BRIEFING') && sys2.includes('(als hij/zij dit zegt)'), 'script en leesregels zitten in de prompt');

  // Wis: terug naar PULL zonder script
  await clip.evaluate(() => { window.__response = { ok: true, json: { content: [{ type: 'tool_use', input: { vraag: 'x?', reden: 'y', citaat: '', playback: '', kompas: { titel: '', stand: '', rijen: [] }, positie: '' } }] } }; });
  await clip.click('#wis');
  await wait(600);
  assert.strictEqual(await clip.textContent('#script-kop'), 'Script of context');
  assert.strictEqual(await clip.isHidden('#script-tekst'), true);
  assert.strictEqual(await clip.evaluate(() => window.__session.sessionScript), undefined, 'sessiescript gewist');
  await clip.close();

  // ---- Negeren: de melding komt niet terug; gewone tekst op het klembord geeft geen melding ----
  const neg = await open(browser, { cfg, clipboard: SCRIPT, snapshot: SNAPSHOT, response: ok(GENERIC_SUGGESTION) });
  await wait(500);
  await neg.click('#klembord-negeer');
  assert.strictEqual(await neg.isHidden('#klembord'), true);
  await neg.evaluate(() => window.dispatchEvent(new Event('focus')));
  await wait(300);
  assert.strictEqual(await neg.isHidden('#klembord'), true, 'genegeerd script komt niet terug');
  await neg.close();
  const plain = await open(browser, { cfg, clipboard: 'Even een mailtje dat ik ergens heb gekopieerd. '.repeat(30), snapshot: SNAPSHOT, response: ok(GENERIC_SUGGESTION) });
  await wait(500);
  assert.strictEqual(await plain.isHidden('#klembord'), true, 'gewone tekst is geen script');
  await plain.close();

  // ---- Plak script met een leeg klembord: veld ----
  const veld = await open(browser, { cfg, clipboard: '', snapshot: SNAPSHOT, response: ok(SUGGESTION) });
  await wait(2000);
  await veld.click('#plak');
  assert.strictEqual(await veld.isHidden('#plak-veld'), false, 'plakveld opent als het klembord leeg is');
  await veld.fill('#plak-tekst', SCRIPT);
  await veld.click('#plak-gebruik');
  await wait(600);
  assert.strictEqual(await veld.textContent('#script-kop'), 'Northfield University');
  assert.strictEqual(await veld.isHidden('#plak-veld'), true);
  await veld.close();

  // ---- Live met script: aanvraag, PULL, playback, positie in het script, fout, pauze ----
  const page = await open(browser, { cfg, session: { sessionScript: SCRIPT }, snapshot: SNAPSHOT, response: ok(SUGGESTION) });
  await wait(2200); // stilte van 1,2 s, dan de aanvraag
  calls = await page.evaluate(() => window.__calls);
  assert.strictEqual(calls.length, 1, 'precies één aanvraag na de stilte');
  const c = calls[0];
  assert.strictEqual(c.url, 'https://api.anthropic.com/v1/messages');
  assert.strictEqual(c.headers['x-api-key'], 'sk-test');
  assert.strictEqual(c.body.model, 'claude-haiku-5-5', 'standaardmodel');
  assert.deepStrictEqual(c.body.tool_choice, { type: 'tool', name: 'suggest' });
  assert.ok(!('temperature' in c.body), 'geen temperature meesturen');
  const user = c.body.messages[0].content;
  assert.ok(user.includes('Hannah de Vries: Honestly it is the bottleneck'), 'transcript zit in het bericht');
  assert.ok(user.includes('Dante: And how does that play out'), 'eigen woorden als Dante gelabeld');
  assert.ok(user.includes('Nog geen kompas'), 'eerste keer: nog geen kompas');

  assert.strictEqual(await page.textContent('#vraag-tekst'), SUGGESTION.vraag);
  assert.strictEqual(await page.getAttribute('#status', 'data-kind'), 'ok');
  assert.deepStrictEqual(await classes(page), ['stap genoeg', 'stap nu', 'stap nog', 'stap genoeg']);
  const citaat = await page.textContent('#citaat');
  assert.ok(citaat.includes('Forty markers') && citaat.includes('1:21'), 'citaat met tijdstip uit het transcript: ' + citaat);
  assert.ok((await page.textContent('#playback')).startsWith('You are trying to get feedback'));
  assert.strictEqual(await page.$$eval('#playback .slot', (e) => e.length), 2);
  // het script staat in het paneel en de regel waar je zit is gemarkeerd
  assert.strictEqual(await page.$$eval('#script-tekst .nu', (e) => e.length), 1, 'precies één gemarkeerde regel');
  assert.ok((await page.textContent('#script-tekst .nu')).startsWith('Follow-up 1.1'), 'de juiste regel is gemarkeerd');
  assert.strictEqual(await page.$$eval('#script-tekst .sk', (e) => e.length), 3, 'delen als kop');
  assert.deepStrictEqual(await page.$$eval('.regel .wie', (els) => els.map((e) => e.textContent)), ['Jij', 'Hannah', 'Hannah']);
  await page.screenshot({ path: path.join(OUT, 'extensie-live-light.png') });

  // een letter die genoeg was blijft genoeg, de uitkomst verschijnt, de markering schuift mee
  await page.evaluate(() => {
    window.__response = { ok: true, json: { content: [{ type: 'tool_use', input: {
      vraag: 'What did I get wrong?', reden: 'Alles is gevuld.', citaat: '',
      playback: 'You are trying to get feedback out on time.',
      kompas: { titel: 'PULL', stand: 'Er is PULL', rijen: [{ naam: 'project', status: 'nog' }, { naam: 'Urgent', status: 'genoeg', noot: 'results date' }, { naam: 'List of options', status: 'genoeg', noot: 'ChatGPT' }, { naam: 'Limitations', status: 'nog' }] },
      positie: 'Jeroen: [Speel terug]' } }] } };
    window.__handlers.forEach((fn) => fn({ type: 'update', start: 3, t0: Date.now() - 900000,
      entries: [{ i: 3, speaker: 'Hannah de Vries', self: false, t: 120000, text: 'It takes weeks every time.' }] }, { tab: { id: 7 } }));
  });
  await wait(2200);
  assert.deepStrictEqual(await classes(page), ['stap genoeg', 'stap genoeg', 'stap genoeg', 'stap genoeg'], 'genoeg blijft genoeg');
  assert.strictEqual(await page.textContent('#kompas li:first-child .noot'), 'feedback on time', 'oude noot blijft bij een teruggevallen letter');
  assert.strictEqual(await page.textContent('#stand'), 'Er is PULL');
  assert.ok((await page.evaluate(() => window.__calls)).at(-1).body.messages[0].content.includes('Kompas "PULL": Project: genoeg (feedback on time)'), 'vorige stand van het kompas gaat mee');
  assert.ok((await page.textContent('#script-tekst .nu')).includes('[Speel terug]'), 'markering schuift mee');

  // Fout 401: de vorige suggestie blijft, de status zegt wat er mis is
  await page.evaluate(() => { window.__response = { ok: false, status: 401, json: { error: { message: 'invalid x-api-key' } } }; });
  await page.keyboard.press('n');
  await wait(500);
  assert.strictEqual(await page.getAttribute('#status', 'data-kind'), 'fout');
  assert.strictEqual(await page.textContent('#status-tekst'), 'API-sleutel afgewezen');
  assert.strictEqual(await page.textContent('#vraag-tekst'), 'What did I get wrong?');

  // Pauze
  await page.click('#pauze');
  assert.strictEqual(await page.textContent('#status-tekst'), 'Gepauzeerd');
  assert.ok((await page.evaluate(() => window.__tabMsgs)).some((m) => m.type === 'pause' && m.paused === true));
  const n = (await page.evaluate(() => window.__calls)).length;
  await page.keyboard.press('n');
  await wait(300);
  assert.strictEqual((await page.evaluate(() => window.__calls)).length, n, 'tijdens pauze geen aanvraag');
  await page.close();

  // ---- Een sales meeting zonder PULL: het kompas past zich aan, geen playback ----
  const deal = await open(browser, { cfg, session: { sessionScript: SCRIPT }, snapshot: SNAPSHOT,
    response: ok({ vraag: 'Who signs off on a project like this?', reden: 'Budget en beslisser zijn nog onbekend.', citaat: '', playback: '', positie: '',
      kompas: KOMPAS('Besluitvorming', 'Budget onbekend', ['Test day', 'genoeg', 'week of 14 Dec'], ['Beslisser', 'nu'], ['Budget', 'nog']) }) });
  await wait(2200);
  assert.strictEqual(await deal.textContent('#kompas-kop'), 'Besluitvorming');
  assert.deepStrictEqual(await deal.$$eval('#kompas .naam', (e) => e.map((x) => x.textContent)), ['Test day', 'Beslisser', 'Budget']);
  assert.strictEqual(await deal.textContent('#stand'), 'Budget onbekend');
  assert.strictEqual(await deal.isHidden('#playback-blok'), true, 'geen playback als het gesprek er niet om vraagt');
  assert.strictEqual(await deal.$$eval('#kompas li', (e) => e.length), 3, 'geen vaste PULL-rijen');
  await deal.close();

  // ---- Niets te volgen: geen kompas, geen lege kaders ----
  const leeg = await open(browser, { cfg, snapshot: SNAPSHOT,
    response: ok({ vraag: 'How was your week?', reden: 'Nog small talk.', citaat: '', playback: '', positie: '', kompas: { titel: '', stand: '', rijen: [] } }) });
  await wait(2200);
  assert.strictEqual(await leeg.isHidden('#kompas-blok'), true, 'zonder punten geen kompas');
  assert.strictEqual(await leeg.isHidden('#playback-blok'), true);
  assert.strictEqual(await leeg.textContent('#vraag-tekst'), 'How was your week?');
  await leeg.close();

  // ---- Een korte briefing met alleen context wordt ook aangeboden ----
  const brief = await open(browser, { cfg, clipboard: 'Briefing voor 11 dec, Northfield University\nHannah de Vries, Head of Assessment. Eerste gesprek na haar mail van november. Doel: uitzoeken of de testdag past en wie er beslist.', snapshot: SNAPSHOT, response: ok(GENERIC_SUGGESTION) });
  await wait(500);
  assert.strictEqual(await brief.isHidden('#klembord'), false, 'briefing met kop wordt aangeboden');
  await brief.close();

  // ---- Donker ----
  const dark = await open(browser, { cfg, session: { sessionScript: SCRIPT }, snapshot: SNAPSHOT, response: ok(SUGGESTION) }, true);
  await wait(2200);
  await dark.screenshot({ path: path.join(OUT, 'extensie-live-dark.png') });
  await dark.close();

  // ---- Zonder sleutel ----
  const setup = await open(browser, { cfg: {}, snapshot: SNAPSHOT, response: ok(SUGGESTION) });
  await wait(500);
  assert.strictEqual(await setup.getAttribute('body', 'data-state'), 'setup');
  assert.strictEqual(await setup.textContent('#status-tekst'), 'API-sleutel nodig');
  assert.strictEqual((await setup.evaluate(() => window.__calls)).length, 0, 'zonder sleutel geen aanvragen');
  await setup.click('#opties');
  assert.ok(await setup.evaluate(() => window.__optionsOpened));
  await setup.screenshot({ path: path.join(OUT, 'extensie-instellen-light.png') });
  await setup.close();

  // ---- Ondertitels uit ----
  const off = await open(browser, { cfg, snapshot: { entries: [], t0: 0, captions: false, paused: false }, response: ok(SUGGESTION) });
  await wait(500);
  assert.ok((await off.textContent('#vraag-tekst')).includes('Zet ondertitels aan'));
  assert.ok((await off.textContent('#status-tekst')).includes('Ondertitels lijken uit te staan'));
  await off.close();

  await browser.close();
  console.log('panel.js: alle tests geslaagd');
}

run().catch((e) => { console.error(e); process.exit(1); });
