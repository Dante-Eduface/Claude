// Food tracker. Doel 2.200 kcal is een maximum (cut tot Curaçao 26-01-2027), eiwit 190 g, koolh. 215 g, vet 65 g.
// Wat je eet komt uit data.json: dat bouwt tracker.py feed uit calorie-log.xlsx en wordt na elke log in de chat Food loggen op deze widget gezet.
// Het PLAN (gepland eten met tijd) staat hieronder en wordt bij elk nieuw weekmenu bijgewerkt. Avondeten is nog open (gebruiker 21-12): elke log vanaf 17:00 telt als avondeten.
const MAX = 2200, PROT = 190;
const GOALS = { k: MAX, p: PROT, c: 215, f: 65 };
const MACROS = [["k", "kcal", "fire"], ["p", "Eiwit", "barbell"], ["c", "Koolh.", "grains"], ["f", "Vet", "drop"]];
// MEALS: [naam, kcal, eiwit, koolh., vet]. KEYS: woorden in de log-omschrijving waaraan we de maaltijd herkennen.
const MEALS = {
  oats: ["Oats", 550, 54, 54, 15], kwarkbak: ["Kwark", 320, 48, 16, 6],
  diner: ["Avondeten", 550, 60, 40, 15],
  whey: ["Protein shake", 120, 24, 3, 2],
};
const KEYS = { oats: ["oats", "havermout", "overnight"], diner: ["avondeten", "diner"], whey: ["shake", "whey"], kwarkbak: ["kwark"] };
const TIMES = { kwarkbak: "12:00", oats: "14:30", diner: "18:00" };   // vaste maaltijden (Todoist: Lunch 12:00, Tussendoortje 14:30, Avondeten 18:00)
const GYM = { 2: "16:45", 4: "16:45", 6: "16:45", 0: "16:45" };
const GYMDAY = { "2026-12-22": null, "2026-12-23": "16:45" };   // verschoven: Upper van di 22-12 naar wo 23-12   // di, do, za, zo: protein shake na de gym (training 15:15 tot 16:45 volgens Todoist)
const MATCH = ["oats", "whey", "diner", "kwarkbak"];   // volgorde waarin een log-regel aan een plan-item gekoppeld wordt
const CHAT = "https://claude.ai/code/session_011t24oPR8mFWWH41qFtCR1n";   // de chat "Food loggen": daar stuur je de foto
const DASH = "https://claude.ai/artifact/Qviyjt5ZCTHGvqDiPNHpR2";   // Dashboard: dagrapport met eten, gewicht, training en geld
const KOKEN = "https://claude.ai/artifact/LYhwoMJhFjV4VomkzvZp8U";   // Koken-doc: recepten, weegkaart en kookschema van de week
const COLORS = { k: "#FFB547", p: "#5EDB7A", c: "#B69CFF", f: "#FF8FB1" };

// Altijd donker, ook als de iPhone op licht staat: 1 vaste kleur per rol, geen light/dark-paren.
const GROUND = "#0A1620", WELL = "#13262F", INK = "#E8F3FA", GRAY = "#E8F3FAB8";
const ACCENT = "#6CC8F5", MUTED = "#E8F3FA9E", WARN = "#FF8A7A";
const FAINT = "#E8F3FA26", LINE = "#E8F3FA40";

// from start.js, as it is
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: { sel: null } }; });
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const { t, second, hero, root } = system({ ground: GROUND, well: WELL, ink: INK, gray: GRAY, accent: ACCENT, muted: MUTED });
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };

