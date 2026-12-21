# Food database

_Aangelegd 19-12-2026. Bijgehouden door de skill `calorie-tracker`. Eerst hier zoeken, dan pas schatten._

Regels:
- Eén rij per eten of vaste maaltijd. Waarden gelden voor de "Typical serving".
- Een rij komt erbij of verandert alleen nadat Dante een gelogde waarde bevestigt of corrigeert.
- Corrigeert hij later iets, dan veranderen de log (via `tracker.py amend`) en deze rij samen.
- Menu-gerechten komen uit de Koken-chat (weegkaart in het Koken-doc https://claude.ai/artifact/LYhwoMJhFjV4VomkzvZp8U, sectie "Afwegen en tracken") of uit `Personal/fitness/menu/<week>.json` (macros.py, 5 tot 8% nauwkeurig).

| Food | Typical serving | Calories | Protein | Carbs | Fat | Notes |
|---|---|---|---|---|---|---|
| Overnight oats (vast ontbijt) | 45 g havermout, 200 ml melk, 150 g magere kwark, 30 g whey, 100 g bessen | 480 | 50 | 55 | 8 | Koken W51 (19-12). Aliassen: mijn oats, usual oats, ontbijt zoals altijd, havermout. Vaak 15:00 |
| Kwarkbak | 250 g magere kwark, 30 g whey, 50 g bessen | 300 | 46 | 18 | 3 | Koken W51, vaak 12:00 met lunch |
| Kerrie-kip met zilvervliesrijst | 1 bakje (~615 g) | 620 | 58 | 60 | 16 | Koken W51, batch van 7. Schatting tot pangewicht bekend |
| Kip-fried rice met bloemkoolrijst | 1 bakje (~267 g kip, 133 g bloemkoolrijst, 100 g broccoli, 100 g doperwten) | 445 | 69 | 20 | 5 | Koken 20-12, 3 bakjes, zonder soja, sesamolie, knoflook of rijst. Diner ma-wo |
| Overnight oats (vast sinds 20-12) | 1 potje | 550 | 54 | 54 | 15 | 45 g havermout, 200 ml volle melk, 150 g magere kwark, 30 g whey, 10 g chiazaad, nooit bessen |
| Kwarkbak (vast sinds 20-12) | 250 g kwark + 30 g whey + 10 g chia | 320 | 48 | 16 | 6 | Nooit bessen, wel 10 g chiazaad |
| Pinda-soja kip met basmati en broccoli | 1 bakje (~490 g) | 648 | 55 | 60 | 21 | Koken W51, batch van 7. Aliassen: kip met pindasaus. Schatting tot pangewicht bekend |
| Skyr met amandelen en bessen | 200 g skyr, 15 g amandelen, 50 g blauwe bessen | 236 | 26 | 14 | 8 | Vaste snack S1, pre-gym di/do 15:30 |
| Magere kwark | 250 g | 142 | 25 | 10 | 1 | Vaste snack S2 |
| Pasta bolognese met parmezaan (oud menu) | 1 bakje (65 g pasta droog, 150 g mager rundergehakt, saus, 15 g parmezaan) | 692 | 47 | 64 | 26 | Lunch W51 |
| Kip-burrito bowl (oud menu) | 1 bakje (160 g kip, 55 g rijst droog, bonen, mais, paprika, 100 g Griekse yoghurt, 40 g avocado) | 662 | 58 | 73 | 12 | Diner W51 |
| Whey shake met water | 30 g (1 schep) | 120 | 24 | 3 | 2 | Standaardwaarde, check het etiket (white chocolate / cookie crumble) |
| Rozijnen | 20 g (klein handje) | 60 | 1 | 16 | 0 | Standaardwaarde |
| Appel | 1 middel (180 g) | 95 | 0 | 22 | 0 | Standaardwaarde, zoete snack met volume |
