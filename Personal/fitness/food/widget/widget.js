// Food tracker. Doel 2.200 kcal is een maximum (cut tot Curaçao 26-01-2027), eiwit 190 g, koolh. 215 g, vet 65 g.
// De waarden hieronder komen uit Personal/fitness/food/food-database.md. Wisselt het menu, pas MEALS aan.
// MEALS: [naam, kcal, eiwit, koolh., vet]
const MAX = 2200, PROT = 190;
const GOALS = { k: MAX, p: PROT, c: 215, f: 65 };
const MACROS = [["k", "kcal", "fire"], ["p", "Eiwit", "barbell"], ["c", "Koolh.", "grains"], ["f", "Vet", "drop"]];
const MEALS = {
  oats: ["Oats", 480, 50, 55, 8], kwarkbak: ["Kwarkbak", 300, 46, 18, 3], lunch: ["Lunch", 620, 58, 60, 16], diner: ["Avond", 648, 55, 60, 21],
  skyr: ["Skyr", 236, 26, 14, 8], kwark: ["Kwark", 142, 25, 10, 1], whey: ["Whey", 120, 24, 3, 2], appel: ["Appel", 95, 0, 22, 0],
};
const CHAT = "https://claude.ai/code/session_011t24oPR8mFWWH41qFtCR1n";   // de chat "Food loggen": daar stuur je de foto
const PLAN = ["oats", "kwarkbak", "lunch", "kwark", "diner"];   // volgorde voor de grote knop
const ALL = Object.keys(MEALS), MED = ["oats", "lunch", "diner", "skyr", "kwark"];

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
const totals = (ctx, day) => entries(ctx, day).reduce((s, [id]) => ({ k: s.k + MEALS[id][1], p: s.p + MEALS[id][2], c: s.c + MEALS[id][3], f: s.f + MEALS[id][4] }), { k: 0, p: 0, c: 0, f: 0 });
const countOf = (ctx, id) => entries(ctx).filter(e => e[0] === id).length;
const nextId = ctx => PLAN.find(id => !countOf(ctx, id)) ?? "skyr";
const num = (ctx, n) => new Intl.NumberFormat(ctx.locale).format(Math.round(n));
const status = ctx => { const o = totals(ctx, dayNow(ctx)), left = MAX - o.k; return { ...o, left, over: left < 0 }; };
const unit = key => (key === "k" ? "" : " g");
const hot = (key, v) => (key === "k" ? v >= GOALS.k * 0.9 : key !== "p" && v > GOALS[key]);
const inkOf = (key, v) => (hot(key, v) ? WARN : INK);
const leftOf = (ctx, key, v, words) => { const d = GOALS[key] - v; return d > 0 ? (words ? "nog " : "") + num(ctx, d) + unit(key) : key === "p" ? "gehaald" : "+" + num(ctx, -d) + unit(key); };
const eaten = (ctx, key, v) => num(ctx, v) + " / " + num(ctx, GOALS[key]) + unit(key);
const bar = (key, v) => Progress({ value: Math.min(v, GOALS[key]), total: GOALS[key], tint: hot(key, v) ? WARN : ACCENT });
const smallLine = (ctx, key, name, v) => { const d = GOALS[key] - v, n = num(ctx, Math.abs(d)) + unit(key), what = key === "k" ? "kcal" : name.toLowerCase();
  return key === "p" && d <= 0 ? "eiwit gehaald" : d >= 0 || key === "p" ? n + " " + what + (key === "k" ? " over" : " nog") : "+" + n + " " + what + " erover"; };
const smallShort = (ctx, key, v) => { const d = GOALS[key] - v, n = num(ctx, Math.abs(d)) + unit(key); return key === "p" && d <= 0 ? "gehaald" : d >= 0 ? n + (key === "k" ? " over" : " nog") : "+" + n + " erover"; };
const mIcon = (icon, key, v, o = {}) => Icon(icon, { font: 17, color: hot(key, v) ? WARN : ACCENT, ...o });
// 3 vormen van dezelfde 4 macro's: small (gewoon nog te eten), medium (1 regel met balk), large en groter (2 regels)
const macros = (ctx, s, mode) => VStack({ align: "leading", spacing: mode === "full" ? 12 : mode === "line" ? 2 : 0, ...LEFT }, MACROS.map(([key, name, icon]) => { const v = s[key];
  if (mode === "small") return HStack({ spacing: 6, height: key === "k" ? 22 : 20, maxWidth: "infinity" }, mIcon(icon, key, v), t(smallShort(ctx, key, v), key === "k" ? 15 : 13, key === "k" ? "bold" : "regular", { label: smallLine(ctx, key, name, v), color: inkOf(key, v), privacy: true, minScale: 0.7, ...LEFT }));
  if (mode === "line") return HStack({ spacing: 8, height: 18, maxWidth: "infinity" }, mIcon(icon, key, v), t(name, 13, "semibold", { width: 44, frameAlign: "leading" }), bar(key, v),
    second(eaten(ctx, key, v), 13, { width: 96, frameAlign: "leading", monospacedDigit: true, minScale: 0.8, privacy: true }), t(leftOf(ctx, key, v, true), 13, "bold", { width: 70, frameAlign: "trailing", textAlign: "trailing", color: inkOf(key, v), minScale: 0.8, privacy: true }));
  return VStack({ align: "leading", spacing: 4, ...LEFT }, HStack({ spacing: 6, maxWidth: "infinity" }, mIcon(icon, key, v), t(name, 15, "semibold"), second(eaten(ctx, key, v), 15, { privacy: true, minScale: 0.8 }), Spacer({ minLength: 0 }), t(leftOf(ctx, key, v, true), 15, "bold", { color: inkOf(key, v), privacy: true })), bar(key, v)); }));

