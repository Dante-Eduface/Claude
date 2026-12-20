// Food tracker. Doel 2.200 kcal is een maximum (cut tot Curaçao 26-01-2027), eiwit 190 g.
// De waarden hieronder komen uit Personal/fitness/food/food-database.md. Wisselt het menu, pas MEALS aan.
const MAX = 2200, PROT = 190;
const MEALS = {
  oats: ["Oats", 480, 50], kwarkbak: ["Kwarkbak", 300, 46], lunch: ["Lunch", 620, 58], diner: ["Avond", 648, 55],
  skyr: ["Skyr", 236, 26], kwark: ["Kwark", 142, 25], whey: ["Whey", 120, 24], appel: ["Appel", 95, 0],
};
const PLAN = ["oats", "kwarkbak", "lunch", "kwark", "diner"];   // volgorde voor de grote knop
const ALL = Object.keys(MEALS), MED = ["oats", "lunch", "diner", "skyr", "kwark"];

const P = (light, dark) => ({ light, dark });
const GROUND = P("#A5DDFE", "#012A3E"), WELL = P("#7DCFFE", "#003A54"), INK = P("#012333", "#E5F4FE"), GRAY = P("#012333BF", "#E5F4FEB8");
const ACCENT = P("#024E6E", "#85D2FE"), MUTED = P("#012333B8", "#E5F4FE9E"), WARN = P("#B3261E", "#FF9A8A");
const FAINT = P("#01233326", "#E5F4FE26"), LINE = P("#01233340", "#E5F4FE40");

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
const totals = (ctx, day) => entries(ctx, day).reduce((s, [id]) => ({ k: s.k + MEALS[id][1], p: s.p + MEALS[id][2] }), { k: 0, p: 0 });
const countOf = (ctx, id) => entries(ctx).filter(e => e[0] === id).length;
const nextId = ctx => PLAN.find(id => !countOf(ctx, id)) ?? "skyr";
const num = (ctx, n) => new Intl.NumberFormat(ctx.locale).format(Math.round(n));
const status = ctx => { const { k, p } = totals(ctx, dayNow(ctx)), left = MAX - k; return { k, p, left, over: left < 0, near: k >= MAX * 0.9 }; };

const kcalHero = (ctx, s, font, short) => hero(s.over ? "kcal erover" : s.near ? (short ? "bijna max" : "kcal, bijna max") : "kcal over",
  (s.over ? "+" : "") + num(ctx, Math.abs(s.left)), font, { minScale: 0.7, privacy: true, color: s.near ? WARN : INK, ...LEFT });
const protLine = (ctx, s, short, font = 13) => second(short ? (s.p >= PROT ? "Eiwit gehaald" : font > 13 ? (PROT - s.p) + " g eiwit" : "Eiwit nog " + (PROT - s.p) + " g") : "Eiwit " + s.p + " / " + PROT + " g", font, { privacy: true, minScale: 0.8, ...LEFT });
const protBar = s => Progress({ value: Math.min(s.p, PROT), total: PROT, tint: ACCENT });
const kcalBar = s => Progress({ value: Math.min(s.k, MAX), total: MAX, tint: s.near ? WARN : ACCENT });

const mealBtn = (ctx, id, h = 32) => { const n = countOf(ctx, id), on = n > 0;
  return Button({ action: "log", args: { id }, label: on ? MEALS[id][0] + ", " + n + " keer gelogd, tik voor nog een" : "Log " + MEALS[id][0] }, t(MEALS[id][0] + (n > 1 && MEALS[id][0].length < 7 ? " ×" + n : ""), 13, "semibold", { color: on ? GROUND : INK, background: on ? INK : null, ...(on ? {} : { border: { color: LINE, width: 1 } }), cornerRadius: h / 2, height: h, maxWidth: "infinity", textAlign: "center", padding: { horizontal: 4 } })); };
const undoBtn = (ctx, wide, h = 32) => Button({ action: "undo", hidden: !entries(ctx).length, label: "Laatste ongedaan maken" }, wide
  ? t("Terug", 13, "semibold", { border: { color: LINE, width: 1 }, cornerRadius: h / 2, height: h, maxWidth: "infinity", textAlign: "center", padding: { horizontal: 4 } })
  : Icon("arrow-bend-up-left", { font: 17, weight: "semibold", color: INK, width: 32, height: 32, border: { color: LINE, width: 1 }, clip: "circle" }));
const mainBtn = ctx => Button({ action: "logNext", label: "Log " + MEALS[nextId(ctx)][0] }, t(MEALS[nextId(ctx)][0], 13, "semibold", { color: GROUND, background: INK, cornerRadius: 18, height: 36, maxWidth: "infinity", textAlign: "center", padding: { horizontal: 8 } }));
const grid = (ctx, ids, cols, h = 32) => { const cells = [...ids.map(id => mealBtn(ctx, id, h)), undoBtn(ctx, true, h)];
  return VStack({ spacing: 8 }, Array.from({ length: Math.ceil(cells.length / cols) }, (_, r) => HStack({ spacing: 8 }, cells.slice(r * cols, r * cols + cols)))); };

