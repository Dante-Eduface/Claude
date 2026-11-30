# Academica testochtend, slides

_Laatst bijgewerkt: 2026-11-28._

Slides voor de testochtend bij Academica op maandag 30 november 2026 (09:30 tot 11:00). Elf slides, een mix van licht en donker. Volgorde: titel, programma, modelinstructies, snelle opmerkingen, edge case (twee slides), consistency dashboard, roadmap (feedback calibratie), deze opdracht bespreken, vier vragen, zelf aan de slag.

- **Fase:** richting en volgorde akkoord, vorm in afstemming met Dante. De pptx is de werkversie.
- **Volgende stap:** Dantes akkoord op het patroon, en of het formulier op de edge-case-slide ontwerpen of uitgewerkt moet zijn.
- **Bestanden:** `academica-testochtend-bewerkbaar.pptx` (bewerkbaar, ook in Canva), `deck.py` en `build.py` (bron van de slides), `assets/` (screenshots, logo's, iconen).
- **Bouwen:** vanuit deze map `python3 deck.py` voor de HTML-previews, daarna `shot.js` voor de PNG's. De pptx komt uit `deck.build_pptx(...)`.
- **Leest hieruit:** `Design/System/slides/layouts.md` (achtergrond, tekst, logo's in de voet), de skill `pitch-deck`, `Platform/product.md` voor productclaims.
- **Logo's:** op lichte slides het zwarte Academica-logo met Eduface navy, op donkere slides de diapositief-versie met het witte Eduface-logo. Alle afbeeldingen staan in hun eigen beeldverhouding (gecontroleerd), anders knipt Canva ze af.
- **Let op:** de knop op de dashboard-slide wijst naar `ent-dev.eduface.me`, de ontwikkelomgeving. De knop op de slide "Deze opdracht bespreken" wijst naar een cursus op `ent.eduface.me`. De knop op de laatste slide wijst naar de NEO-les van Academica. Het formulier op de edge-case-slide is nog Lessenserie ontwerpen.
