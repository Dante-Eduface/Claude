#!/usr/bin/env python3
"""Calorie- en macrotracker. ENIGE toegang tot calorie-log.xlsx: nooit met de hand bewerken.

Commando's:
  init        [--goal 2200] [--mode cut|bulk] [--protein 190] [--cutoff 20:00]
  log         --meal ontbijt|lunch|diner|snack --desc TEKST --kcal N --protein G --carbs G --fat G
              [--source estimated|confirmed|database] [--date JJJJ-MM-DD] [--time HH:MM]
  amend       --id N [--meal ..] [--desc ..] [--kcal ..] [--protein ..] [--carbs ..] [--fat ..]
              [--source ..] [--date ..] [--time ..] | --id N --delete
  status      [--date JJJJ-MM-DD]
  report      [--days 7] [--end JJJJ-MM-DD]
  weight      KG [--date ..] [--note ..]          (Wegen-thread is eigenaar, hier alleen overnemen)
  training    SESSIE [--done ja|nee|gepland] [--date ..] [--note ..]
  check       gelogd|gemist|open [--date ..] [--note ..]   (avondcheck beantwoord? voor de streak)
  feed        [--date ..]   (widget-data.json = data.json van de iPhone-widget Food Tracker)
  money       --per JJJJ-MM-DD --saldo N [--leefgeld N] [--perdag N] [--vermogen N]  (uit Geldplan)
  set-goal    N [--mode cut|bulk] [--protein G] [--cutoff HH:MM]
  list        [--date JJJJ-MM-DD]
  html        [--date JJJJ-MM-DD]   (calorie-report.html; gebeurt ook vanzelf na elke log/amend)

Datamap: $CALORIE_DATA_DIR, anders <repo>/Personal/fitness/food.
"""
import argparse
import os
import sys
from datetime import date, datetime, timedelta
from pathlib import Path

try:
    from zoneinfo import ZoneInfo
    TZ = ZoneInfo("Europe/Amsterdam")
except Exception:  # pragma: no cover
    TZ = None

from openpyxl import Workbook, load_workbook
from openpyxl.styles import Font, PatternFill
from openpyxl.utils import get_column_letter

REPO = Path(__file__).resolve().parents[4]
DATA_DIR = Path(os.environ.get("CALORIE_DATA_DIR", REPO / "Personal" / "fitness" / "food"))
XLSX = DATA_DIR / "calorie-log.xlsx"
REPORT = DATA_DIR / "calorie-report.html"
FEED = DATA_DIR / "widget-data.json"  # data.json van de widget "Food Tracker"

LOG_COLS = ["ID", "Date", "Time", "Meal", "Description", "Calories", "Protein (g)",
            "Carbs (g)", "Fat (g)", "Source"]
SUM_COLS = ["Date", "Calories", "Protein (g)", "Carbs (g)", "Fat (g)", "Meals", "Goal",
            "Remaining", "Goal met", "Protein goal", "Protein met"]
MEALS = {"ontbijt": "breakfast", "breakfast": "breakfast", "lunch": "lunch",
         "diner": "dinner", "avondeten": "dinner", "dinner": "dinner",
         "snack": "snack", "tussendoortje": "snack"}
SOURCES = ("estimated", "confirmed", "database")
DEFAULTS = {"Daily calorie goal": 2200, "Mode": "cut", "Protein goal (g)": 190,
            "Stop eating at": "20:00"}
NEAR = 0.90  # cut: waarschuwen vanaf 90% van het doel
HEAD = Font(bold=True, color="FFFFFF")
FILL = PatternFill("solid", fgColor="1F2937")


def now():
    return datetime.now(TZ) if TZ else datetime.now()


def die(msg):
    print(f"FOUT: {msg}", file=sys.stderr)
    sys.exit(1)


def header(ws, cols, widths=None):
    ws.append(cols)
    for i, _ in enumerate(cols, 1):
        c = ws.cell(row=1, column=i)
        c.font, c.fill = HEAD, FILL
        ws.column_dimensions[get_column_letter(i)].width = (widths or {}).get(i, 14)
    ws.freeze_panes = "A2"


