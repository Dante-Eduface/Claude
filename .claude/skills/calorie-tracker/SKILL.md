---
name: calorie-tracker
description: Houdt bij wat Dante echt eet, in kcal, eiwit, koolhydraten en vet, in Personal/fitness/food/calorie-log.xlsx. Trigger automatisch zodra hij vertelt wat hij at of gaat eten ("2 eieren en toast", "ontbijt zoals altijd", "ik had de bolognese"), een foto van eten plakt (een losse foto zonder tekst betekent: log dit), of vraagt "hoe sta ik ervoor", "hoeveel kcal heb ik nog", "weekrapport", "wat kan ik nog eten", of een gelogde maaltijd corrigeert. Ook bij eten, maaltijd, calorieën, eiwit, macro's als het over wat hij at gaat. Het weekmenu maken is fitness-coach, niet deze skill. Persoonlijke skill, houd werkcontext eruit.
---

# Calorie tracker

Dante logt in seconden wat hij eet. Ik schat, log via het script, en zeg waar hij staat. Nederlands, kort, geen em-dashes.

## Vast (19-12-2026, met Dante afgesproken)

- **Doel:** 2.200 kcal per dag, **cut**: het doel is een **maximum**. Waarschuw vanaf 90% en als hij erover gaat. Eiwit 190 g per dag (ongeveer 65 g vet, 215 g koolh.). Cut tot Curaçao (26-01-2027), daarna lean bulk: dan `set-goal <nieuw> --mode bulk` en wordt het doel een **minimum** (laat op de dag onder het doel is dan het signaal).
- **Klaar met eten om 20:00**, tijden daarvoor flexibel.
- **Lust niet:** feta, walnoten, chili (ook chiliflakes, chipotle, sambal), gember. Stel die nooit voor.
- **Basis is het weekmenu** in `Personal/fitness/menu/<jaar>-W<nr>.json`: ontbijt (overnight oats) en twee snacks vast, één lunchgerecht en één avondgerecht per week, elke week nieuw. Een foto bevestigt of corrigeert de portie.
- Het coach-doc (https://claude.ai/artifact/5YCLPGam1ZwzS5rfRhKmpK) is het kader. Lees daar bij twijfel het doel, schrijf er nooit in.

## Bestanden

| Bestand | Wat |
|---|---|
| `Personal/fitness/food/calorie-log.xlsx` | Sheets Log, Daily Summary, Settings. **Nooit met de hand bewerken**, alles via het script. |
| `Personal/fitness/food/food-database.md` | Bekende maaltijden met vaste waarden. Altijd eerst hier kijken. |
| `Personal/fitness/food/calorie-report.html` | Dagrapport (kcal-ring, macro's, maaltijden, 7 dagen). Wordt na elke wijziging herbouwd, niet in git. |
| Artifact "Dashboard" | https://claude.ai/artifact/Qviyjt5ZCTHGvqDiPNHpR2 (slug `c1c27aa0-acf5-45d3-8eac-ba4430760bdd`). Zelfde pagina, voor telefoon en Mac. Net als het Geldplan. |
| Claude Sheet "Eten breakdown" | https://claude.ai/artifact/Ry8RP37iSBEVtc2YDrJWSM (slug `ca318d49-e99b-4ade-b4c3-3a2361d2d84a`, workbook-node `cd1a68b8-48e0`). Tabs: Ingrediënten (per 100 g plus eiwit per 100 kcal en oordeel), Maaltijden, Gegeten, Streak. Zodat Dante leert wat veel eiwit bevat. Link staat bovenaan het Dashboard. |
| `.claude/skills/calorie-tracker/scripts/tracker.py` | Het enige dat de xlsx leest of schrijft (`report_html.py` bouwt het rapport). |

Script draaien vanuit de repo-root: `python3 .claude/skills/calorie-tracker/scripts/tracker.py <commando>`. Vereist `openpyxl` (`pip3 install openpyxl`). Tijdzone Europe/Amsterdam.

| Commando | Gebruik |
|---|---|
| `check gelogd\|gemist\|open [--date ..]` | Avondcheck beantwoord? Voedt de streak. |
| `init` | Eenmalig, bestaat al. Opnieuw draaien werkt alleen de instellingen bij. |
| `log --meal ontbijt\|lunch\|diner\|snack --desc ".." --kcal N --protein G --carbs G --fat G --source estimated\|confirmed\|database [--date JJJJ-MM-DD] [--time HH:MM]` | Eén maaltijd. Print het ID en de dagstand. |
| `amend --id N [--kcal ..] [--protein ..] [--desc ..] [--source confirmed] ...` of `--id N --delete` | Correctie. |
| `list [--date ..]` | Maaltijden van een dag met hun ID's. |
| `status [--date ..]` | Dagstand: totaal, doel, wat er over is, waarschuwing. |
| `report [--days 7] [--end ..]` | Weekrapport. |
| `html [--date ..]` | Bouwt `calorie-report.html` opnieuw (gebeurt ook vanzelf na elke log, amend en set-goal). |
| `set-goal N [--mode cut\|bulk] [--protein G] [--cutoff HH:MM]` | Doel wijzigen. |

Daily Summary wordt na elke schrijfactie automatisch herbouwd.

## Een maaltijd loggen

1. **Bepaal de maaltijd** uit wat hij zegt of het tijdstip (voor 10:30 ontbijt, 11:30 tot 14:30 lunch, na 17:00 diner, de rest snack). Een **losse foto zonder tekst** betekent: log dit, nu.
2. **Zoek eerst in `food-database.md`.** Match ruim: "mijn oats", "ontbijt zoals altijd", "de bolognese", "kwarkje" zijn bekende rijen. Kijk ook in het menu van deze week. Is het een match, schaal dan naar de portie ("halve portie", "dubbele schep") en log met `--source database`. Geen vraag nodig.
3. **Geen match: schat.** Vanaf de foto of tekst: benoem de onderdelen, schat grammen, reken per onderdeel. Rond af op 5 kcal en hele grammen. Log direct met `--source estimated`, wacht niet op bevestiging.
4. **Antwoord in één of twee regels**, met de controlevraag bij een schatting:
   > Gelogd: kip met rijst en groente, ~650 kcal / 42 g eiwit. Klopt dat? Nog 980 kcal en 70 g eiwit tot 20:00.
5. **Bevestigt hij** ("ja", "klopt"): `amend --id N --source confirmed` en zet de maaltijd in `food-database.md` (nieuwe rij met portie en waarden, aliassen bij Notes).
   **Corrigeert hij** ("was meer rijst", "ongeveer 800"): reken opnieuw, `amend --id N` met de nieuwe waarden en `--source confirmed`, en werk de databaserij bij of voeg hem toe. Log en database mogen elkaar nooit tegenspreken.
6. Een correctie later op een al bevestigde maaltijd: `list` om het ID te vinden, `amend`, en de databaserij aanpassen. Noem beide in één regel.

## Dagrapport: ook gewicht, training en geld (19-12-2026)

De artifact is Dantes **dagrapport**: eten, gewicht, training en geld op één pagina. Die andere drie zijn niet van deze skill; ik neem alleen over:

| Blok | Bron (eigenaar) | Commando |
|---|---|---|
| Gewicht | Wegen-chat, project memory `wegen-logboek.md` | `weight 91.2 --date JJJJ-MM-DD` |
| Training | Hevy-connector (workouts van de dag, sinds 19-12; Strong niet meer), Todoist Upper/Lower als terugval, en navragen | `training Upper --done ja\|nee\|gepland [--note ..]` |
| Geld | Geldplan-artifact https://claude.ai/artifact/QP9SUgqy3Rw3c6NJAQrEnX (Geld-chat): "Op je rekening", leefgeld, vermogen, "laatst tegen de ABN-app gelegd op" | `money --per JJJJ-MM-DD --saldo N --leefgeld N --perdag N --vermogen N` |

Geld toont altijd "stand t/m <datum>", want het werkt alleen bij na een nieuwe bankexport.

## Sheet "Eten breakdown" bijhouden (19-12-2026, op verzoek van Dante)

Alleen via de Claude Docs-tools (`read`/`update` met `engine: "workbook"`, eerst `guide` topic.sheets), nooit `publish_files`.

- **Gegeten:** elke gelogde maaltijd ook als rij (datum, tijd, moment, wat, kcal, eiwit, koolh, vet, bron). Bij een amend de rij aanpassen. Eiwit per 100 kcal is een formule, doorkopiëren.
- **Maaltijden / Ingrediënten:** nieuwe maaltijd in `food-database.md` of nieuw ingrediënt in een weekmenu: ook hier een rij, met dezelfde formules (G = eiwit/kcal*100, H = oordeel: Top 15+, Goed 8,6+, Matig 4+, anders Weinig eiwit). 8,6 = 190 g op 2.200 kcal. Kolom "Eet je nu" bijwerken als het menu wisselt.
- **Streak:** per dag een rij met Gelogd, Open, Gemist of 2x gemist en de streak uit `tracker.py check`.

## Streak: never miss twice (19-12-2026, Dante akkoord via de Atomic Habits-thread)

- Een dag telt als gelogd zodra hij op de avondcheck (19:22) antwoordt, ook met alleen "zoals gepland": `check gelogd`.
- Geen antwoord: de volgende ochtend **één** herinnering, en `check gemist --date <gisteren>`. Eén gemiste dag = oranje, streak blijft staan. Twee op rij = rood, streak naar 0.
- Het Dashboard toont de streak bovenaan, met de laatste 14 dagen als blokjes.

## Artifact bijwerken (na elke log, amend of set-goal)

Het script herbouwt `calorie-report.html` vanzelf. Zet die daarna op de artifact, zodat Dante hem op zijn telefoon ziet:

1. `get_artifact` met de slug hierboven voor de actuele `version` (en `read`).
2. `publish_files` met `slug`, `base_version` = die version, `files: [{as: "index.html", path: "<repo>/Personal/fitness/food/calorie-report.html"}]`. Geef `shared_live` mee als `read` niet `owner` is. Geen titel of icoon meegeven.
3. Niet melden dat het gebeurd is, tenzij het mislukt. Mislukt het, zeg dat in één regel en log gewoon door.

Meerdere maaltijden in één bericht: eerst alles loggen, dan één keer bijwerken.

## Widget bijwerken (20-12-2026, op verzoek van Dante)

De iPhone-widget "Food Tracker" (artifact `0a5d4e68-bfb8-466a-bff5-8539f0b6975e`, https://claude.ai/artifact/2HER5AJ39A6igRirS5V8Fw) toont wat er vandaag gegeten is, met de log als bron. Na elke log, amend of delete (samen met het Dashboard hierboven):

1. `python3 Personal/fitness/food/widget/build_feed.py` schrijft `Personal/fitness/food/widget/data.json` (vandaag, per maaltijd tijd, korte naam, kcal, eiwit, koolh., vet).
2. `get_artifact` op de widget-slug voor de actuele `version`, daarna `publish_files` met `slug`, `base_version`, `mode: "patch"`, alleen `files: [{as: "data.json", path: "<repo>/Personal/fitness/food/widget/data.json"}]`. Geen `widget.js`, `widget.json`, `preview.json` of `index.html` meesturen.
3. Niet melden dat het gebeurd is, tenzij het mislukt. De widget haalt de data zelf op (ongeveer elke 30 minuten, iOS bepaalt het moment) en Dante heeft een refresh-knop op de widget.

Meerdere maaltijden in één bericht: eerst alles loggen, dan één keer bijwerken.

## Vragen beantwoorden

- **"Laat het rapport zien", "dashboard", "calorie report":** geef de artifact-link, of open lokaal `Personal/fitness/food/calorie-report.html`.
- **"Hoe sta ik ervoor?"** `status`. Geef totaal, doel, wat er over is (kcal en eiwit), en de waarschuwing als die er is.
- **Ruimte over laat op de dag (na 16:00):** stel 1 of 2 concrete dingen uit `food-database.md` voor die het gat dichten, eiwit eerst. Op een cut nooit iets voorstellen dat over het maximum gaat. Na 20:00 niets meer voorstellen, wel zeggen hoe de dag eindigde.
- **"Weekrapport":** `report`. Zet de tabel neer, en daaronder één of twee concrete observaties uit de data, bijvoorbeeld "eiwit drie dagen onder 170 g, telkens op dagen zonder middagsnack" of "zaterdag en zondag samen 900 kcal boven het doel". Geen algemene tips.
- **Structureel te weinig eiwit of te veel kcal** (3 van de 7 dagen of vaker): zeg het, en stel voor het menu bij te stellen via fitness-coach.

## Nooit

- De xlsx openen of bewerken zonder het script.
- Een waarde in de database zetten die Dante niet bevestigd heeft. Uitzondering: menu-gerechten uit de menu-json, en standaardwaarden die als zodanig gemarkeerd staan.
- Een maaltijd weigeren te loggen omdat de foto onduidelijk is. Schat, log, en vraag één ding na.
