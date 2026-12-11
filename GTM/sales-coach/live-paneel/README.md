# Live paneel

_Aangelegd 2026-12-11, extensie gebouwd 2026-12-11._

Chrome-extensie met een zijpaneel tijdens een sales call op Google Meet: de volgende vraag uit je script, een regel waarom met het citaat van de ander, waar je in het script staat, en de laatste woorden.

**Fase:** versie 0.1, gebouwd en getest met nagebootste Meet en een nagebootste API. Nog niet op een echt gesprek geprobeerd.

## Hoe het werkt

1. `content.js` leest de live ondertitels van Meet en stuurt ze naar het paneel. Meet heeft hier geen API voor, dus het leest de pagina.
2. `panel.js` stuurt het transcript tot nu toe plus jouw script naar Claude (Haiku 5.5), zodra de ander even stil is of na 10 seconden praten.
3. Claude geeft de volgende vraag, de reden, het citaat en de stand per scriptstap terug. Het paneel toont dat.
4. Jouw eigen woorden triggeren geen aanvraag. Het paneel wacht tot de ander iets zegt.

Het transcript blijft in het geheugen van je browser en gaat alleen naar `api.anthropic.com`. Er wordt niets opgeslagen of naar Close geschreven.

## Installeren

1. Haal de branch binnen en open `GTM/sales-coach/live-paneel/extensie/`.
2. Chrome: `chrome://extensions`, zet **Ontwikkelaarsmodus** aan, kies **Load unpacked** en selecteer de map `extensie`.
3. Klik op het icoon van de extensie en kies **Open instellingen**. Vul je Anthropic API-sleutel in, plak je script en druk op **Test verbinding**.
4. **Herlaad je Meet-tabblad.** Tabbladen die al open stonden bij de installatie hebben de lezer nog niet.
5. Zet in Meet de ondertitels aan (toets `C`), open het paneel via het icoon en begin.

## Je script

Zet boven elke stap een regel die begint met `##`. Wat eronder staat leest Claude als de inhoud van die stap: vaste zinnen, vragen, waar je op let. Elke stap wordt een rij in het paneel.

```
## Opening
Hi, met Dante van Eduface. Spreek ik met [voornaam]?

## Knelpunt
Hoe pakken jullie het beoordelen nu aan?
```

De regels uit `cold-call-prep` (open vraag met vraagwoord, nooit afsluiten met "klopt dat?", budget indirect) zitten al in de systeemprompt. Extra instructies kun je in de instellingen kwijt.

## Toetsen

- `Alt+P` of `P` in het paneel: pauzeer of hervat. Tijdens de pauze wordt niets gelezen en niets naar Claude gestuurd. Wat er tijdens de pauze op het scherm kwam telt na hervatten niet mee.
- `N` in het paneel: vraag nu een nieuwe suggestie.

## Wat getest is en wat niet

| Onderdeel | Status |
|---|---|
| Leeslogica (samenvoegen, groeiende regels, verbeterde woorden, pauze, NL-interface) | Getest tegen een nagebouwde Meet-pagina, `test/content.test.js` |
| Paneel (aanvraag, stappen, fouten, pauze, donker) | Getest met een nagebootste chrome- en Claude-API, `test/panel.test.js` |
| Extensie laden in Chromium (manifest, service worker, paneel- en instellingenpagina) | Getest, geen fouten |
| **De echte opmaak van Google Meet** | **Niet getest.** De lezer zoekt een regio met `aria-label` met "caption" of "ondertitel", en leest naam plus tekst per blok. Meet kan dat anders opbouwen. Eerste controle: vult "Laatste woorden" zich? Zo niet, geef me de HTML van het ondertitelblok of vul een eigen selector in. |
| **De echte Anthropic API** | **Niet getest**, ik had geen sleutel. `Test verbinding` in de instellingen doet dat voor je. |
| `Alt+P` in Chrome | Niet getest. Conflicteert de toets met iets, stel hem in via `chrome://extensions/shortcuts`. |

## Bekende grenzen

- Een suggestie komt 2 tot 5 seconden na het einde van de zin van de ander.
- Meet-ondertitels kunnen namen en vaktermen verkeerd horen. De ondertitels in je gesprekstaal moeten aanstaan.
- De Inter-lettertypen in de merkmap bevatten alleen Regular. De vetgedrukte regels komen van Inter op je systeem, anders maakt Chrome ze zelf vetter.
- Geen icoon: Chrome toont een standaardicoon met de eerste letter.

## Bestanden

- `extensie/`: de extensie zelf. Fonts en tokens zijn hierin gekopieerd uit `Design/Merk/fonts/` en `Design/System/`, omdat een extensie zelfstandig moet laden.
- `proef-paneel.html` en de twee PNG's: de goedgekeurde proef (poort 2).
- `test/`: de tests en de renders (`test/renders/`).

**Leest uit:** `Design/System/` (core plus internal), `Design/Merk/fonts/`, `.claude/skills/cold-call-prep/` (regels voor vragen).