const week = (ctx, key, goal, h) => { const today = dayNow(ctx);
  return HStack({ spacing: 0 }, daysFrom(today - 6, 7).map((d, i) => { const v = totals(ctx, d)[key], hot = key === "k" && v > goal;
    return [i ? Spacer({ minLength: 0 }) : null, VStack({ spacing: 6, width: 30 },
      ZStack({ align: "bottom", width: 18, height: h, clip: "capsule" }, Rectangle({ fill: FAINT }), Rectangle({ fill: hot ? WARN : d === today ? INK : ACCENT, height: h * Math.min(v, goal) / goal })),
      t(sayDay(d, ctx.locale, { weekday: "narrow" }), 13, d === today ? "semibold" : "regular", { label: sayDay(d, ctx.locale, { weekday: "long" }) + ", " + v + (key === "k" ? " kcal" : " g eiwit"), color: d === today ? INK : GRAY }))]; })); };
const average = ctx => { const days = daysFrom(dayNow(ctx) - 6, 7).filter(d => entries(ctx, d).length), n = days.length || 1;
  return days.length ? "Gemiddeld " + num(ctx, days.reduce((a, d) => a + totals(ctx, d).k, 0) / n) + " kcal · " + num(ctx, days.reduce((a, d) => a + totals(ctx, d).p, 0) / n) + " g eiwit" : "Nog geen gemiddelde"; };
const head = (ctx, s) => VStack({ align: "leading", spacing: 4, ...LEFT }, kcalHero(ctx, s, 34), kcalBar(s), second(num(ctx, s.k) + " van " + num(ctx, MAX) + " kcal", 13, { privacy: true, ...LEFT }), protLine(ctx, s), protBar(s));
const hasHistory = ctx => daysFrom(dayNow(ctx) - 6, 6).some(d => entries(ctx, d).length);
const plan = (ctx, rh = 26) => VStack({ align: "leading", spacing: 0, ...LEFT }, t("Plan van vandaag", 15, "semibold", { height: 28, ...LEFT }), PLAN.map(id => { const done = countOf(ctx, id) > 0;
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
    if (f === "small") body = [kcalHero(ctx, s, 28, true), protLine(ctx, s, true), gap, HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } }, mainBtn(ctx), undoBtn(ctx, false))];
    else if (f === "medium") body = [HStack({ spacing: 16, align: "top", ...FULL }, VStack({ align: "leading", spacing: 4, width: 118 }, kcalHero(ctx, s, 34), protLine(ctx, s, true, 15), protBar(s), Spacer()), grid(ctx, MED, 2))];
    else if (f === "large") body = [head(ctx, s), gap, grid(ctx, ALL, 3, 40), gap, hasHistory(ctx) ? [cap("kcal laatste 7 dagen"), week(ctx, "k", MAX, 24)] : null];
    else if (f === "extraWide") body = [HStack({ spacing: 32, align: "top", ...FULL, frameAlign: "topLeading" },
      VStack({ align: "leading", spacing: 0, width: 335, ...FULL, frameAlign: "topLeading" }, head(ctx, s), Spacer({ minLength: 8 }), grid(ctx, ALL, 3, 40)),
      VStack({ align: "leading", spacing: 8, width: 335, ...FULL, frameAlign: "topLeading" }, plan(ctx, hasHistory(ctx) ? 28 : 40), hasHistory(ctx) ? [Spacer({ minLength: 8 }), cap("kcal laatste 7 dagen"), week(ctx, "k", MAX, 40), cap(average(ctx))] : null))];
    else body = [head(ctx, s), gap, grid(ctx, ALL, 3), gap, plan(ctx), gap, hasHistory(ctx) ? [cap("kcal laatste 7 dagen"), week(ctx, "k", MAX, 40), cap(average(ctx))] : null];
    return VStack({ ...root, align: "leading", spacing: 0, design: "rounded" }, body);
  },
  leftOut: { small: ["log"], medium: ["logNext"], large: ["logNext"], extraLarge: ["logNext"] },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const s = status(ctx); return Gauge({ value: Math.min(s.k, MAX), min: 0, max: MAX, valueLabel: String(Math.round(s.left)), label: "kcal", style: "circularCapacity" }); },
    rectangular: ctx => { const s = status(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      HStack({ spacing: 4 }, Icon("fork-knife", { font: 14, style: "fill" }), Text("Eten", { font: 15, weight: "semibold" })),
      Text(s.over ? num(ctx, -s.left) + " kcal erover" : num(ctx, s.left) + " kcal over", { font: 15, lineLimit: 1, minScale: 0.7 }),
      Text("Eiwit " + s.p + " / " + PROT + " g", { font: 15, lineLimit: 1, minScale: 0.7 })); },
    inline: ctx => { const s = status(ctx); return Text(s.over ? num(ctx, -s.left) + " kcal erover" : num(ctx, s.left) + " kcal · " + Math.max(0, PROT - s.p) + " g eiwit", { lineLimit: 1 }); },
  },
  control: ctx => { const s = status(ctx); return { title: "Log volgende", value: num(ctx, s.left) + " kcal", icon: "fork-knife", action: "logNext", privacy: true }; },
};