WEIGHT_COLS = ["Date", "Weight (kg)", "Note"]
TRAIN_COLS = ["Date", "Session", "Done", "Note"]
MONEY_COLS = ["Date", "Saldo", "Leefgeld over", "Per dag", "Vermogen", "Note"]
CHECK_COLS = ["Date", "Status", "Note"]
SHEET_URL = "https://claude.ai/artifact/Ry8RP37iSBEVtc2YDrJWSM"  # Claude Sheet "Eten breakdown"


def load():
    if not XLSX.exists():
        die(f"{XLSX} bestaat niet. Draai eerst: tracker.py init")
    wb = load_workbook(XLSX)
    for name in ("Log", "Daily Summary", "Settings"):
        if name not in wb.sheetnames:
            die(f"sheet '{name}' ontbreekt in {XLSX}")
    if "Weight" not in wb.sheetnames:
        header(wb.create_sheet("Weight"), WEIGHT_COLS, {1: 12, 3: 30})
    if "Training" not in wb.sheetnames:
        header(wb.create_sheet("Training"), TRAIN_COLS, {1: 12, 2: 14, 4: 40})
    if "Money" not in wb.sheetnames:
        header(wb.create_sheet("Money"), MONEY_COLS, {1: 12, 6: 40})
    if "Checks" not in wb.sheetnames:
        header(wb.create_sheet("Checks"), CHECK_COLS, {1: 12, 2: 10, 3: 40})
    return wb


def sheet_rows(wb, name, cols):
    return [dict(zip(cols, r)) for r in wb[name].iter_rows(min_row=2, values_only=True) if r and r[0]]


def upsert(wb, name, d, values):
    ws = wb[name]
    for row in ws.iter_rows(min_row=2):
        if row[0].value and as_date(row[0].value) == d:
            for i, v in enumerate(values, 1):
                row[i].value = v
            return
    ws.append([d.isoformat()] + list(values))
    rows_ = sorted(ws.iter_rows(min_row=2, values_only=True), key=lambda r: str(r[0]))
    ws.delete_rows(2, ws.max_row)
    for r in rows_:
        ws.append(list(r))


def settings(wb):
    s = dict(DEFAULTS)
    for row in wb["Settings"].iter_rows(min_row=2, values_only=True):
        if row and row[0]:
            s[row[0]] = row[1]
    s["Daily calorie goal"] = int(s["Daily calorie goal"])
    s["Protein goal (g)"] = int(s["Protein goal (g)"])
    s["Mode"] = str(s["Mode"]).lower()
    return s


def write_settings(wb, s):
    ws = wb["Settings"]
    ws.delete_rows(2, ws.max_row)
    for k in DEFAULTS:
        ws.append([k, s[k]])
    ws.append(["Note", "cut = doel is een maximum; bulk = doel is een minimum"])


def rows(wb):
    out = []
    for r in wb["Log"].iter_rows(min_row=2, values_only=True):
        if r and r[0] is not None:
            out.append(dict(zip(LOG_COLS, r)))
    return out


def as_date(v):
    if isinstance(v, datetime):
        return v.date()
    if isinstance(v, date):
        return v
    return datetime.strptime(str(v), "%Y-%m-%d").date()


def totals(log, d):
    day = [r for r in log if as_date(r["Date"]) == d]
    t = {k: round(sum(float(r[k] or 0) for r in day), 1)
         for k in ("Calories", "Protein (g)", "Carbs (g)", "Fat (g)")}
    t["Meals"] = len(day)
    return t, day


def goal_met(kcal, s):
    g = s["Daily calorie goal"]
    return kcal <= g if s["Mode"] == "cut" else kcal >= g


def rebuild_summary(wb):
    s = settings(wb)
    log = rows(wb)
    ws = wb["Daily Summary"]
    ws.delete_rows(2, ws.max_row)
    for d in sorted({as_date(r["Date"]) for r in log}):
        t, _ = totals(log, d)
        g = s["Daily calorie goal"]
        ws.append([d.isoformat(), t["Calories"], t["Protein (g)"], t["Carbs (g)"], t["Fat (g)"],
                   t["Meals"], g, round(g - t["Calories"], 1),
                   "yes" if goal_met(t["Calories"], s) else "no",
                   s["Protein goal (g)"],
                   "yes" if t["Protein (g)"] >= s["Protein goal (g)"] else "no"])