const mealBtn = (ctx, id, h = 32) => { const n = countOf(ctx, id), on = n > 0;
  return Button({ action: "log", args: { id }, label: on ? MEALS[id][0] + ", " + n + " keer gelogd, tik voor nog een" : "Log " + MEALS[id][0] }, t(MEALS[id][0] + (n > 1 && MEALS[id][0].length < 7 ? " ×" + n : ""), 13, "semibold", { color: on ? GROUND : INK, background: on ? INK : null, ...(on ? {} : { border: { color: LINE, width: 1 } }), cornerRadius: h / 2, height: h, maxWidth: "infinity", textAlign: "center", padding: { horizontal: 4 } })); };
const undoBtn = (ctx, wide, h = 32) => Button({ action: "undo", hidden: !entries(ctx).length, label: "Laatste ongedaan maken" }, wide
  ? HStack({ spacing: 4, height: h, maxWidth: "infinity", border: { color: LINE, width: 1 }, clip: "capsule" }, Icon("arrow-bend-up-left", { font: 17, weight: "semibold", color: INK }), t("Terug", 13, "semibold", { padding: { trailing: 4 } }))
  : Icon("arrow-bend-up-left", { font: 17, weight: "semibold", color: INK, width: 32, height: 32, border: { color: LINE, width: 1 }, clip: "circle" }));
const mainBtn = ctx => Button({ action: "logNext", label: "Log volgende: " + MEALS[nextId(ctx)][0] }, t(MEALS[nextId(ctx)][0], 13, "semibold", { color: GROUND, background: INK, cornerRadius: 18, height: 36, maxWidth: "infinity", textAlign: "center", padding: { horizontal: 8 } }));
const photoIcon = () => Link(CHAT, Icon("camera", { label: "Foto loggen in de chat Food loggen", font: 17, weight: "semibold", color: INK, width: 32, height: 32, border: { color: LINE, width: 1 }, clip: "circle" }));
const photoWide = () => Link(CHAT, HStack({ spacing: 6, height: 36, maxWidth: "infinity", background: INK, clip: "capsule" }, Icon("camera", { font: 17, weight: "semibold", color: GROUND }), t("Foto loggen", 13, "semibold", { color: GROUND, padding: { trailing: 4 } })));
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
const plan = (ctx, rh = 24) => VStack({ align: "leading", spacing: 0, ...LEFT }, t("Plan van vandaag", 15, "semibold", { height: 24, ...LEFT }), PLAN.map(id => { const done = countOf(ctx, id) > 0;
  return HStack({ spacing: 8, height: rh, maxWidth: "infinity" }, Icon(done ? "check-circle" : "circle", { font: 17, style: done ? "fill" : undefined, color: done ? ACCENT : GRAY, label: done ? "Gelogd" : "Nog te doen" }),
    t(MEALS[id][0], 13, "regular", { color: done ? GRAY : INK, ...LEFT }), second(MEALS[id][1] + " kcal", 13, { width: 64, textAlign: "trailing", monospacedDigit: true }), second(MEALS[id][2] + " g", 13, { width: 36, textAlign: "trailing", monospacedDigit: true })); }));
const cap = s => second(s, 13, LEFT);

widget = {
  layout: 2,
  initialState: { log: {} }, refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    log(ctx, args) { const day = dayNow(ctx); if (!MEALS[args?.id]) return; ctx.state.log[day] = [...entries(ctx, day), [args.id, ctx.now]]; for (const k of Object.keys(ctx.state.log)) if (+k < day - 45) delete ctx.state.log[k]; },
    logNext(ctx) { const day = dayNow(ctx); ctx.state.log[day] = [...entries(ctx, day), [nextId(ctx), ctx.now]]; },
    undo(ctx) { const day = dayNow(ctx), list = entries(ctx, day); if (list.length) ctx.state.log[day] = list.slice(0, -1); },
  },
  render(ctx) {
    const f = ctx.family, s = status(ctx), gap = Spacer({ minLength: 8 });
    let body;
    if (f === "small") body = [macros(ctx, s, "small"), gap, HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, mainBtn(ctx), undoBtn(ctx, false))];
    else if (f === "medium") body = [macros(ctx, s, "line"), gap, HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, photoIcon(), mainBtn(ctx), mealBtn(ctx, "skyr"), undoBtn(ctx, false))];
    else if (f === "large") body = [macros(ctx, s, "full"), gap, grid(ctx, ALL, 3, 32), Spacer({ minLength: 8 }), photoWide()];
    else if (f === "extraWide") body = [HStack({ spacing: 32, align: "top", ...FULL, frameAlign: "topLeading" },
      VStack({ align: "leading", spacing: 0, width: 335, ...FULL, frameAlign: "topLeading" }, macros(ctx, s, "full"), Spacer({ minLength: 8 }), grid(ctx, ALL, 3, 32), Spacer({ minLength: 8 }), photoWide()),
      VStack({ align: "leading", spacing: 8, width: 335, ...FULL, frameAlign: "topLeading" }, plan(ctx, hasHistory(ctx) ? 28 : 40), hasHistory(ctx) ? [Spacer({ minLength: 8 }), cap("kcal laatste 7 dagen"), week(ctx, "k", MAX, 40), cap(average(ctx))] : null))];
    else body = [macros(ctx, s, "full"), gap, grid(ctx, ALL, 3), Spacer({ minLength: 8 }), photoWide(), gap, plan(ctx),];
    return VStack({ ...root, align: "leading", spacing: 0, design: "rounded" }, body);
  },
  leftOut: { small: ["log"], medium: ["logNext"], large: ["logNext"], extraLarge: ["logNext"] },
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
