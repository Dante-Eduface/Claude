# Live paneel

_Aangelegd 2026-12-11, herbouwd naar PULL 2026-12-11._

Chrome-extensie met een zijpaneel tijdens een PULL-gesprek op Google Meet. Eén scherm naast Meet: de volgende vraag, een live playback met lege plekken die zich vullen, de PULL-stand (Project, Urgent, List of options, Limitations) en jouw script met de regel waar je nu zit gemarkeerd.

**Fase:** versie 0.2 (PULL, script in het paneel), gebouwd en getest met nagebootste Meet en een nagebootste API. Nog niet op een echt gesprek geprobeerd.

## Hoe het werkt

1. `content.js` leest de live ondertitels van Meet en stuurt ze naar het paneel. Meet heeft hier geen API voor, dus het leest de pagina.
2. `panel.js` stuurt het transcript tot nu toe plus jouw script naar Claude (Haiku 5.5), zodra de ander even stil is of na 10 seconden praten.
3. Claude geeft terug: de volgende vraag, de reden, het citaat, de playback, de stand per PULL-letter, de uitkomst (onbekend, PULL, geen PULL) en de regel in je script waar je zit. Het paneel toont dat.
4. Jouw eigen woorden triggeren geen aanvraag. Het paneel wacht tot de ander iets zegt.

Het transcript blijft in het geheugen van je browser en gaat alleen naar `api.anthropic.com`. Er wordt niets opgeslagen of naar Close geschreven.

## Installeren

1. Haal de branch binnen en open `GTM/sales-coach/live-paneel/extensie/`.
2. Chrome: `chrome://extensions`, zet **Ontwikkelaarsmodus** aan, kies **Load unpacked** en selecteer de map `extensie`.
3. Klik op het icoon van de extensie en kies **Open instellingen**. Vul je Anthropic API-sleutel in en druk op **Test verbinding**. Meer is er niet in te stellen.
4. **Herlaad je Meet-tabblad.** Tabbladen die al open stonden bij de installatie hebben de lezer nog niet.
5. Zet in Meet de ondertitels aan (toets `C`), open het paneel via het icoon en begin.

## PULL en playback

Het vaste deel van het paneel is PULL (Rob Snyder, *The Power of Pull*). Per letter zie je of je genoeg weet, waar je nu naar moet vragen, en wat de ander al zei. Daaronder bouwt de playback zich op in de woorden van de ander: "You are trying to ... It has to happen ... You looked at ..., but that is not good enough because ...". Wat nog niet bekend is staat als `…`. Zijn alle letters gevuld, dan wordt de volgende zin de controle: "What did I get wrong?".

- **Er is PULL:** het paneel zegt dat in de kop van de PULL-rijen. Heb je een script, dan volgt de volgende stap het script. Zonder script is de standaard een webinar voorstellen als de ander laag in de organisatie zit (zonder datum of inhoud te verzinnen), en anders vragen naar besluitproces en champion. MEDDICC komt pas daarna, indirect.
- **Geen PULL:** een nette afsluiting, niet pushen.

## Je script

Een script is optioneel en mag er elke vorm uit hebben: delen, vragen met varianten (kies er één), vertakkingen ("als hij dit zegt"), aanwijzingen ([Stil zijn], [Speel terug]), een PULL-kompas, achtergrond over de ander bovenaan. Claude leest het zoals een mens, het paneel leest niets zelf uit.

- Kopieer het script (uit Claude, Drive of waar het staat). Het paneel biedt het zelf aan zodra het op je klembord staat ("Script op je klembord: ... Gebruik"). Anders: **Plak script**.
- Het script staat in het paneel, met de regel waar het gesprek nu zit gemarkeerd. Zo heb je twee vensters nodig, Meet en het paneel.
- Het script geldt voor dit gesprek en blijft in de sessie van de browser. Zonder script coacht het paneel alleen op PULL.
- Prijs, pilotvoorwaarden en toezeggingen noemt het alleen als ze zo in je script staan.

## Toetsen

- `Alt+P` of `P` in het paneel: pauzeer of hervat. Tijdens de pauze wordt niets gelezen en niets naar Claude gestuurd. Wat er tijdens de pauze op het scherm kwam telt na hervatten niet mee.
- `N` in het paneel: vraag nu een nieuwe suggestie.

## Wat getest is en wat niet

| Onderdeel | Status |
|---|---|
| Leeslogica (samenvoegen, groeiende regels, verbeterde woorden, pauze, NL-interface) | Getest tegen een nagebouwde Meet-pagina, `test/content.test.js` |
| Paneel (aanvraag, PULL, playback, script en markering, fouten, pauze, donker) | Getest met een nagebootste chrome- en Claude-API, `test/panel.test.js` |
| Extensie laden in Chromium (manifest, service worker, paneel- en instellingenpagina) | Getest, geen fouten |
| **De echte opmaak van Google Meet** | **Niet getest.** De lezer zoekt een regio met `aria-label` met "caption" of "ondertitel", en leest naam plus tekst per blok. Meet kan dat anders opbouwen. Eerste controle: vult "Laatste woorden" zich? Zo niet, geef me de HTML van het ondertitelblok of vul een eigen selector in. |
| **De echte Anthropic API** | **Niet getest**, ik had geen sleutel. `Test verbinding` in de instellingen doet dat voor je. |
| `Alt+P` in Chrome | Niet getest. Conflicteert de toets met iets, stel hem in via `chrome://extensions/shortcuts`. |

## Bekende grenzen

- Een suggestie komt 2 tot 5 seconden na het einde van de zin van de ander.
- Of Claude de juiste regel in een lang of rommelig script markeert, is alleen getest met een nagebouwd script en een nagebootste API. Eerste controle in een testgesprek: staat de markering waar je zit?
- Praat een collega van Eduface (bijvoorbeeld Jeroen) mee, dan ziet het paneel hem als een andere spreker en kan hij een suggestie triggeren.
- Wat PULL is, volgt Rob Snyder. Of Haiku 5.5 'geen PULL' goed herkent is niet getest.
- Meet-ondertitels kunnen namen en vaktermen verkeerd horen. De ondertitels in je gesprekstaal moeten aanstaan.
- De Inter-lettertypen in de merkmap bevatten alleen Regular. De vetgedrukte regels komen van Inter op je systeem, anders maakt Chrome ze zelf vetter.
- Geen icoon: Chrome toont een standaardicoon met de eerste letter.

## Bestanden

- `extensie/`: de extensie zelf. Fonts en tokens zijn hierin gekopieerd uit `Design/Merk/fonts/` en `Design/System/`, omdat een extensie zelfstandig moet laden.
- `proef-paneel.html` en de twee PNG's: de goedgekeurde proef (poort 2).
- `test/`: de tests en de renders (`test/renders/`).

**Leest uit:** `Design/System/` (core plus internal), `Design/Merk/fonts/`, `.claude/skills/cold-call-prep/` (regels voor vragen), PULL uit de skill `ai-rob`.
