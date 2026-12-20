// Food tracker. Doel 2.200 kcal is een maximum (cut tot Curaçao 26-01-2027), eiwit 190 g, koolh. 215 g, vet 65 g.
// De waarden hieronder komen uit Personal/fitness/food/food-database.md. Wisselt het menu, pas MEALS aan.
// MEALS: [naam, kcal, eiwit, koolh., vet, korte naam voor kleine knoppen]
// Lunch en avond ('lunch', 'diner') zijn elke week de echte gerechten uit het Koken-doc (menu week 51, per portie).
const MAX = 2200, PROT = 190;
const GOALS = { k: MAX, p: PROT, c: 215, f: 65 };
const MACROS = [["k", "kcal", "fire"], ["p", "Eiwit", "barbell"], ["c", "Koolh.", "grains"], ["f", "Vet", "drop"]];
const MEALS = {
  oats: ["Oats", 480, 50, 55, 8, "Oats"], kwarkbak: ["Kwark", 300, 46, 18, 3, "Kwark"],
  lunch: ["Kerrie-kip", 646, 56, 80, 7, "Kerrie"], diner: ["Pinda-soja kip", 648, 55, 66, 17, "Pinda"],
  whey: ["Protein shake", 120, 24, 3, 2, "Shake"],
};
// Oude knoppen (skyr, kwark, appel) zijn weg, maar wat er al mee gelogd is blijft meetellen.
const OLD = { skyr: ["Skyr", 236, 26, 14, 8], kwark: ["Kwark", 142, 25, 10, 1], appel: ["Appel", 95, 0, 22, 0] };
const meal = id => MEALS[id] ?? OLD[id];
const CHAT = "https://claude.ai/code/session_011t24oPR8mFWWH41qFtCR1n";   // de chat "Food loggen": daar stuur je de foto
const KOKEN = "https://claude.ai/artifact/LYhwoMJhFjV4VomkzvZp8U";   // Koken-doc: recepten, weegkaart en kookschema van de week
const COLORS = { k: "#FFB547", p: "#6CC8F5", c: "#7BE0A4", f: "#FF8FB1" };   // 4 macro's, 4 kleuren
const PLAN = ["kwarkbak", "lunch", "oats", "diner"];   // volgorde van de dag (12:00, 12:00, 15:00, 18:00) voor de grote knop
const ALL = ["oats", "kwarkbak", "lunch", "diner", "whey"];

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
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const { t, second, hero, root } = system({ ground: GROUND, well: WELL, ink: INK, gray: GRAY, accent: ACCENT, muted: MUTED });
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };

// 1 log per dag, vandaag ook: log[dag] = [[id, ms], ...]
const dayNow = ctx => dayOf(ctx.now, ctx.timeZone);
const entries = (ctx, day = dayNow(ctx)) => ctx.state.log[day] ?? [];
const totals = (ctx, day) => entries(ctx, day).reduce((s, [id]) => ({ k: s.k + meal(id)[1], p: s.p + meal(id)[2], c: s.c + meal(id)[3], f: s.f + meal(id)[4] }), { k: 0, p: 0, c: 0, f: 0 });
const countOf = (ctx, id) => entries(ctx).filter(e => e[0] === id).length;
const nextId = ctx => PLAN.find(id => !countOf(ctx, id)) ?? "whey";
const num = (ctx, n) => new Intl.NumberFormat(ctx.locale).format(Math.round(n));
const status = ctx => { const o = totals(ctx, dayNow(ctx)), left = MAX - o.k; return { ...o, left, over: left < 0 }; };
const unit = key => (key === "k" ? "" : " g");
const hot = (key, v) => (key === "k" ? v >= GOALS.k * 0.9 : key !== "p" && v > GOALS[key]);
const inkOf = (key, v) => (hot(key, v) ? WARN : INK);
const leftOf = (ctx, key, v, words) => { const d = GOALS[key] - v; return d > 0 ? (words ? "nog " : "") + num(ctx, d) + unit(key) : key === "p" ? "gehaald" : "+" + num(ctx, -d) + unit(key); };
const eaten = (ctx, key, v) => num(ctx, v) + " / " + num(ctx, GOALS[key]) + unit(key);
const ringColor = (key, v) => (hot(key, v) ? WARN : COLORS[key]);
const ARC = [["A", 0.5, 0.5, 0.5, 0, 359.9]];
const ring = (d, w, key, v, ...kids) => ZStack({ width: d, height: d },
  Path({ d: ARC, stroke: FAINT, lineWidth: w, width: d - w, height: d - w }),
  v > 0 ? Path({ d: ARC, stroke: ringColor(key, v), lineWidth: w, trim: [0, Math.min(v / GOALS[key], 1)], rotation: -90, lineCap: "round", width: d - w, height: d - w }) : null, kids);
