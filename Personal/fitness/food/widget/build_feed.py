#!/usr/bin/env python3
"""Bouwt data.json voor de Food Tracker widget uit calorie-log.xlsx (via tracker.py, nooit met de hand).

Gebruik, vanuit de repo-root:
  python3 Personal/fitness/food/widget/build_feed.py [--date JJJJ-MM-DD] [--out PAD]

Schrijft standaard Personal/fitness/food/widget/data.json: alleen wat de widget toont
(vandaag, per maaltijd tijd, naam, kcal, eiwit, koolh., vet). Klein houden: max 16 KB.
Daarna alleen dit bestand publiceren naar de widget-artifact, zie de stap
"Widget bijwerken" in .claude/skills/calorie-tracker/SKILL.md.
"""
import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

REPO = Path(__file__).resolve().parents[4]
sys.path.insert(0, str(REPO / ".claude" / "skills" / "calorie-tracker" / "scripts"))
import tracker  # noqa: E402


def short(desc):
    """Korte naam voor de widget: zonder haakjes en zonder wat na ' met ', ' + ' of ',' komt, max 16 tekens op een woordgrens."""
    import re
    s = re.sub(r"\([^)]*\)", "", str(desc or "")).strip()
    s = re.split(r" met | \+ |,| en ", s)[0].strip() or str(desc or "")[:16]
    if len(s) > 16:
        s = s[:16].rsplit(" ", 1)[0] or s[:16]
    return s.strip()


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--date")
    p.add_argument("--out", default=str(Path(__file__).resolve().parent / "data.json"))
    a = p.parse_args()
    wb = tracker.load()
    d = tracker.as_date(a.date) if a.date else tracker.now().date()
    _, day = tracker.totals(tracker.rows(wb), d)
    log = []
    for r in sorted(day, key=lambda r: (str(r["Time"] or ""), r["ID"])):
        log.append({
            "t": str(r["Time"] or "")[:5],
            "n": str(r["Description"] or "")[:60],
            "s": short(r["Description"]),
            "k": round(float(r["Calories"] or 0)),
            "p": round(float(r["Protein (g)"] or 0)),
            "c": round(float(r["Carbs (g)"] or 0)),
            "f": round(float(r["Fat (g)"] or 0)),
        })
    data = {"at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "day": d.isoformat(), "log": log[:40]}
    Path(a.out).write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n")
    print(f"{a.out}: {len(log)} maaltijden op {d.isoformat()}")


if __name__ == "__main__":
    main()
