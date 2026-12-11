# Live paneel

_Aangelegd 2026-12-11, kompas per gesprek 2026-12-11._

Chrome-extensie met een zijpaneel tijdens een gesprek op Google Meet, welk gesprek dan ook. Eén scherm naast Meet: de volgende vraag, een kompas met wat er in dit gesprek nog moet gebeuren, eventueel een playback, en jouw script of context met de regel waar je nu zit gemarkeerd.

**Fase:** versie 0.3 (kompas per gesprek, script in het paneel), gebouwd en getest met nagebootste Meet en een nagebootste API. Nog niet op een echt gesprek geprobeerd.

## Hoe het werkt

1. `content.js` leest de live ondertitels van Meet en stuurt ze naar het paneel. Meet heeft hier geen API voor, dus het leest de pagina.
2. `panel.js` stuurt het transcript tot nu toe plus jouw script naar Claude (Haiku 5.5), zodra de ander even stil is of na 10 seconden praten.
3. Claude geeft terug: de volgende vraag, de reden, het citaat, het kompas (de punten van dit gesprek met hun stand), eventueel een playback en de regel in je script waar je zit. Het paneel toont dat.
4. Jouw eigen woorden triggeren geen aanvraag. Het paneel wacht tot de ander iets zegt.

Het transcript blijft in het geheugen van je browser en gaat alleen naar `api.anthropic.com`. Er wordt niets opgeslagen of naar Close geschreven.

## Installeren

1. Haal de branch binnen en open `GTM/sales-coach/live-paneel/extensie/`.
2. Chrome: `chrome://extensions`, zet **Ontwikkelaarsmodus** aan, kies **Load unpacked** en selecteer de map `extensie`.
3. Klik op het icoon van de extensie en kies **Open instellingen**. Vul je Anthropic API-sleutel in en druk op **Test verbinding**. Meer is er niet in te stellen.
4. **Herlaad je Meet-tabblad.** Tabbladen die al open stonden bij de installatie hebben de lezer nog niet.
5. Zet in Meet de ondertitels aan (toets `C`), open het paneel via het icoon en begin.

## Het kompas

Het paneel heeft geen vaste rijen. Claude bepaalt per gesprek wat er te volgen valt, uit je script of context en uit wat er gezegd wordt:

- Staat er in je script een kompas of agenda, dan zijn dat de rijen.
- Is het een PULL-gesprek (Rob Snyder, *The Power of Pull*), dan zijn het Project, Urgent, List of options en Limitations.
- Is het een vervolg- of dealgesprek, dan zijn het de punten die in dit gesprek moeten gebeuren, bijvoorbeeld uit MEDDICC of je agenda.
- Valt er niets te volgen, dan is er geen kompas en toont het paneel niets.

Elke rij is genoeg, nu (hier vraag je nu naar) of nog, met in de woorden van de ander wat je al weet. In de kop van het kompas kan een korte conclusie staan ("Er is PULL", "Budget onbekend"). De playback ("You are trying to ... It has to happen ... You looked at ...", met `…` voor wat je nog niet weet) verschijnt alleen als het gesprek of script erom vraagt, en eindigt met "What did I get wrong?". PULL, MEDDICC en playback staan in de prompt als gereedschap, niet als standaard.

## Je script

Een script of context is optioneel en mag elke vorm hebben, ook alleen een korte briefing zonder script. Een script kan zo zijn: delen, vragen met varianten (kies er één), vertakkingen ("als hij dit zegt"), aanwijzingen ([Stil zijn], [Speel terug]), een PULL-kompas, achtergrond over de ander bovenaan. Claude leest het zoals een mens, het paneel leest niets zelf uit. Een briefing die ik voor je schrijf begint met het woord "Briefing", dan herkent het paneel hem ook zonder script.

- Kopieer het script (uit Claude, Drive of waar het staat). Het paneel biedt het zelf aan zodra het op je klembord staat ("Script op je klembord: ... Gebruik"). Anders: **Plak script**.
- Het script staat in het paneel, met de regel waar het gesprek nu zit gemarkeerd. Zo heb je twee vensters nodig, Meet en het paneel.
- Het script geldt voor dit gesprek en blijft in de sessie van de browser. Zonder script of context leidt het paneel uit het gesprek af wat er speelt.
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
- Of Haiku 5.5 uit een gesprek zelf het juiste kompas kiest (PULL of iets anders) en 'geen PULL' goed herkent, is niet getest. Met een goede briefing is dat minder nodig.
- Meet-ondertitels kunnen namen en vaktermen verkeerd horen. De ondertitels in je gesprekstaal moeten aanstaan.
- De Inter-lettertypen in de merkmap bevatten alleen Regular. De vetgedrukte regels komen van Inter op je systeem, anders maakt Chrome ze zelf vetter.
- Geen icoon: Chrome toont een standaardicoon met de eerste letter.

## Updaten

De extensie hoeft niet bij elk gesprek te veranderen. Wat per gesprek anders is (script, context, kompas) komt uit je briefing. Pas bij een codewijziging komt er een nieuwe versie.

- Pak de zip altijd uit in dezelfde vaste map (bijvoorbeeld `Eduface paneel`), overschrijf de bestanden en klik in `chrome://extensions` op het vernieuwicoon van de extensie. Niets opnieuw installeren. Het versienummer staat in de instellingen.
- Automatisch bijwerken kan alleen via de Chrome Web Store (als niet-vermelde extensie, eenmalig een ontwikkelaarsaccount). Nog niet gedaan.

## Bestanden

- `extensie/`: de extensie zelf. Fonts en tokens zijn hierin gekopieerd uit `Design/Merk/fonts/` en `Design/System/`, omdat een extensie zelfstandig moet laden.
- `proef-paneel.html` en de twee PNG's: de goedgekeurde proef (poort 2).
- `test/`: de tests en de renders (`test/renders/`).

**Leest uit:** `Design/System/` (core plus internal), `Design/Merk/fonts/`, `.claude/skills/cold-call-prep/` (regels voor vragen), PULL uit de skill `ai-rob`.