const SIZES = { small: { D: 64, w: 8, d: 16, sw: 3, gap: 8 }, medium: { D: 82, w: 10, d: 26, sw: 3, gap: 2 }, large: { D: 140, w: 14, d: 44, sw: 5, gap: 4 } };
const shortLeft = (ctx, key, v) => { const d = GOALS[key] - v; return d > 0 ? num(ctx, d) : key === "p" ? "0" : "+" + num(ctx, -d); };
const say = (ctx, key, name, v) => name + ": " + eaten(ctx, key, v) + ", " + leftOf(ctx, key, v, true);   // voor VoiceOver
// Links 1 grote ring (kcal), rechts 3 kleine ringen onder elkaar (eiwit, koolh., vet), elk een eigen kleur
const rings = (ctx, s, mode) => { const z = SIZES[mode], k = s.k;
  const big = ring(z.D, z.w, "k", k, VStack({ spacing: 6, label: say(ctx, "k", "kcal", k) },
    t(leftOf(ctx, "k", k, false), mode === "large" ? 28 : mode === "medium" ? 17 : 15, "bold", { color: inkOf("k", k), privacy: true, minScale: 0.6 }),
    mode === "small" ? null : t(mode === "large" ? (s.over ? "kcal erover" : "kcal over") : "kcal", 15, "regular", { color: GRAY })));
  const side = MACROS.slice(1).map(([key, name, icon]) => { const v = s[key], c = ringColor(key, v), lab = say(ctx, key, name, v);
    if (mode === "small") return HStack({ spacing: 4, height: z.d }, ring(z.d, z.sw, key, v), t(shortLeft(ctx, key, v), 13, "semibold", { label: lab, color: inkOf(key, v), privacy: true, ...LEFT }));
    if (mode === "medium") return HStack({ spacing: 6, height: z.d, maxWidth: "infinity" }, ring(z.d, z.sw, key, v, t(name[0], 13, "bold", { color: c })),
      second(eaten(ctx, key, v), 13, { label: lab, monospacedDigit: true, minScale: 0.8, privacy: true, ...LEFT }), t(leftOf(ctx, key, v, true), 13, "bold", { color: inkOf(key, v), minScale: 0.8, privacy: true }));
    return HStack({ spacing: 8, height: z.d, maxWidth: "infinity" }, ring(z.d, z.sw, key, v, t(num(ctx, v), 13, "bold", { color: c, privacy: true, minScale: 0.8 })),
      VStack({ align: "leading", spacing: 8, ...LEFT }, HStack({ spacing: 4 }, Icon(icon, { font: 17, color: c, label: name }), t(leftOf(ctx, key, v, true).replace(/ g$/, ""), 15, "bold", { label: lab, color: inkOf(key, v), privacy: true })))); });
  return HStack({ spacing: mode === "large" ? 12 : 8, align: "center", maxWidth: "infinity" }, big, VStack({ align: "leading", spacing: z.gap, ...LEFT }, side)); };