// Wat er vandaag gegeten is, uit data.json (feed). Een ander dag in de feed telt niet mee.
const dayNow = ctx => dayOf(ctx.now, ctx.timeZone);
const isoOf = day => new Date(day * DAY).toISOString().slice(0, 10);
const wdOf = iso => new Date(iso + "T00:00:00Z").getUTCDay();   // 0 = zondag
const addDays = (iso, n) => isoOf(Date.parse(iso + "T00:00:00Z") / DAY + n);
const todayIso = ctx => isoOf(dayNow(ctx));
const selIso = ctx => ctx.state.sel ?? todayIso(ctx);   // welke dag open staat (tabs)
const NLDAYS = ["zo", "ma", "di", "wo", "do", "vr", "za"];
const logOf = (ctx, iso) => ctx.state.feed?.days?.[iso] ?? [];
const sumOf = list => list.reduce((s, e) => ({ k: s.k + e.k, p: s.p + e.p, c: s.c + e.c, f: s.f + e.f }), { k: 0, p: 0, c: 0, f: 0 });
const num = (ctx, n) => new Intl.NumberFormat(ctx.locale).format(Math.round(n));
const status = (ctx, iso) => { const o = sumOf(rowsOf(ctx, iso).filter(r => r.done)), left = MAX - o.k; return { ...o, left, over: left < 0 }; };
const unit = key => (key === "k" ? "" : " g");
const hot = (key, v) => (key === "k" ? v >= GOALS.k * 0.9 : key !== "p" && v > GOALS[key]);
const inkOf = (key, v) => (hot(key, v) ? WARN : INK);
const leftOf = (ctx, key, v, words) => { const d = GOALS[key] - v; return d > 0 ? (words ? "nog " : "") + num(ctx, d) + unit(key) : key === "p" ? "gehaald" : "+" + num(ctx, -d) + unit(key); };
const eaten = (ctx, key, v) => num(ctx, v) + " / " + num(ctx, GOALS[key]) + unit(key);
const ringColor = (key, v) => (hot(key, v) ? WARN : COLORS[key]);
const ARC = [["A", 0.5, 0.5, 0.5, 0, 359.9]];
const ring = (d, w, key, v, ...kids) => ZStack({ width: d, height: d },
  Path({ d: ARC, stroke: FAINT, lineWidth: w, width: d - w, height: d - w }),
  v > 0 ? Path({ d: ARC, stroke: ringColor(key, v), lineWidth: w, trim: [0, Math.min(v / GOALS[key], 1)], rotation: -90, lineCap: "round", width: d - w, height: d - w, privacy: true }) : null, kids);
const SIZES = { small: { D: 64, w: 8, d: 16, sw: 3, gap: 8 }, medium: { D: 82, w: 10, d: 26, sw: 3, gap: 2 } };
const shortLeft = (ctx, key, v) => { const d = GOALS[key] - v; return d > 0 ? num(ctx, d) : key === "p" ? "0" : "+" + num(ctx, -d); };
// Links 1 grote ring (kcal), rechts 3 kleine ringen onder elkaar (eiwit, koolh., vet), elk een eigen kleur (small en medium)
const rings = (ctx, s, mode) => { const z = SIZES[mode], k = s.k;
  const big = ring(z.D, z.w, "k", k, VStack({ spacing: 6 },
    t(leftOf(ctx, "k", k, false), mode === "medium" ? 17 : 15, "bold", { color: inkOf("k", k), privacy: true, minScale: 0.6 }),
    mode === "small" ? null : t("kcal", 15, "regular", { color: GRAY })));
  const side = MACROS.slice(1).map(([key, name]) => { const v = s[key], c = ringColor(key, v);
    if (mode === "small") return HStack({ spacing: 4, height: z.d }, ring(z.d, z.sw, key, v), t(shortLeft(ctx, key, v), 13, "semibold", { color: inkOf(key, v), privacy: true, ...LEFT }));
    return HStack({ spacing: 6, height: z.d, maxWidth: "infinity" }, ring(z.d, z.sw, key, v, t(name[0], 13, "bold", { color: c })),
      second(eaten(ctx, key, v), 13, { monospacedDigit: true, minScale: 0.8, privacy: true, ...LEFT }), t(leftOf(ctx, key, v, true), 13, "bold", { color: inkOf(key, v), minScale: 0.8, privacy: true })); });
  return HStack({ spacing: 8, align: "center", maxWidth: "infinity" }, big, VStack({ align: "leading", spacing: z.gap, ...LEFT }, side)); };
