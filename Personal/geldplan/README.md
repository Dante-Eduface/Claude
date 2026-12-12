# Geldplan

_Laatst bijgewerkt: 07-11-2026._

**Wat is dit:** Dante's uitgavenagenda. Blader per maand of per week en zie per dag waar zijn geld heen ging. Eén zelfstandig HTML-bestand, geen build en geen dependencies.

**Fase:** in gebruik. Alleen om naar te kijken, niet om in te werken (besluit 28-09-2026: het geldwerk loopt via de chat).

**Volgende stap:** de potjes, Curaçao met de twee salarismomenten, en de weg naar 10.000 onder de kalender zetten. Die stonden op de vorige versie.

## Code hier, data niet

`geldplan.html` in deze map heeft een **lege** `DAG`-constante. Transactieregels horen niet in de repo; dat is vastgelegd op 19-09-2026 en op 07-11-2026 bevestigd toen een commit met 50 transactieregels terecht geweigerd werd.

De gepubliceerde pagina wordt gemaakt met:

```
python3 bouw.py <map-met-ABN-exports> <uitvoer.html>
```

`bouw.py` leest `.TAB` (tabgescheiden) en `.STA` (MT940), ontdubbelt over elkaar overlappende exports, gooit overboekingen tussen eigen rekeningen eruit, en zet elke post in een groep. De uitvoer gaat naar een pad buiten de repo en die wordt gepubliceerd.

## De drie groepen

| Groep | Wat erin valt |
|---|---|
| **Vast** | Komt elke maand hoe dan ook: NS, 100 huur aan zijn moeder, 129,45 zorgpremie, Trainmore, en de kapper die hij contant pint |
| **Boodschappen** | Eten en huishouden: supermarkt, bakker, Picnic, drogist, apotheek |
| **Rest** | Alles waar hij per keer voor kiest: uit eten, café, tanken, bol.com, kleermaker, een dagje weg |

De pinopname bij Geldmaat is de kapper. Dat weet ik van Dante, niet uit het afschrift, en het staat daarom expliciet in de mapping in `bouw.py`.

## Wat de pagina doet

- Pijlen vorige en volgende, een knop Vandaag, en een schakelaar Maand/Week.
- **Maand:** per dag de drie groepen, met weeknummer en weektotaal in de linkerkolom.
- **Week:** per dag de losse posten met hun categorie, want daar is ruimte voor.
- Een maand zonder dagdata toont het maandtotaal uit `MAANDTOT` plus de melding dat er een export nodig is.

## Wat hier niet staat

De ruwe ABN-afschriften en de gevulde pagina. De standen en de conclusies staan in `Context/financien.md`, dat de bron blijft. Bij tegenspraak wint dat bestand, niet de pagina.


## De gepubliceerde pagina is de opslag van de dagdata

Ontdekt op 30-11-2026. De uploadmap met bankexports wordt opgeschoond: de
jaarhistorie van achttien maanden was weg en er stond nog een export van
negentien dagen. Een kale herbouw zou de agenda van 419 dagen naar 19 hebben
teruggebracht.

Transactieregels mogen de repo niet in (besluit 19-09-2026), en de scratchpad
loopt ook leeg. **Daarmee is de gepubliceerde Artifact de enige duurzame opslag
van de dagdata.** Herbouw dus altijd met de bestaande pagina als basis:

```
# 1. Haal de huidige pagina op met de Artifact-tool (action: read).
#    Die slaat de volledige HTML lokaal op en noemt het pad.
# 2. Bouw met dat bestand als basis:
python3 bouw.py <map-met-exports> <uit.html> --basis <opgehaalde-pagina.html>
```

Het script meldt hoeveel dagen uit de basis kwamen, hoeveel uit de export, en
hoeveel dagen er nieuw bij zijn. Staat daar een onverwacht lage basis, dan is
er iets mis en moet je niet publiceren.

Per dag wint de nieuwe export, want die is vollediger voor zijn eigen bereik.

## De export loopt achter op de app

Ook vastgesteld op 30-11-2026, en eerder al op de 29e. Een MT940 die om 08:24
is aangemaakt miste twee transacties van twee dagen eerder, samen 226,53. Een
TAB-export van 30-11 om 20:06 eindigde nog steeds op 27-11 en miste diezelfde
twee posten plus de overboekingen van de 29e.

Vraag bij twijfel om een screenshot van de app, of wacht een dag. Zeg nooit dat
iets niet gebeurd is op grond van een export zonder eerst naar de einddatum te
kijken.

**Waarom hij achterloopt.** ABN maakt genummerde afschriften per boekdag, te
zien in de `:28:`-tag van een MT940. Een export bevat alleen afschriften die al
uitgegeven zijn, ongeacht wanneer je hem downloadt of welk formaat je kiest. Op
30-11-2026 eindigden zowel een TAB van 20:06 als een MT940 van 20:15 op
afschrift 33101 van 27 november.

Gevolg: een betaling in het weekend verschijnt pas twee werkdagen later. De
overboekingen van zondag 29 november stonden op maandagavond nog in geen enkele
export, terwijl het geld allang verplaatst was.

**Praktisch: vraag een export pas een paar dagen na de laatste transactie die
je erin wilt zien, en gebruik de app voor alles wat verser moet.**


## Een feit, een bron

Tot 12-12-2026 had de pagina twee bronnen voor hetzelfde. De agenda las de
dagdata uit de bankexports, maar "wat je per maand overhoudt", de categorie-
tegels en de projectie naar 10.000 lazen `MAANDEN`: een met de hand gevulde
lijst die in september was ingetypt, tot oktober liep, september zelf miste en
andere categorieen gebruikte dan de agenda.

Gevolg: november stond wel in de kalender en niet in de maandgrafiek. Dante
merkte dat zelf op.

`MAANDEN` is weg. De maandtotalen worden nu in de pagina uitgerekend uit
`aDAG`, dezelfde dagdata als de agenda, dus ze kunnen niet meer uit elkaar
lopen. Wat binnenkwam past niet in de dagdata (die bevat alleen uitgaven) en
staat apart in `aIN`, dat `bouw.py` uit dezelfde exports vult.

**Een maand zonder bekend inkomen komt niet in de grafiek.** Zonder inkomen is
"wat hield je over" geen getal maar een verzinsel. Oudere maanden vullen zich
vanzelf zodra er een export over die periode langskomt.

De lopende maand telt niet mee in het gemiddelde en staat in de tabel als
"loopt nog", want een halve maand vergelijken met hele maanden is misleidend.

**Les voor de toekomst: zet nooit een tweede, met de hand bijgehouden kopie van
iets naast de data die het script al berekent.** Die kopie veroudert zonder dat
iemand het ziet.
