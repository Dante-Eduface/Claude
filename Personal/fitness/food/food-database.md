# Food database

_Aangelegd 19-12-2026. Bijgehouden door de skill `calorie-tracker`. Eerst hier zoeken, dan pas schatten._

Regels:
- Eén rij per eten of vaste maaltijd. Waarden gelden voor de "Typical serving".
- Een rij komt erbij of verandert alleen nadat Dante een gelogde waarde bevestigt of corrigeert.
- Corrigeert hij later iets, dan veranderen de log (via `tracker.py amend`) en deze rij samen.
- Menu-gerechten komen uit `Personal/fitness/menu/<week>.json` (macros.py, 5 tot 8% nauwkeurig).

| Food | Typical serving | Calories | Protein | Carbs | Fat | Notes |
|---|---|---|---|---|---|---|
| Overnight oats (vast ontbijt) | 45 g havermout, 200 ml halfvolle melk, 100 g blauwe bessen, 150 g skyr, 15 g cashews | 486 | 33 | 56 | 14 | Menu O1 (W51). Aliassen: mijn oats, usual oats, ontbijt zoals altijd, havermout |
| Skyr met amandelen en bessen | 200 g skyr, 15 g amandelen, 50 g blauwe bessen | 236 | 26 | 14 | 8 | Vaste snack S1, pre-gym di/do 15:30 |
| Magere kwark | 250 g | 142 | 25 | 10 | 1 | Vaste snack S2 |
| Pasta bolognese met parmezaan | 1 bakje (65 g pasta droog, 150 g mager rundergehakt, saus, 15 g parmezaan) | 692 | 47 | 64 | 26 | Lunch W51 |
| Kip-burrito bowl | 1 bakje (160 g kip, 55 g rijst droog, bonen, mais, paprika, 100 g Griekse yoghurt, 40 g avocado) | 662 | 58 | 73 | 12 | Diner W51 |
| Whey shake met water | 30 g (1 schep) | 120 | 24 | 3 | 2 | Standaardwaarde, check het etiket (white chocolate / cookie crumble) |
| Rozijnen | 20 g (klein handje) | 60 | 1 | 16 | 0 | Standaardwaarde |
| Appel | 1 middel (180 g) | 95 | 0 | 22 | 0 | Standaardwaarde, zoete snack met volume |