const duo = (ctx, s) => { const unitOf = (key, name, color, v) => HStack({ spacing: 8, align: "center", maxWidth: "infinity" },
    ring(60, 7, key, v, t(key === "p" ? num(ctx, Math.max(0, GOALS.p - v)) : leftOf(ctx, key, v, false), 15, "bold", { color: inkOf(key, v), privacy: true, minScale: 0.7 })),
    VStack({ align: "leading", spacing: 8, ...LEFT }, t(name, 15, "semibold", { color: color }), second(key === "k" ? (v > GOALS.k ? "kcal erover" : "kcal nog") : "g nog", 13, { privacy: true })));
  return HStack({ spacing: 12, maxWidth: "infinity" }, unitOf("k", "Kcal", COLORS.k, s.k), unitOf("p", "Eiwit", COLORS.p, s.p)); };
const mealBtn = (ctx, id, h = 32, short) => { const n = countOf(ctx, id), on = n > 0, name = short ? MEALS[id][5] : MEALS[id][0];
  return Button({ action: "log", args: { id }, label: on ? MEALS[id][0] + ", " + n + " keer gelogd, tik voor nog een" : "Log " + MEALS[id][0] }, t(name + (n > 1 && name.length < 7 ? " ×" + n : ""), 13, "semibold", { color: on ? GROUND : INK, background: on ? INK : null, ...(on ? {} : { border: { color: LINE, width: 1 } }), cornerRadius: h / 2, height: h, maxWidth: "infinity", textAlign: "center", padding: { horizontal: 4 } })); };
const undoBtn = (ctx, wide, h = 32) => Button({ action: "undo", hidden: !entries(ctx).length, label: "Laatste ongedaan maken" }, wide
  ? HStack({ spacing: 4, height: h, maxWidth: "infinity", border: { color: LINE, width: 1 }, clip: "capsule" }, Icon("arrow-bend-up-left", { font: 17, weight: "semibold", color: INK }), t("Terug", 13, "semibold", { padding: { trailing: 4 } }))
  : Icon("arrow-bend-up-left", { font: 17, weight: "semibold", color: INK, width: 32, height: 32, border: { color: LINE, width: 1 }, clip: "circle" }));
const mainBtn = ctx => Button({ action: "logNext", label: "Log volgende: " + MEALS[nextId(ctx)][0] }, t(MEALS[nextId(ctx)][5], 13, "semibold", { color: GROUND, background: INK, cornerRadius: 18, height: 36, maxWidth: "infinity", textAlign: "center", padding: { horizontal: 8 } }));
const photoIcon = () => Link(CHAT, Icon("camera", { label: "Foto loggen in de chat Food loggen", font: 17, weight: "semibold", color: INK, width: 32, height: 32, border: { color: LINE, width: 1 }, clip: "circle" }));
const photoWide = () => Link(CHAT, HStack({ spacing: 6, height: 36, maxWidth: "infinity", background: INK, clip: "capsule" }, Icon("camera", { font: 17, weight: "semibold", color: GROUND }), t("Foto loggen", 13, "semibold", { color: GROUND, padding: { trailing: 4 } })));
const instrIcon = () => Link(KOKEN, Icon("book-open", { label: "Instructies: recepten en kookschema", font: 17, weight: "semibold", color: INK, width: 32, height: 32, border: { color: LINE, width: 1 }, clip: "circle" }));
const instrWide = () => Link(KOKEN, HStack({ spacing: 6, height: 36, maxWidth: "infinity", border: { color: LINE, width: 1 }, clip: "capsule" }, Icon("book-open", { font: 17, weight: "semibold", color: INK }), t("Instructies", 13, "semibold", { padding: { trailing: 4 } })));
const links = () => HStack({ spacing: 8 }, photoWide(), instrWide());
const grid = (ctx, ids, cols, h = 32) => { const cells = [...ids.map(id => mealBtn(ctx, id, h)), undoBtn(ctx, true, h)];
  return VStack({ spacing: 8 }, Array.from({ length: Math.ceil(cells.length / cols) }, (_, r) => HStack({ spacing: 8 }, cells.slice(r * cols, r * cols + cols)))); };

