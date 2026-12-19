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


def build(path, s, log, today, now, totals, goal_met, as_date, extra=None):
    extra = extra or {}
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

    # gewicht
    wts = sorted(((as_date(r["Date"]), float(r["Weight (kg)"])) for r in extra.get("weight", [])
                  if r.get("Weight (kg)") not in (None, "")), key=lambda x: x[0])
    def wk_avg(monday):
        v = [kg for d, kg in wts if monday <= d <= monday + timedelta(days=6)]
        return (sum(v) / len(v), len(v)) if v else (None, 0)
    mon = today - timedelta(days=today.weekday())
    cur, ncur = wk_avg(mon)
    prev, nprev = wk_avg(mon - timedelta(days=7))
    last = wts[-1] if wts else None
    def fmt(x):
        return f"{x:.1f}".replace(".", ",")
    if last:
        wtoday = (f'<div class="big2">{fmt(last[1])} kg</div><div class="mute">'
                  + ("vandaag gewogen" if last[0] == today else f"laatste weging {last[0].day}-{last[0].month}")
                  + "</div>")
    else:
        wtoday = '<div class="big2">nog geen</div><div class="mute">weging</div>'
    def fmt(x):
        return f"{x:.1f}".replace(".", ",")
    wstats = (f'<div><b>{fmt(cur) if cur else "-"}</b><span class="mute">gem. deze week ({ncur}x)</span></div>'
              f'<div><b>{fmt(prev) if prev else "-"}</b><span class="mute">gem. vorige week</span></div>')
    if cur and prev:
        dlt = cur - prev
        wstats += f'<div><b>{"+" if dlt > 0 else ""}{fmt(dlt)}</b><span class="mute">kg verschil</span></div>'
    span = [today - timedelta(days=i) for i in range(13, -1, -1)]
    wmap = dict(wts)
    vals = [wmap[d] for d in span if d in wmap]
    lo, hi = (min(vals) - 0.5, max(vals) + 0.5) if vals else (0, 1)
    wbars = ""
    for d in span:
        if d in wmap:
            h = (wmap[d] - lo) / (hi - lo) * 100
            wbars += (f'<div class="col"><div class="val" style="bottom:calc({h:.0f}% + 4px)">{fmt(wmap[d])}</div>'
                      f'<div class="bar{" today" if d == today else ""}" style="height:{h:.0f}%"></div></div>')
        else:
            wbars += '<div class="col"></div>'
    wdays = "".join(f'<div class="day">{d.day}</div>' for d in span)

    # training
    tr = {as_date(r["Date"]): r for r in extra.get("training", [])}
    def tlabel(r):
        if not r:
            return "geen", "mute"
        done = str(r.get("Done") or "").lower()
        return (f'{escape(str(r["Session"]))}' + (" ✓" if done == "ja" else " (gepland)" if done == "gepland" else " ✗"),
                "ok" if done == "ja" else "mute")
    tt, tc = tlabel(tr.get(today))
    tnote = escape(str(tr[today]["Note"])) if tr.get(today) and tr[today].get("Note") else ""
    weekrow = ""
    ndone = 0
    for i in range(7):
        d = mon + timedelta(days=i)
        r = tr.get(d)
        lab, cls = tlabel(r)
        if r and str(r.get("Done")).lower() == "ja":
            ndone += 1
        weekrow += f'<div class="tday{" now" if d == today else ""}"><span class="mute">{DAG[i]}</span><b class="{cls}">{lab if r else "·"}</b></div>'

    # geld
    mon_rows = sorted(extra.get("money", []), key=lambda r: str(r["Date"]))
    def eur(x):
        return "-" if x in (None, "") else "€ " + f"{float(x):,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")
    if mon_rows:
        m = mon_rows[-1]
        md = as_date(m["Date"])
        oud = (today - md).days
        money = (f'<div class="big2">{eur(m["Saldo"])}</div><div class="mute">op je betaalrekening, stand t/m {md.day}-{md.month}'
                 + (f' ({oud} dagen oud)' if oud > 2 else "") + '</div><div class="stats" style="margin-top:24px">'
                 f'<div><b>{eur(m.get("Leefgeld over"))}</b><span class="mute">leefgeld over deze maand</span></div>'
                 f'<div><b>{eur(m.get("Per dag"))}</b><span class="mute">per dag</span></div>'
                 f'<div><b>{eur(m.get("Vermogen"))}</b><span class="mute">vermogen</span></div></div>'
                 '<div class="mute" style="margin-top:16px">Werkt bij na een nieuwe bankexport in de Geld-chat.</div>')
    else:
        money = '<div class="mute">Nog geen stand uit het Geldplan.</div>'

    # log-streak (never miss twice) en link naar de Sheet
    ls = extra.get("logstreak") or {"days": 0, "state": "open", "missed": 0, "hist": []}
    scol = {"groen": "#3fb950", "oranje": "#f0883e", "rood": "#e5534b", "open": "#9aa3b2"}[ls["state"]]
    smsg = {"groen": "Netjes. Beantwoord vanavond de avondcheck, \"zoals gepland\" is genoeg.",
            "oranje": "Gisteren gemist. Niet twee keer: beantwoord vandaag de avondcheck.",
            "rood": "Twee dagen gemist, de streak begint opnieuw. Vandaag is dag 1.",
            "open": "Begint zodra je de eerste avondcheck beantwoordt."}[ls["state"]]
    dotc = {"gelogd": "#3fb950", "gemist": "#f0883e", "open": "#3a414d"}
    dots = "".join(f'<i title="{d.day}-{d.month}: {s}" style="background:{dotc.get(s, "#3a414d")}"></i>'
                   for d, s in ls["hist"])
    sheet_url = extra.get("sheet_url")
    sheet_link = (f'<a class="sheet" href="{escape(sheet_url)}" target="_blank" rel="noopener">'
                  'Eten breakdown: wat zit er in je eten →</a>' if sheet_url else "")
    streakbar = (f'<div class="card sbar" style="border-color:{scol}"><div class="snum" style="color:{scol}">'
                 f'{ls["days"]}</div><div class="sbody"><b>dagen op rij gelogd</b><div class="mute">{smsg}</div>'
                 f'<div class="dots">{dots}</div></div>{sheet_link}</div>')

    ring = min(pct, 1) * 100
    ringc = "#e5534b" if (mode == "cut" and kcal > g) else "#4f7df3"
    stamp = f"{DAGLANG[today.weekday()]} {today.day} {MAAND[today.month - 1]} {today.year} · {now:%H:%M}"
    html = f"""<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Dashboard</title>
<meta name="claude:search" content="Persoonlijk dagrapport met gewicht, training, geld en wat er gegeten is: calorieën tegen een dagdoel, eiwit, koolhydraten en vet, de maaltijden van vandaag en de inname van de laatste zeven dagen. Donker dashboard met een voortgangsring, macrokaarten en een staafgrafiek. Ook wel calorie tracker, macro dashboard of eetlog.">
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
.wtop{{display:flex;gap:48px;align-items:flex-end;flex-wrap:wrap}}.chart.small{{height:120px}}.ok{{color:#4f7df3}}
.week{{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px;margin-top:24px}}.tday{{background:#1e232c;border-radius:8px;padding:12px 4px;text-align:center;display:flex;flex-direction:column;gap:4px;font-size:13px}}.tday.now{{outline:1px solid #4f7df3}}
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
.sbar{{display:flex;gap:24px;align-items:center;margin-bottom:16px;border-width:2px}}.snum{{font-size:56px;font-weight:700;line-height:1;flex:none}}
.sbody{{flex:1}}.sbody b{{font-size:18px}}.dots{{display:flex;gap:6px;margin-top:12px}}.dots i{{width:14px;height:14px;border-radius:4px;display:inline-block}}
.sheet{{color:#e8ebf0;background:#262c36;border-radius:8px;padding:12px 16px;text-decoration:none;font-weight:600;flex:none}}.sheet:hover{{background:#2d3a55}}
@media(max-width:800px){{body{{padding:16px}}header{{flex-direction:column;gap:4px}}.sbar{{flex-wrap:wrap}}.sheet{{width:100%;text-align:center}}.grid,.low{{grid-template-columns:1fr}}.hero{{flex-direction:column}}.macs{{grid-template-columns:1fr}}}}
</style></head><body><div class="wrap">
<header><h1>Dashboard</h1><span class="mute">{stamp}</span></header>
{streakbar}
<div class="grid">
 <div class="card hero"><div class="ring"><div>{pct:.0%}</div></div><div>
  <div class="big">{_n(kcal)}</div><div class="mute">van {_n(g)} kcal {word} ({mode})</div>
  <div class="rem {'warn' if warn else ''}">{head} <span class="mute">{sub}</span></div>
  <div class="mute">{pace_txt}</div>
  <div class="rem">{_n(prot)} / {pg} g <span class="mute">eiwit{', nog ' + _n(prem) + ' g' if prem > 0 else ', doel gehaald'}</span></div>
  <div class="mute">Klaar met eten om {s['Stop eating at']}</div></div></div>
 <div class="macs">{cards}</div>
 <div class="card"><div class="h">Waar de kcal van vandaag vandaan komen</div><div class="stack">{stack}</div></div>
 <div class="card"><div class="h">Laatste 7 dagen</div><div class="stats">
  <div><b>{_n(avg_k)}</b><span class="mute">gem. kcal per dag</span></div>
  <div><b>{_n(avg_p)} g</b><span class="mute">gem. eiwit per dag</span></div>
  <div><b>{streak}</b><span class="mute">dagen doel op rij</span></div></div></div>
</div>
<div class="low">
 <div class="card"><div class="h">Gewicht</div><div class="wtop">{wtoday}<div class="stats">{wstats}</div></div>
  <div class="chart small">{wbars}</div><div class="days">{wdays}</div></div>
 <div class="card"><div class="h">Training</div><div class="big2 {tc}">{tt}</div><div class="mute">{tnote or "vandaag"}</div>
  <div class="week">{weekrow}</div><div class="mute" style="margin-top:16px">{ndone} van 4 trainingen gedaan deze week</div></div>
</div>
<div class="low">
 <div class="card"><div class="h">Geld</div>{money}</div>
 <div class="card"><div class="h">Eten, laatste 7 dagen</div><div class="chart"><div class="goal"><span>{word} {_n(g)}</span></div>{bars}</div>
  <div class="days">{labels}</div></div>
</div>
<div class="low">
 <div class="card"><div class="h">Maaltijden vandaag</div>{rows}</div>
 <div class="card"><div class="h">Week in getallen</div><div class="stats">
  <div><b>{_n(avg_k)}</b><span class="mute">gem. kcal</span></div><div><b>{_n(avg_p)} g</b><span class="mute">gem. eiwit</span></div>
  <div><b>{ndone}/4</b><span class="mute">trainingen</span></div></div></div>
</div></div></body></html>"""
    path.write_text(html, encoding="utf-8")
    return path