// kcal en eiwit klein naast elkaar (large, extraLarge, extraWide)
const duo = (ctx, s) => { const unitOf = (key, name, color, v) => HStack({ spacing: 8, align: "center", maxWidth: "infinity" },
    ring(72, 8, key, v, t(key === "p" ? num(ctx, Math.max(0, GOALS.p - v)) : leftOf(ctx, key, v, false), 17, "bold", { color: inkOf(key, v), privacy: true, minScale: 0.7 })),
    VStack({ align: "leading", spacing: 8, ...LEFT }, t(name, 15, "semibold", { color: color }), second(key === "k" ? (v > GOALS.k ? "erover" : "kcal nog") : "g nog", 13, { privacy: true })));
  return HStack({ spacing: 12, maxWidth: "infinity" }, unitOf("k", "Kcal", COLORS.k, s.k), unitOf("p", "Eiwit", COLORS.p, s.p)); };

const photoIcon = () => Link(CHAT, Icon("camera", { label: "Foto loggen in de chat Food loggen", font: 17, weight: "semibold", color: INK, width: 32, height: 32, border: { color: LINE, width: 1 }, clip: "circle" }));
const photoWide = () => Link(CHAT, HStack({ spacing: 0, height: 36, maxWidth: "infinity", background: INK, clip: "capsule" }, t("Foto loggen", 13, "semibold", { color: GROUND, maxWidth: "infinity", textAlign: "center" })));
const instrIcon = () => Link(KOKEN, Icon("book-open", { label: "Instructies: recepten en kookschema", font: 17, weight: "semibold", color: INK, width: 32, height: 32, border: { color: LINE, width: 1 }, clip: "circle" }));
const instrWide = () => Link(KOKEN, HStack({ spacing: 0, height: 36, maxWidth: "infinity", border: { color: LINE, width: 1 }, clip: "capsule" }, t("Instructies", 13, "semibold", { maxWidth: "infinity", textAlign: "center" })));
const dashIcon = () => Link(DASH, Icon("chart-bar", { label: "Dashboard", font: 17, weight: "semibold", color: INK, width: 36, height: 36, border: { color: LINE, width: 1 }, clip: "circle" }));
const refreshBtn = (size = 36) => Button({ action: "refresh", label: "Ververs: haal het gelogde eten opnieuw op" }, Icon("arrow-clockwise", { font: 17, weight: "semibold", color: INK, width: size, height: size, border: { color: LINE, width: 1 }, clip: "circle" }));
const links = () => HStack({ spacing: 8 }, photoWide(), instrWide(), dashIcon());
const bar = () => HStack({ spacing: 8 }, photoWide(), instrWide(), dashIcon(), refreshBtn());

const cap = s => second(s, 13, LEFT);
// Agenda: gepland eten met tijd, plus wat je echt at. Een log-regel wordt aan een plan-item gekoppeld op woorden in de omschrijving
// (KEYS); wat nergens bij hoort komt er als extra regel bij. Meer regels = kleinere regels.
const rowsOf = (ctx, iso = todayIso(ctx)) => { const wd = wdOf(iso), gym = iso in GYMDAY ? GYMDAY[iso] : GYM[wd], ids = [...Object.keys(TIMES), ...(gym ? ["whey"] : [])], time = id => (id === "whey" ? gym : TIMES[id]);
  const pool = logOf(ctx, iso).map(e => ({ ...e, used: false })), got = {};
  for (const id of MATCH) { if (!ids.includes(id)) continue; const mins = hm => (+hm.slice(0, 2)) * 60 + (+hm.slice(3, 5)) || 0, at = mins(time(id)), c = pool.filter(x => !x.used && (KEYS[id].some(w => x.n.toLowerCase().includes(w)) || (id === "diner" && mins(x.t) >= 1020))).sort((a, b) => Math.abs(mins(a.t) - at) - Math.abs(mins(b.t) - at)), e = c[0]; if (e) { e.used = true; got[id] = e; } }
  const ticked = (ctx.state.ticks ?? {})[iso] ?? [];
  const planned = ids.map(id => { const e = got[id], tick = !e && ticked.includes(id); return { id, time: time(id), name: MEALS[id][0], k: e ? e.k : MEALS[id][1], p: e ? e.p : MEALS[id][2], c: e ? e.c : MEALS[id][3], f: e ? e.f : MEALS[id][4], done: !!e || tick, extra: false }; });
  const extra = pool.filter(x => !x.used).map(x => ({ time: x.t || "00:00", name: x.s, k: x.k, p: x.p, c: x.c, f: x.f, done: true, extra: true }));
  return [...planned, ...extra].sort((a, b) => (a.time < b.time ? -1 : a.time > b.time ? 1 : 0)); };