def save(wb):
    rebuild_summary(wb)
    wb.save(XLSX)
    write_report(wb)


def write_report(wb, d=None):
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    import report_html
    n = now()
    extra = {"weight": sheet_rows(wb, "Weight", WEIGHT_COLS), "training": sheet_rows(wb, "Training", TRAIN_COLS),
             "money": sheet_rows(wb, "Money", MONEY_COLS),
             "logstreak": log_streak(wb, d or n.date()), "sheet_url": SHEET_URL}
    return report_html.build(REPORT, settings(wb), rows(wb), d or n.date(), n, totals, goal_met, as_date, extra)


def log_streak(wb, today):
    """Never miss twice: elke beantwoorde avondcheck telt +1. Eén gemiste dag laat de streak staan
    (oranje), twee gemiste dagen op rij zetten hem op 0 (rood). Een dag zonder rij in het verleden
    telt als gemist; vandaag zonder rij is open."""
    st = {as_date(r["Date"]): str(r["Status"] or "open").lower() for r in sheet_rows(wb, "Checks", CHECK_COLS)}
    if not st:
        return {"days": 0, "state": "open", "missed": 0, "hist": []}
    d, n, miss, hist = min(st), 0, 0, []
    while d <= today:
        s = st.get(d, "open" if d == today else "gemist")
        if s == "gelogd":
            n, miss = n + 1, 0
        elif s == "gemist":
            miss += 1
            if miss >= 2:
                n = 0
        hist.append((d, s))
        d += timedelta(days=1)
    state = "rood" if miss >= 2 else "oranje" if miss == 1 else "groen" if n else "open"
    return {"days": n, "state": state, "missed": miss, "hist": hist[-14:]}


def short_name(desc):
    d = str(desc).split("(")[0].split(":")[0]
    for cut in (" na ", " met ", " zonder "):
        d = d.split(cut)[0]
    d = d.strip()
    return d if len(d) <= 18 else d[:17].rstrip() + "…"


