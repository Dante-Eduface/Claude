#!/usr/bin/env python3
"""Rekent de macro's van een weekmenu na en vult de dagtotalen in.

    python3 macros.py                    # nieuwste menu, alleen controleren
    python3 macros.py 2026-W51           # specifieke week
    python3 macros.py 2026-W51 --schrijf # dagtotalen en de dagcellen in de JSON zetten
    python3 macros.py 2026-W51 --boodschappen

Het menu (menu/<week>.json) bevat `recepten` met ingredienten in gram, ml of stuks,
en per dag een `plan` met receptnummers. Dit script telt op en vergelijkt met `doel`.

De voedingswaarden hieronder zijn schattingen voor gangbare producten uit de
supermarkt (per 100 g, of per stuk). Reken op 5 tot 8 procent afwijking, en meer bij
saus en merkproducten. Kruiden, knoflook, ui, citroen en limoen tellen niet mee.
"""
import json, pathlib, sys

ROOT = pathlib.Path(__file__).parent
MENU = ROOT / "menu"

# sleutel: (label, eenheid, kcal, eiwit, vet, koolhydraten, boodschappengroep)
# per 100 g of 100 ml, behalve eenheid "st": dan per stuk.
V, Z, K, G, P = "Vlees en vis", "Zuivel en ei", "Koolhydraten", "Groente en fruit", "Kast"
FOODS = {
    "havermout": ("havermout", "g", 372, 13.5, 7, 58, K),
    "griesmeel": ("griesmeel", "g", 360, 11, 1, 73, K),
    "melk_half": ("halfvolle melk", "ml", 46, 3.4, 1.5, 4.7, Z),
    "melk_vol": ("volle melk", "ml", 64, 3.3, 3.5, 4.6, Z),
    "kwark": ("magere kwark", "g", 57, 10, 0.3, 4, Z),
    "gr_yoghurt": ("Griekse yoghurt 2%", "g", 73, 8, 2, 4, Z),
    "skyr": ("skyr", "g", 63, 11, 0.2, 4, Z),
    "cottage": ("cottage cheese", "g", 98, 11, 4.3, 3.4, Z),
    "ei": ("ei", "st", 78, 6.7, 5.3, 0.4, Z),
    "boter": ("boter", "g", 740, 0.5, 82, 0, Z),
    "parmezaan": ("parmezaan", "g", 400, 35, 28, 0, Z),
    "kalkoen": ("kalkoenfilet", "g", 105, 23.5, 1.2, 0, V),
    "kipfilet": ("kipfilet", "g", 110, 23, 1.5, 0, V),
    "rundgehakt": ("rundergehakt, mager", "g", 176, 20, 10, 0, V),
    "biefreepjes": ("biefreepjes", "g", 135, 21, 5, 0, V),
    "kabeljauw": ("kabeljauwfilet", "g", 80, 18, 0.7, 0, V),
    "warmg_zalm": ("warmgerookte zalm", "g", 170, 22, 9, 0, V),
    "garnalen": ("garnalen", "g", 80, 17, 1, 0.5, V),
    "tonijn": ("tonijn uit blik, uitgelekt", "g", 110, 25, 1, 0, V),
    "rijst": ("basmatirijst, droog", "g", 355, 8, 0.8, 78, K),
    "pasta": ("pasta, droog", "g", 355, 12.5, 1.5, 72, K),
    "couscous": ("couscous, droog", "g", 360, 12.5, 1.6, 73, K),
    "eiernoedels": ("eiernoedels, droog", "g", 380, 14, 4, 71, K),
    "bulgur": ("bulgur, droog", "g", 350, 12, 1.3, 69, K),
    "krieltjes": ("krieltjes", "g", 75, 2, 0.1, 16.5, K),
    "zoete_aardappel": ("zoete aardappel", "g", 85, 1.6, 0.1, 19, K),
    "zuurdesem": ("zuurdesembrood", "g", 250, 8, 1.5, 50, K),
    "wrap": ("tortilla wrap", "g", 300, 8, 7, 50, K),
    "granola": ("granola", "g", 450, 9, 17, 60, K),
    "rijstwafel": ("rijstwafel", "st", 34, 0.7, 0.3, 7.2, K),
    "paneermeel": ("paneermeel", "g", 360, 12, 2, 70, K),
    "banaan": ("banaan", "st", 99, 1.1, 0.3, 22, G),
    "ananas": ("ananas", "g", 50, 0.5, 0.1, 12, G),
    "bessen": ("blauwe bessen (diepvries)", "g", 45, 0.7, 0.3, 10, G),
    "frambozen": ("frambozen (diepvries)", "g", 40, 1.2, 0.5, 5, G),
    "avocado": ("avocado", "g", 160, 2, 15, 2, G),
    "paprika": ("paprika", "g", 30, 1, 0.3, 5.5, G),
    "courgette": ("courgette", "g", 17, 1.2, 0.3, 2, G),
    "wortel": ("wortel", "g", 35, 0.7, 0.2, 7, G),
    "spinazie": ("spinazie (diepvries)", "g", 25, 3, 0.4, 1.5, G),
    "sperziebonen": ("sperziebonen", "g", 30, 2, 0.2, 5, G),
    "doperwten": ("erwten (diepvries)", "g", 70, 5, 0.4, 10, G),
    "mais": ("mais uit blik", "g", 85, 3, 1, 15, G),
    "komkommer": ("komkommer", "g", 12, 0.6, 0.1, 2, G),
    "cherrytomaat": ("cherrytomaten", "g", 18, 0.9, 0.2, 3.5, G),
    "paksoi": ("paksoi", "g", 13, 1.5, 0.2, 2, G),
    "zwarte_bonen": ("zwarte bonen, uitgelekt", "g", 90, 6, 0.5, 14, G),
    "kikkererwten": ("kikkererwten, uitgelekt", "g", 120, 7, 2.5, 17, G),
    "cashews": ("cashewnoten", "g", 580, 18, 46, 28, P),
    "amandelen": ("amandelen", "g", 580, 21, 50, 5, P),
    "pompoenpitten": ("pompoenpitten", "g", 560, 30, 46, 5, P),
    "pindakaas": ("pindakaas", "g", 600, 25, 50, 12, P),
    "honing": ("honing", "g", 300, 0, 0, 80, P),
    "olijfolie": ("olijfolie", "g", 880, 0, 100, 0, P),
    "pesto": ("pesto (zonder walnoot)", "g", 460, 5, 45, 4, P),
    "passata": ("passata", "g", 30, 1.3, 0.2, 5.5, P),
    "tomatenpuree": ("tomatenpuree", "g", 80, 4, 0.5, 15, P),
    "tahin": ("tahin", "g", 595, 17, 54, 12, P),
    "ketjap": ("ketjap manis", "ml", 200, 1, 0, 48, P),
    "sojasaus": ("sojasaus", "ml", 60, 6, 0, 6, P),
    "mosterd": ("mosterd", "g", 70, 4, 4, 5, P),
}