const agenda = (ctx, avail, iso) => { let rows = rowsOf(ctx, iso); const cap26 = Math.max(3, Math.floor((avail + 8) / 40));
  while (rows.length > cap26) { const i = rows.findIndex(r => r.done); rows.splice(i < 0 ? 0 : i, 1); }
  const n = rows.length, sp = 8, rh = Math.floor((avail - sp * (n - 1)) / Math.max(n, 1)), compact = rh < 46, h = compact ? Math.max(32, Math.min(rh, 36)) : Math.min(rh, 54), nextAt = iso === todayIso(ctx) ? rows.findIndex(r => !r.done && !r.extra) : -1;
  return VStack({ align: "leading", spacing: sp, ...LEFT, height: avail, frameAlign: "topLeading" }, rows.map((r, i) => { const next = i === nextAt, ink = next ? INK : r.done ? GRAY : INK;
    const row = HStack({ spacing: 10, height: h, maxWidth: "infinity" }, t(r.time, 15, next ? "bold" : "regular", { color: next ? INK : GRAY, width: compact ? 46 : 54, frameAlign: "leading" }),
      Rectangle({ fill: next ? ACCENT : LINE, width: 3, height: h - (compact ? 8 : 16) }),
      compact ? t(r.name, 15, next ? "bold" : "semibold", { color: ink, ...LEFT }) : VStack({ align: "leading", spacing: 8, ...LEFT }, t(r.name, 15, next ? "bold" : "semibold", { color: ink, ...LEFT }), second(r.k + " kcal · " + r.p + " g eiwit", 13, { ...LEFT })),
      Icon(r.done ? "check-circle" : "circle", { font: 20, style: r.done ? "fill" : undefined, color: r.done ? ACCENT : GRAY }));
    return r.extra || iso > todayIso(ctx) ? row : Button({ action: "toggle", args: { id: r.id, day: iso }, label: r.done ? "Gedaan, tik om weg te halen" : "Nog te doen, tik om te vinken" }, row); })); };
const tabs = ctx => { const today = todayIso(ctx), sel = selIso(ctx), mon = addDays(today, -((wdOf(today) + 6) % 7));
  return HStack({ spacing: 4, maxWidth: "infinity" }, Array.from({ length: 7 }, (_, i) => { const iso = addDays(mon, i), on = iso === sel;
    return Button({ action: "pick", args: { day: iso }, label: on ? "Deze dag staat open" : "Toon deze dag" },
      t(NLDAYS[(i + 1) % 7], 13, "semibold", { color: on ? GROUND : iso === today ? ACCENT : GRAY, background: on ? INK : null, ...(on ? {} : { border: { color: LINE, width: 1 } }), cornerRadius: 16, height: 32, maxWidth: "infinity", textAlign: "center" })); })); };
const heightOf = ctx => ctx.height ?? ({ large: 318, extraLarge: 554, extraWide: 318 }[ctx.family] ?? 318);