def cmd_feed(a):
    """data.json voor de iPhone-widget "Food Tracker" (feed). Altijd gelijk aan de log van vandaag."""
    import json
    wb = load()
    d = as_date(a.date) if a.date else now().date()
    from datetime import timezone, timedelta
    item = lambda r: {"t": str(r["Time"])[:5], "n": str(r["Description"])[:60], "s": short_name(r["Description"]),
                      "k": round(float(r["Calories"] or 0)), "p": round(float(r["Protein (g)"] or 0)),
                      "c": round(float(r["Carbs (g)"] or 0)), "f": round(float(r["Fat (g)"] or 0))}
    days = {}
    for i in range(0, -1, -1):   # alleen vandaag: small en medium tonen geen andere dagen (reach-check)
        day = d - timedelta(days=i)
        log = sorted((r for r in rows(wb) if as_date(r["Date"]) == day), key=lambda r: str(r["Time"]))
        if log or i == 0:
            days[day.isoformat()] = [item(r) for r in log]
    out = {"at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "days": days}
    FEED.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print(FEED)


def cmd_check(a):
    wb = load()
    d = as_date(a.date) if a.date else now().date()
    upsert(wb, "Checks", d, [a.status, a.note])
    save(wb)
    ls = log_streak(wb, now().date())
    print(f"Avondcheck {d.isoformat()}: {a.status}. Streak {ls['days']} dagen ({ls['state']})")


def next_id(log):
    return max((int(r["ID"]) for r in log), default=0) + 1


def norm_meal(m):
    m = (m or "").strip().lower()
    if m not in MEALS:
        die(f"onbekende maaltijd '{m}'. Kies uit: {', '.join(sorted(set(MEALS)))}")
    return MEALS[m]


def status_text(wb, d):
    s = settings(wb)
    t, day = totals(rows(wb), d)
    g, pg = s["Daily calorie goal"], s["Protein goal (g)"]
    kcal, prot = t["Calories"], t["Protein (g)"]
    rem, prem = round(g - kcal), round(pg - prot)
    lines = [f"{d.isoformat()} ({s['Mode']}): {kcal:.0f} / {g} kcal, "
             f"{prot:.0f} / {pg} g eiwit, {t['Carbs (g)']:.0f} g koolh., {t['Fat (g)']:.0f} g vet, "
             f"{t['Meals']} maaltijden"]
    if s["Mode"] == "cut":
        if kcal > g:
            lines.append(f"LET OP: {kcal - g:.0f} kcal OVER het maximum.")
        elif kcal >= NEAR * g:
            lines.append(f"LET OP: dicht bij het maximum, nog {rem} kcal ruimte.")
        else:
            lines.append(f"Nog {rem} kcal ruimte.")
    else:
        if rem > 0:
            lines.append(f"Nog {rem} kcal te eten.")
            if d == now().date() and now().hour >= 17:
                lines.append("LET OP: het is na 17:00 en je zit nog onder je minimum.")
        else:
            lines.append(f"Minimum gehaald (+{-rem} kcal).")
    lines.append(f"Eiwit: nog {prem} g nodig." if prem > 0 else "Eiwitdoel gehaald.")
    if d == now().date():
        lines.append(f"Klaar met eten om {s['Stop eating at']}.")
    return "\n".join(lines)


# ---- commando's ----

def cmd_init(a):
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if XLSX.exists() and not a.force:
        wb = load()
        s = settings(wb)
        for k, v in (("Daily calorie goal", a.goal), ("Mode", a.mode),
                     ("Protein goal (g)", a.protein), ("Stop eating at", a.cutoff)):
            if v is not None:
                s[k] = v
        write_settings(wb, s)
        save(wb)
        print(f"{XLSX} bestond al, instellingen bijgewerkt.")
        return
    wb = Workbook()
    ws = wb.active
    ws.title = "Log"
    header(ws, LOG_COLS, {1: 6, 2: 12, 3: 8, 4: 11, 5: 50, 10: 11})
    header(wb.create_sheet("Daily Summary"), SUM_COLS, {1: 12})
    st = wb.create_sheet("Settings")
    header(st, ["Setting", "Value"], {1: 22, 2: 50})
    s = dict(DEFAULTS)
    for k, v in (("Daily calorie goal", a.goal), ("Mode", a.mode),
                 ("Protein goal (g)", a.protein), ("Stop eating at", a.cutoff)):
        if v is not None:
            s[k] = v
    write_settings(wb, s)
    save(wb)
    print(f"Aangemaakt: {XLSX}")


def cmd_log(a):
    if a.source not in SOURCES:
        die(f"source moet een van {SOURCES} zijn")
    wb = load()
    log = rows(wb)
    n = now()
    d = a.date or n.date().isoformat()
    tm = a.time or n.strftime("%H:%M")
    as_date(d)
    rid = next_id(log)
    wb["Log"].append([rid, d, tm, norm_meal(a.meal), a.desc, round(a.kcal), round(a.protein, 1),
                      round(a.carbs, 1), round(a.fat, 1), a.source])
    save(wb)
    print(f"Gelogd #{rid}: {a.desc} ({round(a.kcal)} kcal, {a.protein:.0f} g eiwit)")
    print(status_text(wb, as_date(d)))


def cmd_amend(a):
    wb = load()
    ws = wb["Log"]
    for row in ws.iter_rows(min_row=2):
        if row[0].value is not None and int(row[0].value) == a.id:
            if a.delete:
                d = as_date(row[1].value)
                ws.delete_rows(row[0].row, 1)
                save(wb)
                print(f"Verwijderd #{a.id}")
                print(status_text(wb, d))
                return
            upd = {"Date": a.date, "Time": a.time,
                   "Meal": norm_meal(a.meal) if a.meal else None, "Description": a.desc,
                   "Calories": round(a.kcal) if a.kcal is not None else None,
                   "Protein (g)": a.protein, "Carbs (g)": a.carbs, "Fat (g)": a.fat,
                   "Source": a.source}
            if a.source and a.source not in SOURCES:
                die(f"source moet een van {SOURCES} zijn")
            for k, v in upd.items():
                if v is not None:
                    row[LOG_COLS.index(k)].value = v
            d = as_date(row[1].value)
            save(wb)
            print(f"Aangepast #{a.id}: " + ", ".join(f"{k}={v}" for k, v in upd.items() if v is not None))
            print(status_text(wb, d))
            return
    die(f"geen regel met ID {a.id}")


def cmd_status(a):
    wb = load()
    d = as_date(a.date) if a.date else now().date()
    print(status_text(wb, d))


def cmd_list(a):
    wb = load()
    d = as_date(a.date) if a.date else now().date()
    _, day = totals(rows(wb), d)
    for r in day:
        print(f"#{r['ID']} {r['Time']} {r['Meal']:<9} {r['Calories']:>5} kcal "
              f"{float(r['Protein (g)']):>5.0f} g eiwit  {r['Description']} [{r['Source']}]")
    if not day:
        print(f"Niets gelogd op {d.isoformat()}.")


def cmd_html(a):
    wb = load()
    print(write_report(wb, as_date(a.date) if a.date else None))


def cmd_weight(a):
    wb = load()
    d = as_date(a.date) if a.date else now().date()
    upsert(wb, "Weight", d, [a.kg, a.note])
    save(wb)
    print(f"Gewicht {d.isoformat()}: {a.kg} kg")


def cmd_training(a):
    wb = load()
    d = as_date(a.date) if a.date else now().date()
    upsert(wb, "Training", d, [a.session, a.done, a.note])
    save(wb)
    print(f"Training {d.isoformat()}: {a.session} ({a.done})")


def cmd_money(a):
    wb = load()
    d = as_date(a.per)
    upsert(wb, "Money", d, [a.saldo, a.leefgeld, a.perdag, a.vermogen, a.note])
    save(wb)
    print(f"Geld stand t/m {d.isoformat()}: saldo {a.saldo}")


def cmd_report(a):
    wb = load()
    s = settings(wb)
    log = rows(wb)
    end = as_date(a.end) if a.end else now().date()
    days = [end - timedelta(days=i) for i in range(a.days - 1, -1, -1)]
    g, pg = s["Daily calorie goal"], s["Protein goal (g)"]
    print(f"Rapport {days[0].isoformat()} t/m {end.isoformat()} ({s['Mode']}, doel {g} kcal, {pg} g eiwit)")
    print(f"{'Datum':<12}{'kcal':>7}{'eiwit':>7}{'koolh':>7}{'vet':>6}  doel  eiwit")
    logged, hit, phit = [], 0, 0
    for d in days:
        t, day = totals(log, d)
        if not day:
            print(f"{d.isoformat():<12}{'niets gelogd':>27}")
            continue
        ok = goal_met(t["Calories"], s)
        pok = t["Protein (g)"] >= pg
        hit += ok
        phit += pok
        logged.append(t)
        print(f"{d.isoformat():<12}{t['Calories']:>7.0f}{t['Protein (g)']:>7.0f}{t['Carbs (g)']:>7.0f}"
              f"{t['Fat (g)']:>6.0f}  {'ja' if ok else 'nee':<5} {'ja' if pok else 'nee'}")
    if not logged:
        print("Geen gelogde dagen in deze periode.")
        return
    n = len(logged)
    avg = {k: sum(t[k] for t in logged) / n for k in ("Calories", "Protein (g)", "Carbs (g)", "Fat (g)")}
    print(f"\nGelogde dagen: {n}/{len(days)} · kcal-doel gehaald: {hit}/{n} · eiwitdoel gehaald: {phit}/{n}")
    print(f"Gemiddeld: {avg['Calories']:.0f} kcal, {avg['Protein (g)']:.0f} g eiwit, "
          f"{avg['Carbs (g)']:.0f} g koolh., {avg['Fat (g)']:.0f} g vet")
    print(f"Verschil met doel: {avg['Calories'] - g:+.0f} kcal/dag, {avg['Protein (g)'] - pg:+.0f} g eiwit/dag")


def cmd_set_goal(a):
    wb = load()
    s = settings(wb)
    s["Daily calorie goal"] = a.goal
    if a.mode:
        s["Mode"] = a.mode
    if a.protein is not None:
        s["Protein goal (g)"] = a.protein
    if a.cutoff:
        s["Stop eating at"] = a.cutoff
    write_settings(wb, s)
    save(wb)
    print(f"Doel: {s['Daily calorie goal']} kcal ({s['Mode']}), {s['Protein goal (g)']} g eiwit, "
          f"klaar om {s['Stop eating at']}")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)

    i = sub.add_parser("init")
    i.add_argument("--goal", type=int)
    i.add_argument("--mode", choices=["cut", "bulk"])
    i.add_argument("--protein", type=int)
    i.add_argument("--cutoff")
    i.add_argument("--force", action="store_true", help="bestaand bestand overschrijven")

    lg = sub.add_parser("log")
    lg.add_argument("--meal", required=True)
    lg.add_argument("--desc", required=True)
    lg.add_argument("--kcal", type=float, required=True)
    lg.add_argument("--protein", type=float, required=True)
    lg.add_argument("--carbs", type=float, required=True)
    lg.add_argument("--fat", type=float, required=True)
    lg.add_argument("--source", default="estimated")
    lg.add_argument("--date")
    lg.add_argument("--time")

    am = sub.add_parser("amend")
    am.add_argument("--id", type=int, required=True)
    am.add_argument("--delete", action="store_true")
    for f in ("meal", "desc", "source", "date", "time"):
        am.add_argument(f"--{f}")
    for f in ("kcal", "protein", "carbs", "fat"):
        am.add_argument(f"--{f}", type=float)

    st = sub.add_parser("status")
    st.add_argument("--date")
    ls = sub.add_parser("list")
    ls.add_argument("--date")

    h = sub.add_parser("html", help="dagrapport calorie-report.html opnieuw bouwen")
    h.add_argument("--date")

    w = sub.add_parser("weight", help="weging van een dag (overschrijft dezelfde dag)")
    w.add_argument("kg", type=float)
    w.add_argument("--date")
    w.add_argument("--note")
    tr = sub.add_parser("training", help="training van een dag (overschrijft dezelfde dag)")
    tr.add_argument("session", help="Upper, Lower, Rust, ...")
    tr.add_argument("--done", choices=["ja", "nee", "gepland"], default="ja")
    tr.add_argument("--date")
    tr.add_argument("--note")

    fd = sub.add_parser("feed", help="widget-data.json voor de iPhone-widget (data.json)")
    fd.add_argument("--date")

    ck = sub.add_parser("check", help="avondcheck van een dag: gelogd, gemist of open")
    ck.add_argument("status", choices=["gelogd", "gemist", "open"])
    ck.add_argument("--date")
    ck.add_argument("--note")

    mo = sub.add_parser("money", help="stand uit het Geldplan (Geld-thread is eigenaar)")
    mo.add_argument("--per", required=True, help="datum van de stand (laatste bankcheck)")
    mo.add_argument("--saldo", type=float, required=True)
    mo.add_argument("--leefgeld", type=float)
    mo.add_argument("--perdag", type=float)
    mo.add_argument("--vermogen", type=float)
    mo.add_argument("--note")

    rp = sub.add_parser("report")
    rp.add_argument("--days", type=int, default=7)
    rp.add_argument("--end")

    sg = sub.add_parser("set-goal")
    sg.add_argument("goal", type=int)
    sg.add_argument("--mode", choices=["cut", "bulk"])
    sg.add_argument("--protein", type=int)
    sg.add_argument("--cutoff")

    a = p.parse_args()
    {"init": cmd_init, "log": cmd_log, "amend": cmd_amend, "status": cmd_status, "list": cmd_list,
     "report": cmd_report, "html": cmd_html, "weight": cmd_weight, "money": cmd_money, "training": cmd_training, "check": cmd_check, "feed": cmd_feed, "set-goal": cmd_set_goal}[a.cmd](a)


if __name__ == "__main__":
    main()
