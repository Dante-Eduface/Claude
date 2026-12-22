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
- **Voet en kop:** voet met logo's en paginanummer, zonder conceptlabel of datum. Geen lijn onder de kop, wel de hoed rechtsboven, volledig zichtbaar (zie `huisstijl.md`).
- **Logo:** dat van de klant links in de footer, dat van Eduface ernaast (`Design/Merk/logos/`). Schoollogo's in `Design/Merk/logo-van-scholen/Logo's/`. Nooit een logo van een naamgenoot.
- **Mail aan de champion:** via de skill `schrijven`, als gewone tekst zonder codeblok of citaatstreep.

## Altijd melden
- Welke onderdelen je per versie hebt weggelaten, en waarom.
- De aannames die Dante moet checken: schattingen, schijfgrenzen, open productvragen.
- Claims die je hebt afgezwakt of weggelaten, met de reden.
- Getallen die tussen pagina's of versies verschillen.
