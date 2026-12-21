# Business case maken: alle kennis uit de skill, om in een andere chat te plakken

_Gekopieerd op 21-12-2026 uit `.claude/skills/business-case-maken/` op de branch `claude/lucid-curie-ycx91e`. Die skill staat niet op de branch van deze chat. Dit bestand bevat letterlijk de drie tekstbestanden van de skill, plus wat er verder bij hoort._

## Hoe je dit in een andere chat gebruikt

Plak dit hele bestand in de nieuwe chat, gevolgd door:

> Gebruik bovenstaande als skill "business case maken". Het gaat om [instelling]. Begin met het lijstje onderdelen (meenemen, weglaten, open, per versie), dan pas bouwen.

## Wat er nog meer bij de skill hoort (niet in dit bestand)

Deze bestanden staan alleen op de branch `claude/lucid-curie-ycx91e` en werken alleen als je in die checkout werkt:
- `motor/bouwstenen.py`: `page()`, kaarten `primary`, `secondary`, `tertiary`, `ttl()`, `icon()`, `lst()`, `hbar()`, `dots()`, `lens()`, `item()`, `flow()`, `risk()`, `placeholder()`, `todo()` (geel open punt).
- `motor/style.css`: de tokens (`--accent` en tinten), A4, League Spartan en Inter.
- `motor/bouw.sh`, `motor/extract.js`, `motor/build_pptx.py`: HTML-pagina's naar een bewerkbare pptx plus controleplaat.
- `voorbeeld/academica.py`: de definitieve Academica Business Case (11 pagina's), het referentieniveau voor de vorm.
- Extern, niet in de repo: `/mnt/project-files/iplacex/business-case-decks/bron/build.py` (het IPLACEX-bouwscript, voor de rekenkant).
- Ook verwacht door de skill: `Platform/product.md`, `GTM/Pricing/`, `Design/Merk/logos/`, `Design/Merk/logo-van-scholen/`, skill `privacy-it`.

Zit je niet in die checkout, dan werken de regels hieronder nog wel, maar bouw je de pagina's zelf als HTML en render je ze met Playwright (A4, printBackground).

---

# 1. SKILL.md

---
name: business-case-maken
description: Business case maken. Maakt een visuele business case voor een onderwijsinstelling als A4-document in PDF, altijd in twee versies (management en champion), in de huisstijl van de klant. Kiest per klant welke onderdelen erin horen en laat weg wat geen invulling heeft, in plaats van een vaste lijst af te werken. Werkt in rondes, eerst een conceptversie met gele open punten, dan de definitieve. Trigger bij "business case", "maak een business case voor [instelling]", "maak een voorstel(document)", "maak hier een A4 van", "zet dit in de business case", "maak een pagina voor [onderdeel]", "feedback van [champion] op de business case", of als Dante tekst of een screenshot aanlevert voor een pagina in een voorstel aan een instelling. Voor 16:9-slides en decks is het pitch-deck.
---

# Business case maken

Een business case voor het MT van een instelling, als A4-document in PDF. Vorm zoals de Academica-case: korte pagina's met een nummer en een titel, kaarten met een icoon, om en om lichte en donkere pagina's. Gebouwd als HTML op één stylesheet en gerenderd naar PDF. Een bewerkbare pptx kan erbij als Dante erom vraagt.

**De kern: kies de onderdelen, werk geen lijst af.** Neem mee wat je kunt onderbouwen, laat weg waar geen invulling voor komt, en vul nooit op met iets plausibels. Zie `onderdelen.md`.

Samengevoegd op 21-12-2026 uit de skill van de Academica-chat en de plugin "business-case-design" (met de feedback van Tjarko en de IPLACEX-case).

## Voor je begint
1. `onderdelen.md`: welke onderdelen er zijn, wanneer je ze meeneemt of weglaat, en de intakevragen. **Verplicht.**
2. `huisstijl.md`: de vaste vormregels uit Dantes feedback. **Verplicht.**
3. `Platform/product.md` voor elke productclaim, kort en in procenten. Privacyclaims via de skill `privacy-it`. Prijzen uit `GTM/Pricing/` of van Dante.
4. `voorbeeld/academica.py`: de definitieve Academica Business Case, het referentieniveau voor de vorm. Voor de rekenkant: het IPLACEX-bouwscript, als de projectbestanden beschikbaar zijn (`/mnt/project-files/iplacex/business-case-decks/bron/build.py`).
5. De accountmap `GTM/Accounts/<klant>/`, als die er is.

## Altijd twee versies (Tjarko, 21-12-2026)

1. **Management** (5 tot 6 pagina's). Voor rector en directie, die de case lezen zonder dat wij hem presenteren. Voorstel, uitdaging, wat het oplevert, investering, risico's, vervolgstappen.
2. **Champion** (12 tot 15 pagina's). Alles uit de managementversie, plus:
   - de cijfers met bron, schattingen vet;
   - de berekening stap voor stap, met formules;
   - de kosten per schijf en een gevoeligheidstabel;
   - een pagina met vragen die de champion kan krijgen, met het antwoord.

   Zo kan de champion vragen zelf beantwoorden.

Uit het menu in `onderdelen.md` kies je per versie: de managementversie krijgt alleen de kern, de championversie ook de onderbouwing.

## Inhoud en rekenwerk
- **Prijs:** volgens de afspraak voor deze deal, uit `GTM/Pricing/` of van Dante. Bij IPLACEX was dat een prijs per opdracht met een aflopende staffel en een minimumafname, elke schijf met een eigen tarief.
- **Drie bedragen:** personeelsbesparing, Eduface-kosten en netto. Plus ROI en terugverdientijd.
- **Geen vergelijking met goedkopere tools.**
- **Human in the loop:** de tijd die de docent nog kwijt is, blijft betaald en telt mee in de ROI.
- **Verwachte effecten** (bijvoorbeeld retentie) noem je als verwachting. Ze tellen niet mee in de ROI.
- **Taal:** die van de klant, of die van het document dat de klant aanlevert.
- **Reken alles zelf na** en meld getallen die elkaar tegenspreken.

## Werkwijze
1. **Kies de onderdelen.** Leg Dante een lijstje voor: meenemen, weglaten, open, per versie. Eén regel per onderdeel, met de reden. Pas na akkoord bouwen.
2. **Haal de huisstijl van de klant op:** kleuren, font en logo, van hun website (CSS-variabelen en het logo-SVG). Zet hun kleuren op de tokens in `motor/style.css` (`--accent` en de tinten). De opbouwregels uit `huisstijl.md` blijven gelden. Geen huisstijl te vinden? Dan het Eduface-blauw.
3. **Schrijf het paginascript:** kopieer `voorbeeld/academica.py` naar de werkmap en vervang de inhoud. Haal pagina's die je niet meeneemt weg en nummer daarna opnieuw (licht en donker volgt het nummer). Bouwstenen in `motor/bouwstenen.py`: `page()`, kaarten `primary`, `secondary` en `tertiary`, `ttl()`, `icon()`, `lst()`, `hbar()`, `dots()`, `lens()`, `item()`, `flow()`, `risk()`, `placeholder()` en `todo()` (geel open punt).
4. **Bouw:** PDF via Playwright (A4, printBackground). Voor een pptx: `bash .claude/skills/business-case-maken/motor/bouw.sh <werkmap>/paginas <uit.pptx> <logo-instelling.png>`.
5. **Controleer elke pagina als PNG** op overloop en leesbaarheid voor je iets oplevert.

## Rondes
1. **Conceptversie.** Wat de champion nog moet aanvullen of waar meer duidelijkheid over moet komen, staat in een geel `todo()`-blok, in haar eigen taal ("je").
2. **Feedbackrondes.** Verwerk per ronde alleen wat er gevraagd is.
3. **Definitieve versie.** Alle gele blokken eruit; wat niet is ingevuld, valt weg.

## Opleveren
- **Elke ronde:** PNG's van alleen de gewijzigde pagina's, zodat Dante niets hoeft te downloaden.
- **PDF:** bij de definitieve versie, of als Dante erom vraagt. Bestandsnaam `<Instelling> Business Case.pdf` (en `... Business Case - champion.pdf`), met de titel ook in de documentgegevens.
- **pptx:** alleen op verzoek.
- **Plek:** in een projectomgeving `/mnt/project-files/<klant>/business-case-decks/`, met het bouwscript in `bron/`. In de repo `Design/Concepts/<klant>-voorstel/`. Het bouwscript blijft bewaard, zodat nieuwe cijfers van de klant snel verwerkt zijn.
- **Logo:** dat van de klant links in de footer, dat van Eduface ernaast (`Design/Merk/logos/`). Schoollogo's in `Design/Merk/logo-van-scholen/Logo's/`. Nooit een logo van een naamgenoot.
- **Mail aan de champion:** via de skill `schrijven`, als gewone tekst zonder codeblok of citaatstreep.

## Altijd melden
- Welke onderdelen je per versie hebt weggelaten, en waarom.
- De aannames die Dante moet checken: schattingen, schijfgrenzen, open productvragen.
- Claims die je hebt afgezwakt of weggelaten, met de reden.
- Getallen die tussen pagina's of versies verschillen.


---

# 2. onderdelen.md

# Onderdelen van een business case

Vastgelegd 10-12-2026, na de Academica Business Case.

De Academica-versie had elf pagina's. Dat is een **menu, geen checklist**. Bij een volgende klant komt er voor veel onderdelen geen invulling, en dat is prima. Neem mee wat je kunt onderbouwen, laat weg wat je niet kunt. Een kort document met harde inhoud wint van een lang document met lege of verzonnen pagina's.

## De regel

- **Geen input, geen pagina.** Komt er van de klant of van Eduface niets bruikbaars voor een onderdeel, dan valt het weg. Niet uitstellen, niet opvullen.
- **Nooit opvullen met iets plausibels.** Geen verzonnen cijfers, quotes, doelen of klantervaringen. Liever een pagina minder.
- **Samenvoegen mag.** Twee dunne onderdelen worden één pagina (bijvoorbeeld Kwaliteit in Opbrengst, Integratie in Risicoanalyse).
- **Stel voor, laat Dante kiezen.** Begin met een lijstje: wat neem ik mee, wat laat ik weg, wat staat nog open. Eén regel per onderdeel, met de reden.
- **Open punten alleen in de championversie.** Gaat het document eerst naar de champion, dan krijgt wat zij nog moet aanvullen een geel `todo()`-blok. In de definitieve versie gaat alles wat geel is eruit, of het nu ingevuld is of niet.

## Altijd

Deze drie heeft elke business case, want zonder kan niemand een besluit nemen.

| Onderdeel | Wat erop staat | Wat je nodig hebt |
|---|---|---|
| **Voorstel** | Wat Eduface is (vaste zin met Leiden en Radboud), de vraag van de klant in hun eigen woorden, en wat het nu kost tegenover wat het met Eduface kost. | De kernvraag van de klant. Wat nakijken nu kost, liefst van de controller, per jaar. |
| **Kosten** | De prijs per student per maand, de staffel, voetnoten (minimum, wat telt als student). | De prijsafspraak voor deze deal. Leg die naast `GTM/Pricing/` en meld een afwijking. |
| **Vervolgstappen** | De afspraken die al in de agenda staan, met datum. | De agenda. Niet zelf een go-live-plan verzinnen: geen afspraken = alleen de titel plus een geel blok in de championversie. |

## Vaak, als er input is

| Onderdeel | Neem mee als | Laat weg als | Blikvanger |
|---|---|---|---|
| **Uitdaging** | De klant heeft het probleem zelf benoemd, liefst concreet (schaarste aan beoordelaars, doorlooptijd, kosten van inhuur). | Je alleen "feedback voor iedereen" hebt: dat is te dun. Vraag door in plaats van op te vullen. | Venn van theorie en praktijk, of hun eigen doorlooptijd. |
| **Opbrengst** | Je de doelen van de klant aan Eduface kunt koppelen (uniform beoordelen, formatieve feedback voor iedereen). | Het alleen herhaalt wat op Voorstel staat. | Spreiding van beoordelaars, zonder tegenover met. |
| **Privacy** | Bijna altijd: de inhoud komt uit onze eigen privacykennis. | Nooit weglaten bij een instelling met een IT- of privacyafdeling. | Eigenaarschap van de data als hoofdkaart. |
| **Risicoanalyse** | De klant (of hun IT of MT) gaat naar risico's vragen. | Een korte, informele deal waar niemand ernaar vraagt. | Restrisicometer per risico. |

## Soms, alleen met echte input

| Onderdeel | Neem mee als | Laat weg als |
|---|---|---|
| **Kwaliteit** (vier ogen, twee ogen, kalibratie) | Er een kwaliteitszorger of examencommissie meebeslist, of er een accreditatie loopt. | Niemand er iets over vroeg. |
| **Integratie** (LMS) | De klant vraagt naar de koppeling en je weet hoe die bij hen werkt (LTI, live, wat bij uitval). Een nagebouwd scherm van hun LMS werkt sterk. | Je niets specifieks over hun LMS weet. Dan één regel op Opbrengst of in de risicoanalyse. |
| **Ervaring** (casestudy) | Er is een casestudy die past bij hun soort opleiding, met wat docenten en studenten ervan vonden. | Er geen passende casestudy is. Geen ervaring van een andere instelling invullen. |
| **Koersplan** | De klant heeft een strategisch plan en je weet onder welk speerpunt dit valt. | Je het koersplan niet hebt gezien. |

## Vragen voor het intakegesprek

Gebruik ze als bron, niet als formulier. Vraag alleen wat je nodig hebt voor de onderdelen die je wilt meenemen.

**Voorstel en Uitdaging**
- Wat is jullie belangrijkste vraag rond nakijken en feedback?
- Welke doelen horen daarbij: efficiënter, sneller, accurater, minder inhuur?
- Welke opdrachten kosten de meeste nakijktijd?
- Wie kijkt er na, wat moeten die mensen kunnen, en hoe makkelijk vind je ze?
- Wat is de doorlooptijd nu, formatief en summatief?

**Kosten**
- Wat kost het nakijken nu per jaar, intern en extern? Wie kan dat aanleveren?
- Over hoeveel studenten gaat het, en waar houden jullie het aantal actieve studenten bij?

**Kwaliteit**
- Welk beoordelingsbeleid geldt per soort opdracht (twee ogen, vier ogen)?
- Mag feedback ooit direct naar de student?
- Loopt er een accreditatie of visitatie, en wat vraagt die over beoordelen?

**Integratie**
- Welk LMS gebruiken jullie, en wie beslist over een koppeling?
- Welke zorgen zijn er over stabiliteit of uitval?

**Koersplan, Privacy en Risico**
- Hebben jullie een koersplan, en onder welk speerpunt valt dit?
- Wat moet jullie privacy- of IT-afdeling zien om akkoord te geven?
- Welke risico's gaat het MT of IT noemen?

**Ervaring en Vervolgstappen**
- Van welke soort opleiding willen jullie ervaringen horen?
- Wie neemt het besluit, en wanneer is dat moment?
- Met welke docenten en modules willen jullie testen?

**Altijd aan het eind van een ronde**
- Wat ontbreekt er nog voor de persoon die moet beslissen?


---

# 3. huisstijl.md

# Huisstijl van het A4-voorstel

Vastgelegd 29-10-2026, uit Dantes feedback tijdens het Academica-voorstel. Alles hieronder is een keer gecorrigeerd. Niet terugdraaien zonder dat Dante het vraagt.

## Opbouw van een pagina
- Kop: klein nummer (01, 02, ...) boven een titel van **één woord over de inhoud**. Geen soortnaam als "Managementsamenvatting"; de opening heet "Voorstel".
- Daaronder kaarten **onder elkaar**, van belangrijk naar minder belangrijk. Naast elkaar alleen voor een echte vergelijking (Nu tegenover Met Eduface).
- Rangorde zit in de kaartsoort, nooit in nummers: `primary` (getinte kaart, icoon op donkere tegel), `secondary` (lichte tint), `tertiary` (wit met rand).
- Een toelichtende tekst onder de kaarten is ondergeschikt: kleine tekst, streepje links, geen vlak.
- Voetnoten met een sterretje, heel klein, onder de grafiek waar ze bij horen.
- Geef elke pagina één eigen blikvanger (groot getal, poppetjes, balken per docent). Zonder blikvanger lijken pagina's op elkaar.
- Laat ruimte: A4 staand, marge 20 mm, liever een halflege pagina dan een volle.

## Afwisseling door het document
- **Om en om wit en donker**: oneven pagina's wit, even pagina's in het donkerblauw. Geen kopbalk op witte pagina's.
- **Eigen tint per onderdeel** voor de primary en secondary kaarten, allemaal binnen de blauwfamilie (zie `TINT` in `motor/bouwstenen.py`).

## Kleur
- **Sinds 21-12-2026: de huisstijl van de klant.** Hun hoofdkleur neemt de rol van het donkerblauw over, hun font die van League Spartan als dat past. De regels hieronder blijven gelden, met hun kleur in plaats van het blauw. Geen huisstijl te vinden? Dan het Eduface-blauw.
- De hoofdkleur (bij Academica donkerblauw `#000326`) is **accent**: tekst, iconentegels, de balk waar het om gaat, en de achtergrond van donkere pagina's. Nooit als groot vlak op een witte pagina.
- Verder alleen lichtere varianten van die kleur en wit.
- **Geen rood, groen of oranje.** Ook niet om een afwijking te markeren: gebruik donker tegenover licht, vet tegenover normaal.
- **Eén uitzondering: open punten.** Gaat het document eerst naar de champion, dan krijgt alles wat zij nog moet aanvullen of waar meer duidelijkheid over moet komen een geel blok (`todo()` in `motor/bouwstenen.py`). Zo valt het meteen op (Dante, 03-11-2026).
- Logo's van instellingen houden hun eigen kleuren. Op een donkere pagina staat het logo op een wit vlak.

## Typografie (vast, staat in `motor/style.css`)
| Wat | Maat |
|---|---|
| Paginatitel | 30 pt League Spartan |
| Kaarttitel | 17 pt League Spartan |
| Groot getal | 36 pt League Spartan |
| Lopende tekst | 12 pt Inter |
| Uitleg in kaart | 11 pt Inter |
| Labels, voetnoten | 9 pt Inter |
Nergens een andere maat. Een titel is overal even groot, ook als de kaart minder belangrijk is.

## Tekst
- Minder tekst: kop plus hooguit één regel per kaart. Dante zegt het als er meer bij moet.
- Geen visualisatie bij een kaart die niet de belangrijkste is, tenzij gevraagd.
- Verzonnen voorbeeldcijfers krijgen het woord "Voorbeeld" erbij.
- Rekensommen zelf narekenen (bedragen, percentages, gemiddelden) en het melden als de getallen elkaar tegenspreken.

## Pptx
- Altijd bewerkbare tekstvakken, nooit platte plaatjes van de pagina. Iconen en poppetjes zijn plaatjes.
- Tekstvakken nooit laten krimpen en nooit voorbij de marge laten lopen; korte regels krijgen wat speling omdat fontbreedte per programma verschilt.
- Zet een titel nooit naast iets dat eronder vastzit (meter, label). Andere programma's tonen League Spartan breder, dan breekt de titel een regel extra af en schuift hij eroverheen. Titel op een eigen regel over de volle breedte (gecorrigeerd 01-11-2026, risicoanalyse).
- Geen schaduwen (het standaardthema zet ze anders onder elk vlak).
- Paginanummer rechtsonder, logo instelling linksonder.
- Werkt het best in Canva; daar zitten League Spartan en Inter standaard in.