widget = {
  layout: 2,
  initialState: { feed: null, ticks: {}, sel: null }, refreshMinutes: 30,
  timeline(ctx) { return midnights(ctx.now); },
  async load(ctx) { let d = storage.get("data", null); if (d && typeof d === "object" && !d.days && typeof d.day === "string" && Array.isArray(d.log)) d = { at: d.at, days: { [d.day]: d.log } };   // oude vorm: 1 dag
    if (!d || typeof d !== "object" || !d.days || typeof d.days !== "object") return;
    const days = {}, keys = Object.keys(d.days).filter(k => /^\d{4}-\d{2}-\d{2}$/.test(k) && Array.isArray(d.days[k])).sort().slice(-8);
    for (const k of keys) days[k] = d.days[k].slice(0, 40).map(e => ({ t: String(e?.t ?? "").slice(0, 5), n: String(e?.n ?? "").slice(0, 60), s: String(e?.s ?? e?.n ?? "").slice(0, 24), k: +e?.k || 0, p: +e?.p || 0, c: +e?.c || 0, f: +e?.f || 0 }));
    ctx.state.feed = { at: String(d.at || ""), days }; },
  actions: {
    refresh(ctx) { return widget.load(ctx); },
    // Zelf vinken: telt mee tot de chat het logt (dan herkent de widget het aan de omschrijving en neemt de log het over).
    pick(ctx, args) { const d = String(args?.day ?? ""); if (/^\d{4}-\d{2}-\d{2}$/.test(d)) ctx.state.sel = d === todayIso(ctx) ? null : d; },
    toggle(ctx, args) { const day = /^\d{4}-\d{2}-\d{2}$/.test(String(args?.day)) ? args.day : todayIso(ctx), id = args?.id; if (!MEALS[id] || day > todayIso(ctx)) return; const t = ctx.state.ticks ?? (ctx.state.ticks = {}), list = t[day] ?? [];
      t[day] = list.includes(id) ? list.filter(x => x !== id) : [...list, id];
      for (const k of Object.keys(t)) if (k < addDays(todayIso(ctx), -8)) delete t[k]; },
  },
  leftOut: { small: ["toggle", "pick"], medium: ["toggle", "pick"] },
  render(ctx) {
    const f = ctx.family, sel = selIso(ctx), s = status(ctx, f === "small" || f === "medium" ? undefined : sel), gap = Spacer({ minLength: 8 }), H = heightOf(ctx) - 32;
    let body;
    if (f === "small") body = [rings(ctx, s, "small"), gap, HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, photoIcon(), instrIcon(), refreshBtn(32))];
    else if (f === "medium") body = [rings(ctx, s, "medium"), gap, HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, photoWide(), instrWide(), dashIcon(), refreshBtn())];
    else if (f === "extraWide") body = [HStack({ spacing: 32, align: "top", ...FULL, frameAlign: "topLeading" },
      VStack({ align: "leading", spacing: 0, width: 335, ...FULL, frameAlign: "topLeading" }, links(), Spacer({ minLength: 8 }), tabs(ctx), Spacer({ minLength: 8 }), agenda(ctx, H - 36 - 32 - 16 - 8, sel)),
      VStack({ align: "leading", spacing: 8, width: 335, ...FULL, frameAlign: "topLeading" }, HStack({ spacing: 0, maxWidth: "infinity" }, Spacer({ minLength: 0 }), refreshBtn()), duo(ctx, s)))];
    else body = [bar(), tabs(ctx), agenda(ctx, H - 36 - 32 - 72 - 32, sel), duo(ctx, s)];
    return VStack({ ...root, align: "leading", spacing: f === "large" || f === "extraLarge" ? 8 : 0, design: "rounded" }, body);
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const s = status(ctx); return Gauge({ value: Math.min(s.k, MAX), min: 0, max: MAX, valueLabel: String(Math.round(s.left)), label: "kcal", style: "circularCapacity" }); },
    rectangular: ctx => { const s = status(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      HStack({ spacing: 4 }, Icon("fork-knife", { font: 14, style: "fill" }), Text("Eten", { font: 15, weight: "semibold" })),
      Text(s.over ? num(ctx, -s.left) + " kcal erover" : num(ctx, s.left) + " kcal over", { font: 15, lineLimit: 1, minScale: 0.7 }),
      Text("E " + Math.max(0, PROT - s.p) + " · K " + Math.max(0, GOALS.c - s.c) + " · V " + Math.max(0, GOALS.f - s.f), { font: 15, lineLimit: 1, minScale: 0.7 })); },
    inline: ctx => { const s = status(ctx); return Text(s.over ? num(ctx, -s.left) + " kcal erover" : num(ctx, s.left) + " kcal · " + Math.max(0, PROT - s.p) + " g eiwit", { lineLimit: 1 }); },
  },
};
