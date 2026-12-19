"""Bouwt calorie-report.html uit de log. Wordt aangeroepen door tracker.py, nooit los de xlsx lezen."""
from datetime import timedelta
from html import escape

MEAL_NL = {"breakfast": ("Ontbijt", "🌅"), "lunch": ("Lunch", "☀️"),
           "dinner": ("Avondeten", "🌙"), "snack": ("Snack", "🍎")}
DAG = ["ma", "di", "wo", "do", "vr", "za", "zo"]
MAAND = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus",
         "september", "oktober", "november", "december"]
DAGLANG = ["maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag", "zondag"]
START_H = 7  # begin eetvenster voor het tempo


def _n(x):
    return f"{x:,.0f}".replace(",", ".")


def _hm(s):
    h, m = str(s).split(":")[:2]
    return int(h) + int(m) / 60


def build(path, s, log, today, now, totals, goal_met, as_date):
    g, pg, mode = s["Daily calorie goal"], s["Protein goal (g)"], s["Mode"]
    t, day = totals(log, today)
    kcal, prot, carb, fat = t["Calories"], t["Protein (g)"], t["Carbs (g)"], t["Fat (g)"]
    pct = kcal / g if g else 0

    # tempo: lineair tussen 07:00 en het stopmoment
    end_h = _hm(s["Stop eating at"])
    frac = min(1, max(0, (now.hour + now.minute / 60 - START_H) / (end_h - START_H)))
    pace = g * frac
    diff = kcal - pace
    if mode == "cut":
        if kcal > g:
            head, sub, warn = f"{_n(kcal - g)} kcal", "over je maximum", True
        else:
            head, sub, warn = f"{_n(g - kcal)} kcal", "ruimte", pct >= 0.9
        pace_txt = (f"{_n(abs(diff))} kcal {'voor' if diff > 0 else 'achter'} op tempo"
                    if frac < 1 else "eetvenster is dicht")
        word = "maximum"
    else:
        rem = g - kcal
        head = f"{_n(max(rem, 0))} kcal" if rem > 0 else f"+{_n(-rem)} kcal"
        sub = "nog te eten" if rem > 0 else "boven je minimum"
        warn = rem > 0 and now.hour >= 17
        pace_txt = (f"{_n(abs(diff))} kcal {'voor' if diff > 0 else 'achter'} op tempo"
                    if frac < 1 else "eetvenster is dicht")
        word = "minimum"
    prem = pg - prot

    mk = {"Eiwit": (prot, prot * 4, "#4f7df3"), "Koolhydraten": (carb, carb * 4, "#3a9b6f"),
          "Vet": (fat, fat * 9, "#d08a2e")}
    mtot = sum(v[1] for v in mk.values()) or 1
    cards = "".join(
        f'<div class="card mac"><div class="lbl"><i style="background:{c}"></i>{k}</div>'
        f'<div class="big2">{_n(gr)} g</div><div class="mute">{_n(kc)} kcal · {kc / mtot:.0%}</div></div>'
        for k, (gr, kc, c) in mk.items())
    stack = "".join(f'<span style="flex:{max(kc, 0.01)};background:{c}"></span>'
                    for (gr, kc, c) in mk.values())

    # laatste 7 dagen
    days = [today - timedelta(days=i) for i in range(6, -1, -1)]
    dt = [(d, totals(log, d)[0]) for d in days]
    logged = [x for d, x in dt if x["Meals"]]
    avg_k = sum(x["Calories"] for x in logged) / len(logged) if logged else 0
    avg_p = sum(x["Protein (g)"] for x in logged) / len(logged) if logged else 0
    streak, d = 0, today if goal_met(kcal, s) and t["Meals"] and (mode == "bulk" or frac >= 1) else today - timedelta(days=1)
    while True:
        x = totals(log, d)[0]
        if not x["Meals"] or not goal_met(x["Calories"], s):
            break
        streak += 1
        d -= timedelta(days=1)

    top = max([g * 1.25] + [x["Calories"] for _, x in dt])
    bars, labels = "", ""
    for d, x in dt:
        h = x["Calories"] / top * 100
        over = mode == "cut" and x["Calories"] > g
        cls = "bar today" if d == today else "bar"
        bars += (f'<div class="col"><div class="val" style="bottom:calc({h:.1f}% + 4px)">'
                 f'{_n(x["Calories"]) if x["Meals"] else ""}</div>'
                 f'<div class="{cls}{" over" if over else ""}" style="height:{h:.1f}%"></div></div>')
        labels += f'<div class="day">{DAG[d.weekday()]}</div>'
    goal_pos = g / top * 100

    meals = sorted(day, key=lambda r: str(r["Time"]))
    mmax = max([float(r["Calories"] or 0) for r in meals] + [1])
    rows = ""
    for r in meals:
        name, ico = MEAL_NL.get(r["Meal"], (r["Meal"], "🍽️"))
        w = float(r["Calories"] or 0) / mmax * 100
        src = {"estimated": "geschat", "confirmed": "bevestigd", "database": "database"}.get(r["Source"], r["Source"])
        rows += (f'<div class="meal"><div class="tm">{escape(str(r["Time"]))}</div><div class="mb">'
                 f'<div class="mh"><b>{ico} {name}</b><span>{_n(float(r["Calories"]))} kcal</span></div>'
                 f'<div class="mute">{escape(str(r["Description"]))} · {_n(float(r["Protein (g)"]))} g eiwit · {src}</div>'
                 f'<div class="track"><span style="width:{w:.0f}%"></span></div></div></div>')
    if not rows:
        rows = '<div class="mute">Nog niets gelogd vandaag.</div>'

    ring = min(pct, 1) * 100
    ringc = "#e5534b" if (mode == "cut" and kcal > g) else "#4f7df3"
    stamp = f"{DAGLANG[today.weekday()]} {today.day} {MAAND[today.month - 1]} {today.year} · {now:%H:%M}"
    html = f"""<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Calorie report</title>
<meta name="claude:search" content="Persoonlijk dagrapport van wat er gegeten is: calorieën tegen een dagdoel, eiwit, koolhydraten en vet, de maaltijden van vandaag en de inname van de laatste zeven dagen. Donker dashboard met een voortgangsring, macrokaarten en een staafgrafiek. Ook wel calorie tracker, macro dashboard of eetlog.">
<style>
*{{box-sizing:border-box;margin:0;min-width:0}}:root{{color-scheme:dark}}body{{background:#0e1116;color:#e8ebf0;font:15px/1.4 Inter,-apple-system,system-ui,sans-serif;padding:32px}}
.wrap{{max-width:1120px;margin:auto}}header{{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:24px}}
h1{{font-size:24px}}.mute{{color:#9aa3b2;font-size:13px}}.grid{{display:grid;grid-template-columns:5fr 7fr;gap:16px}}
.card{{background:#171b22;border:1px solid #262c36;border-radius:12px;padding:24px}}
.hero{{display:flex;gap:32px;align-items:center;grid-row:span 3}}
.ring{{width:180px;height:180px;border-radius:50%;flex:none;display:grid;place-items:center;
background:conic-gradient({ringc} {ring:.1f}%,#262c36 0)}}.ring div{{width:144px;height:144px;border-radius:50%;background:#171b22;display:grid;place-items:center;font-size:32px;font-weight:700;color:{ringc}}}
.big{{font-size:56px;font-weight:700;line-height:1}}.big2{{font-size:32px;font-weight:700;margin:8px 0 4px}}
.lbl{{display:flex;gap:8px;align-items:center;color:#c9cfd9}}.lbl i{{width:10px;height:10px;border-radius:3px;display:inline-block}}
.macs{{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}}.h{{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#c9cfd9;font-weight:600;margin-bottom:16px}}
.stack{{display:flex;gap:3px;height:18px}}.stack span{{border-radius:4px}}
.stats{{display:flex;gap:48px}}.stats b{{font-size:28px;display:block}}
.warn{{color:#f0b429;font-weight:600}}.rem{{font-size:20px;font-weight:600;margin-top:16px}}
.low{{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px}}
.meal{{display:flex;gap:16px;padding:12px 0;border-bottom:1px solid #262c36}}.meal:last-child{{border:0}}
.tm{{color:#9aa3b2;width:44px;flex:none;padding-top:2px}}.mb{{flex:1}}.mh{{display:flex;justify-content:space-between}}
.track{{height:6px;background:#262c36;border-radius:3px;margin-top:8px}}.track span{{display:block;height:100%;background:#4f7df3;border-radius:3px}}
.chart{{position:relative;height:200px;display:flex;gap:12px;align-items:flex-end;margin-top:32px}}
.col{{flex:1;height:100%;position:relative;display:flex;justify-content:center;align-items:flex-end}}
.days{{display:flex;gap:12px}}.days div{{flex:1;text-align:center}}
.bar{{width:60%;background:#2d3a55;border-radius:6px 6px 0 0;min-height:2px}}.bar.today{{background:#4f7df3}}.bar.over{{background:#e5534b}}
.val{{position:absolute;font-size:12px;color:#9aa3b2}}.day{{font-size:12px;color:#9aa3b2;margin-top:8px}}
.goal{{position:absolute;left:0;right:0;border-top:1px dashed #9aa3b2;bottom:{goal_pos:.1f}%;z-index:1}}
.goal span{{position:absolute;right:0;top:-18px;font-size:11px;color:#9aa3b2}}
@media(max-width:800px){{.grid,.low{{grid-template-columns:1fr}}.hero{{flex-direction:column}}.macs{{grid-template-columns:1fr}}}}
</style></head><body><div class="wrap">
<header><h1>Calorie report</h1><span class="mute">{stamp}</span></header>
<div class="grid">
 <div class="card hero"><div class="ring"><div>{pct:.0%}</div></div><div>
  <div class="big">{_n(kcal)}</div><div class="mute">van {_n(g)} kcal {word} ({mode})</div>
  <div class="rem {'warn' if warn else ''}">{head} <span class="mute">{sub}</span></div>
  <div class="mute">{pace_txt}</div>
  <div class="rem">{_n(max(prem, 0))} g <span class="mute">{'eiwit nog nodig' if prem > 0 else 'eiwitdoel gehaald'}</span></div>
  <div class="mute">Klaar met eten om {s['Stop eating at']}</div></div></div>
 <div class="macs">{cards}</div>
 <div class="card"><div class="h">Waar de kcal van vandaag vandaan komen</div><div class="stack">{stack}</div></div>
 <div class="card"><div class="h">Laatste 7 dagen</div><div class="stats">
  <div><b>{_n(avg_k)}</b><span class="mute">gem. kcal per dag</span></div>
  <div><b>{_n(avg_p)} g</b><span class="mute">gem. eiwit per dag</span></div>
  <div><b>{streak}</b><span class="mute">dagen doel op rij</span></div></div></div>
</div>
<div class="low">
 <div class="card"><div class="h">Maaltijden vandaag</div>{rows}</div>
 <div class="card"><div class="h">Inname per dag, laatste 7 dagen</div>
  <div class="chart"><div class="goal"><span>{word} {_n(g)}</span></div>{bars}</div>
  <div class="days">{labels}</div></div>
</div></div></body></html>"""
    path.write_text(html, encoding="utf-8")
    return path