def per(item):
    """(kcal, eiwit, vet, koolh) van een ingredient [sleutel, hoeveelheid]."""
    key, q = item
    f = FOODS[key]
    m = q if f[1] == "st" else q / 100
    return tuple(f[i] * m for i in (2, 3, 4, 5))


def som(rows):
    t = [0.0, 0.0, 0.0, 0.0]
    for r in rows:
        for i, x in enumerate(per(r)):
            t[i] += x
    return t


def tekst(ingredienten):
    out = []
    for key, q in ingredienten:
        label, eenheid = FOODS[key][0], FOODS[key][1]
        u = "" if eenheid == "st" else f" {eenheid}"
        out.append(f"{label} {q:g}{u}" if eenheid != "st" else f"{q:g} {label}")
    return " · ".join(out)


def fmt(t):
    return f"{t[0]:,.0f} kcal · {t[1]:.0f} g eiwit · {t[2]:.0f} g vet · {t[3]:.0f} g koolh.".replace(",", ".")


def laad(arg):
    if arg:
        return MENU / f"{arg}.json"
    files = sorted(MENU.glob("*.json"))
    if not files:
        sys.exit("Geen menu gevonden in menu/")
    return files[-1]


def dag_ids(day):
    p = day["plan"]
    return [p["ontbijt"], p["lunch"]] + p.get("snacks", []) + ([p["pre"]] if p.get("pre") else []) + [p["diner"]]


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    flags = [a for a in sys.argv[1:] if a.startswith("--")]
    src = laad(args[0] if args else None)
    d = json.loads(src.read_text())
    rec = {r["id"]: r for r in d["recepten"]}
    doel = d["doel"]
    tol = {"kcal": 0.05, "eiwit": 0.07, "vet": 0.12, "koolh": 0.10}
    ok = True

    if "--boodschappen" in flags:
        totaal = {}
        for day in d["days"]:
            for i in dag_ids(day):
                for key, q in rec[i]["ingredienten"]:
                    totaal[key] = totaal.get(key, 0) + q
        groepen = {}
        for key, q in totaal.items():
            label, eenheid, *_, groep = FOODS[key]
            groepen.setdefault(groep, []).append((label, q, eenheid))
        for g, items in groepen.items():
            print(g)
            for label, q, e in sorted(items):
                print(f"  {label} {q:g}" + ("" if e == "st" else f" {e}"))
        return

    print(f"{src.name}: doel {doel['kcal']} kcal, {doel['eiwit']} g eiwit, {doel['vet']} g vet, {doel['koolh']} g koolh.\n")
    for r in d["recepten"]:
        r["macros"] = fmt(som(r["ingredienten"]))
        r["tekst"] = tekst(r["ingredienten"])
    for day in d["days"]:
        t = som([x for i in dag_ids(day) for x in rec[i]["ingredienten"]])
        afw = [t[0] / doel["kcal"] - 1, t[1] / doel["eiwit"] - 1, t[2] / doel["vet"] - 1, t[3] / doel["koolh"] - 1]
        slecht = [n for n, a in zip(("kcal", "eiwit", "vet", "koolh"), afw) if abs(a) > tol[n]]
        ok = ok and not slecht
        print(f"{day['dag']:10s} {fmt(t)}   " + ("OK" if not slecht else "BUITEN MARGE: " + ", ".join(slecht)))
        day["macros"] = fmt(t)
        p = day["plan"]
        day["ontbijt"] = rec[p["ontbijt"]]["naam"]
        day["lunch"] = rec[p["lunch"]]["naam"]
        day["diner"] = rec[p["diner"]]["naam"]
        day["snack"] = " + ".join(rec[i]["naam"] for i in p.get("snacks", [])) or "-"
        day["pre"] = rec[p["pre"]]["naam"] if p.get("pre") else None
    if "--schrijf" in flags:
        src.write_text(json.dumps(d, ensure_ascii=False, indent=2) + "\n")
        print("\nJSON bijgewerkt.")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
