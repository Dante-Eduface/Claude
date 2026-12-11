#!/usr/bin/env python3
"""Rendert een SSO-grid (format volgens het MEDDICC-boek) van JSON naar HTML.

Gebruik:
    python3 .claude/skills/sso-grid/scripts/render_grid.py GTM/Accounts/<instelling>/sso-grid.json [uit.html]

Het JSON-format staat in .claude/skills/meddpicc/SKILL.md ("Het bestand per deal").
Daarna de HTML naar PNG met headless Chrome (zie SKILL.md).
"""
import html
import json
import sys
from pathlib import Path

ELEMENTEN = [
    ("metrics", "Metrics"),
    ("economic_buyer", "Economic Buyer"),
    ("decision_criteria", "Decision Criteria"),
    ("decision_process", "Decision Process"),
    ("paper_process", "Paper Process"),
    ("implicate_pain", "Implicate the Pain"),
    ("champion", "Champion"),
    ("competition", "Competition"),
]

# Minimumscore per element om in deze boekfase te mogen zitten.
# Bron: GTM/Knowledge/meddpicc-sso-grid-boek.md, paragraaf 3.
DREMPELS = {
    "Early": {k: 0 for k, _ in ELEMENTEN},
    "Mid": {"metrics": 4, "economic_buyer": 4, "decision_criteria": 4, "decision_process": 4,
            "paper_process": 3, "implicate_pain": 4, "champion": 4, "competition": 3},
    "Late": {"metrics": 7, "economic_buyer": 7, "decision_criteria": 7, "decision_process": 7,
             "paper_process": 4, "implicate_pain": 7, "champion": 7, "competition": 4},
}

BANDEN = {"1-3": "Aanname", "4-6": "Redelijk begrip", "7-8": "Sterk, bevestigd", "9-10": "Klant drijft het"}


def kleur(score):
    if score is None:
        return "nul"
    if score <= 3:
        return "r"
    if score <= 6:
        return "a"
    return "g"


def band(score):
    if score is None:
        return "Niet besproken"
    if score <= 3:
        return BANDEN["1-3"]
    if score <= 6:
        return BANDEN["4-6"]
    if score <= 8:
        return BANDEN["7-8"]
    return BANDEN["9-10"]


def e(s):
    return html.escape(str(s or ""))


def render(data):
    boekfase = data.get("boekfase", "Early")
    if boekfase not in DREMPELS:
        sys.exit(f"boekfase moet Early, Mid of Late zijn, niet {boekfase!r}")
    drempels = DREMPELS[boekfase]
    rijen, overgeslagen = [], 0
    for key, naam in ELEMENTEN:
        el = data.get("elementen", {}).get(key, {}) or {}
        score = el.get("score")
        if score is not None and not (1 <= int(score) <= 10):
            sys.exit(f"{naam}: score moet 1-10 zijn, niet {score}")
        d = drempels[key]
        skip = d > 0 and (score is None or score < d)
        overgeslagen += skip
        blokjes = "".join(
            f'<span class="st{" on " + kleur(score) if score == i else ""}">{i}</span>' for i in range(1, 11)
        )
        check = '<span class="flag">Overgeslagen stap</span>' if skip else ('<span class="ok">OK</span>' if d else "")
        rijen.append(f"""
        <tr class="{kleur(score)}">
          <td class="crit">{naam}</td>
          <td class="status"><span class="lbl">{band(score)}</span><br>{e(el.get("bewijs"))}</td>
          <td><div class="scale">{blokjes}</div></td>
          <td class="drempel">{d if d else "–"}</td>
          <td class="check">{check}</td>
        </tr>""")

    risks = data.get("risks", []) or []
    rood = sum(1 for r in risks if r.get("kleur") == "red")
    rk = {"red": "r", "amber": "a", "green": "g"}
    risk_rijen = "".join(
        f'<div class="risk"><span class="pill {rk.get(r.get("kleur"), "nul")}">{e(r.get("kleur", "")).upper()}</span>'
        f'<span class="cat">{e(r.get("categorie"))}</span><span class="rt">{e(r.get("risico"))}</span></div>'
        for r in risks
    ) or '<div class="risk"><span class="rt muted">Nog geen risico\'s vastgelegd.</span></div>'

    tpl = (Path(__file__).resolve().parent.parent / "template.html").read_text()
    vervang = {
        "{{KLANT}}": e(data.get("klant")),
        "{{TYPE}}": e(data.get("type")),
        "{{DEAL_VALUE}}": e(data.get("deal_value")),
        "{{DATUM}}": e(data.get("datum")),
        "{{FASE}}": e(data.get("fase")),
        "{{BOEKFASE}}": e(boekfase),
        "{{RIJEN}}": "".join(rijen),
        "{{RISKS}}": risk_rijen,
        "{{OVERGESLAGEN}}": str(overgeslagen),
        "{{ROOD}}": str(rood),
        "{{SAMENVATTING_KLASSE}}": "r" if (overgeslagen or rood) else "g",
    }
    for k, v in vervang.items():
        tpl = tpl.replace(k, v)
    return tpl


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    bron = Path(sys.argv[1])
    uit = Path(sys.argv[2]) if len(sys.argv) > 2 else bron.with_suffix(".html")
    uit.write_text(render(json.loads(bron.read_text())))
    print(uit)


if __name__ == "__main__":
    main()
