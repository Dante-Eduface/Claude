# fitness

Privé. Krachttraining en voeding, hoort bij de skill `/fitness-coach`.

**Fase:** weekmenu draait sinds 12-12-2026 (week 51). Eén nieuw menu per week, klaar zaterdagochtend.

**Volgende stap:** na week 51 per avondeten "herhalen" of "schrappen" doorgeven, dan komt week 52. Open: hoe vetpercentage, dagelijks gewicht en eten bijhouden worden (F1 tot F3 in `Context/open-vragen.md`), en een verse Strong-export.

## Bestanden

- `menu/<jaar>-W<nr>.json`: het weekmenu met recepten, porties, prep en boodschappen
- `macros.py`: rekent de macro's van een menu na (`python3 macros.py 2026-W51 --schrijf`, `--boodschappen`)
- `build.py`: bouwt `weekmenu.html` uit het nieuwste menu
- `weekmenu.html`: het document dat Dante opent
- `food/`: eetlog (`calorie-log.xlsx`) en food database, via de skill `calorie-tracker` (19-12-2026)
- `calorieen.md`: waarom 2.800 kcal (de aankomfase). Sinds 12-12-2026 is het cut-menu op 2.200 kcal
- `data/`: Strong-export (tot 15-08-2026), WHOOP (gestopt) en metingen
- `schema/`: de trainingsschema's
