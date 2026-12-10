---
name: business-case-design
description: Business Case Design Skill. Maakt een visuele business case voor een onderwijsinstelling als A4-document (PDF om te versturen, bewerkbare pptx voor Canva), in de vaste Eduface-documentstijl. Kiest per klant welke onderdelen erin horen en laat weg wat geen invulling heeft, in plaats van een vaste lijst af te werken. Werkt in rondes met de champion: eerst een versie met gele open punten, dan de definitieve. Trigger bij "business case", "maak een business case voor [instelling]", "maak een voorstel(document)", "maak hier een A4 van", "zet dit in de business case", "maak een pagina voor [onderdeel]", "feedback van [champion] op de business case", of als Dante tekst of een screenshot aanlevert voor een pagina in een voorstel aan een instelling. Voor 16:9-slides en decks is het pitch-deck.
---

# Business Case Design Skill

Een business case van een paar A4-pagina's voor het MT van een instelling. Elke pagina is één onderdeel. Gebouwd als HTML op één stylesheet, daarna omgezet naar een pptx met echte tekstvakken en een PDF.

**De kern: kies de onderdelen, werk geen lijst af.** De Academica Business Case had elf pagina's, maar dat is een menu. Neem mee wat je kunt onderbouwen, laat weg waar geen invulling voor komt, en vul nooit op met iets plausibels. Zie `onderdelen.md`.

## Voor je begint
1. `onderdelen.md`: welke onderdelen er zijn, wanneer je ze meeneemt of weglaat, en de intakevragen. **Verplicht.**
2. `huisstijl.md`: de vaste vormregels, allemaal uit Dantes feedback. **Verplicht.**
3. `Platform/product.md` voor elke productclaim. Privacyclaims via de skill `privacy-it`. Prijzen naast `GTM/Pricing/` leggen en afwijkingen melden.
4. `voorbeeld/academica.py`: de definitieve Academica Business Case. Dit is het referentieniveau, niet de verplichte inhoud.
5. De accountmap `GTM/Accounts/<klant>/`, als die er is.

## Werkwijze

1. **Kies de onderdelen.** Leg Dante een lijstje voor: meenemen, weglaten, open. Eén regel per onderdeel, met de reden. Pas na zijn akkoord bouwen.
2. **Per pagina** kort je de input in tot een kop plus hooguit één regel per kaart. Vraag naar de rangorde als die niet blijkt.
3. **Schrijf het paginascript**: kopieer `voorbeeld/academica.py` naar de werkmap en vervang de inhoud. Pagina's die je niet meeneemt haal je weg, en nummer daarna opnieuw (de afwisseling wit en donker volgt het nummer). Bouwstenen in `motor/bouwstenen.py`:
   - `page(map, 'N-naam', body)`: de eerste `<h1>` wordt de kop met nummer, even nummers worden donker.
   - Kaarten: `card primary` (belangrijkst), `card secondary`, `card tertiary`.
   - `ttl()`, `icon()`, `lst()`, `hbar()`, `dots()`, `lens()`, `item()`, `flow()`, `risk()` met restrisicometer, `placeholder()`, `todo()` voor een geel open punt.
4. **Bouw**: `bash .claude/skills/business-case-design/motor/bouw.sh <werkmap>/paginas <uit.pptx> <logo-instelling.png>`
5. **Kijk naar de controleplaat** (`<werkmap>/paginas/build/controle.png`) en de margecheck. Nooit opleveren zonder de plaat bekeken te hebben.

## Rondes

1. **Championversie.** Wat de champion nog moet aanvullen of waar meer duidelijkheid over moet komen, staat in een geel `todo()`-blok, in haar eigen taal ("je"). Dit is de enige plek waar een andere kleur dan blauw mag.
2. **Feedbackrondes.** Verwerk per ronde alleen wat er gevraagd is.
3. **Definitieve versie.** Alle gele blokken eruit, ook als ze niet ingevuld zijn: dan valt dat stuk weg. PDF heet `<Instelling> Business Case.pdf`, met die titel ook in de documentgegevens.

## Opleveren
- **Elke ronde**: PNG's van **alleen de gewijzigde pagina's**, met `SendUserFile` op render. Dan hoeft Dante niets te downloaden.
- **PDF of pptx**: alleen als Dante erom vraagt, of bij de definitieve versie. Geen Artifact.
- **Mail aan de champion**: via de skill `schrijven`, als gewone tekst zonder codeblok of citaatstreep.

## Waar het landt
- Werkmap: `Design/Concepts/<klant>-voorstel/` (paginascript, pagina's, previews, PDF en pptx).
- Logo van de instelling: `Design/Merk/logo-van-scholen/Logo's/`. Niet aanwezig? Vraag Dante om een link of bestand, gebruik nooit een logo van een naamgenoot.
- Wat de klant vertelt over hun situatie, gaat naar `GTM/Accounts/<klant>/README.md`.

## Altijd melden
- Welke onderdelen je hebt weggelaten en waarom.
- Claims die je hebt afgezwakt of weggelaten, met de reden.
- Getallen die tussen pagina's verschillen, en rekensommen die niet kloppen.
- Wat nog open staat voor het document de deur uit kan.