const week = (ctx, key, goal, h) => { const today = dayNow(ctx);
  return HStack({ spacing: 0 }, daysFrom(today - 6, 7).map((d, i) => { const v = totals(ctx, d)[key], hot = key === "k" && v > goal;
    return [i ? Spacer({ minLength: 0 }) : null, VStack({ spacing: 6, width: 30 },
      ZStack({ align: "bottom", width: 18, height: h, clip: "capsule" }, Rectangle({ fill: FAINT }), Rectangle({ fill: hot ? WARN : d === today ? INK : ACCENT, height: h * Math.min(v, goal) / goal })),
      t(sayDay(d, ctx.locale, { weekday: "narrow" }), 13, d === today ? "semibold" : "regular", { label: sayDay(d, ctx.locale, { weekday: "long" }) + ", " + v + (key === "k" ? " kcal" : " g eiwit"), color: d === today ? INK : GRAY }))]; })); };
const average = ctx => { const days = daysFrom(dayNow(ctx) - 6, 7).filter(d => entries(ctx, d).length), n = days.length || 1;
  return days.length ? "Gemiddeld " + num(ctx, days.reduce((a, d) => a + totals(ctx, d).k, 0) / n) + " kcal · " + num(ctx, days.reduce((a, d) => a + totals(ctx, d).p, 0) / n) + " g eiwit" : "Nog geen gemiddelde"; };
const hasHistory = ctx => daysFrom(dayNow(ctx) - 6, 6).some(d => entries(ctx, d).length);
const plan = (ctx, rh = 24) => VStack({ align: "leading", spacing: 0, ...LEFT }, PLAN.map(id => { const done = countOf(ctx, id) > 0;
  return HStack({ spacing: 8, height: rh, maxWidth: "infinity" }, Icon(done ? "check-circle" : "circle", { font: 17, style: done ? "fill" : undefined, color: done ? ACCENT : GRAY, label: done ? "Gelogd" : "Nog te doen" }),
    t(MEALS[id][0], 13, "regular", { color: done ? GRAY : INK, ...LEFT }), second(MEALS[id][1] + " kcal", 13, { width: 64, textAlign: "trailing", monospacedDigit: true }), second(MEALS[id][2] + " g", 13, { width: 36, textAlign: "trailing", monospacedDigit: true })); }));
const cap = s => second(s, 13, LEFT);
// Agenda: tijden uit het weekmenu (lunch 12:00, oats 14:30, diner 18:00). Op gymdagen (di, do, za, zo) staat de protein shake na de gym erbij, 16:45 (training 15:15 tot 16:45 volgens Todoist, project Agenda).
const TIMES = { kwarkbak: "12:00", lunch: "12:00", oats: "14:30", diner: "18:00" };
const GYM = { 2: "16:45", 4: "16:45", 6: "16:45", 0: "16:45" };
const agenda = (ctx, rh = 64) => { const wd = (dayNow(ctx) + 4) % 7, rows = [...PLAN.map(id => [TIMES[id], id]), ...(GYM[wd] ? [[GYM[wd], "whey"]] : [])].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  return VStack({ align: "leading", spacing: 0, ...LEFT }, rows.map(([time, id]) => { const done = countOf(ctx, id) > 0, m = MEALS[id];
    return Button({ action: "toggle", args: { id }, label: (done ? "Gelogd, tik om weg te halen: " : "Log ") + m[0] + ", " + time },
      HStack({ spacing: 10, height: rh, maxWidth: "infinity" }, t(time, 17, "regular", { color: done ? GRAY : INK, width: 56 }),
        VStack({ align: "leading", spacing: 0, ...LEFT }, t(m[0], 17, "semibold", { color: done ? GRAY : INK, ...LEFT }), second(m[1] + " kcal · " + m[2] + " g eiwit", 15, { ...LEFT })),
        Icon(done ? "check-circle" : "circle", { font: 28, style: done ? "fill" : undefined, color: done ? ACCENT : GRAY }))); })); };
const bar = () => HStack({ spacing: 8 }, photoWide(), instrWide());

widget = {
  layout: 2,
  initialState: { log: {} }, refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    log(ctx, args) { const day = dayNow(ctx); if (!MEALS[args?.id]) return; ctx.state.log[day] = [...entries(ctx, day), [args.id, ctx.now]]; for (const k of Object.keys(ctx.state.log)) if (+k < day - 45) delete ctx.state.log[k]; },
    toggle(ctx, args) { const day = dayNow(ctx); if (!MEALS[args?.id]) return; const list = entries(ctx, day); ctx.state.log[day] = list.some(e => e[0] === args.id) ? list.filter(e => e[0] !== args.id) : [...list, [args.id, ctx.now]]; },
    logNext(ctx) { const day = dayNow(ctx); ctx.state.log[day] = [...entries(ctx, day), [nextId(ctx), ctx.now]]; },
    undo(ctx) { const day = dayNow(ctx), list = entries(ctx, day); if (list.length) ctx.state.log[day] = list.slice(0, -1); },
  },
  render(ctx) {
    const f = ctx.family, s = status(ctx), gap = Spacer({ minLength: 8 });
    let body;
    if (f === "small") body = [rings(ctx, s, "small"), gap, HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, mainBtn(ctx), undoBtn(ctx, false))];
    else if (f === "medium") body = [rings(ctx, s, "medium"), gap, HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, photoIcon(), instrIcon(), mainBtn(ctx), mealBtn(ctx, "whey", 32, true), undoBtn(ctx, false))];
    else if (f === "large") body = [rings(ctx, s, "large"), gap, grid(ctx, ALL, 2, 36), gap, links()];
    else if (f === "extraWide") body = [HStack({ spacing: 32, align: "top", ...FULL, frameAlign: "topLeading" },
      VStack({ align: "leading", spacing: 0, width: 335, ...FULL, frameAlign: "topLeading" }, bar(), Spacer({ minLength: 8 }), agenda(ctx, 52)),
      VStack({ align: "leading", spacing: 8, width: 335, ...FULL, frameAlign: "topLeading" }, duo(ctx, s), hasHistory(ctx) ? [Spacer({ minLength: 8 }), cap("kcal laatste 7 dagen"), week(ctx, "k", MAX, 40), cap(average(ctx))] : null))];
    else body = [bar(), gap, agenda(ctx), gap, duo(ctx, s)];
    return VStack({ ...root, align: "leading", spacing: 0, design: "rounded" }, body);
  },
  leftOut: { small: ["log", "toggle"], medium: ["logNext", "toggle"], large: ["logNext", "toggle", "log", "undo"], extraLarge: ["logNext", "log", "undo"] },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const s = status(ctx); return Gauge({ value: Math.min(s.k, MAX), min: 0, max: MAX, valueLabel: String(Math.round(s.left)), label: "kcal", style: "circularCapacity" }); },
    rectangular: ctx => { const s = status(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      HStack({ spacing: 4 }, Icon("fork-knife", { font: 14, style: "fill" }), Text("Eten", { font: 15, weight: "semibold" })),
      Text(s.over ? num(ctx, -s.left) + " kcal erover" : num(ctx, s.left) + " kcal over", { font: 15, lineLimit: 1, minScale: 0.7 }),
      Text("E " + Math.max(0, PROT - s.p) + " · K " + Math.max(0, GOALS.c - s.c) + " · V " + Math.max(0, GOALS.f - s.f), { font: 15, lineLimit: 1, minScale: 0.7 })); },
    inline: ctx => { const s = status(ctx); return Text(s.over ? num(ctx, -s.left) + " kcal erover" : num(ctx, s.left) + " kcal · " + Math.max(0, PROT - s.p) + " g eiwit", { lineLimit: 1 }); },
  },
  control: ctx => { const s = status(ctx); return { title: "Log volgende", value: num(ctx, s.left) + " kcal", icon: "fork-knife", action: "logNext", privacy: true }; },
};
