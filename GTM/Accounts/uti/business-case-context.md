# UTI business case: alle context om in een andere chat verder te gaan

_Opgesteld 2026-12-21, branch `claude/dazzling-clarke-w06plg`. Plak dit bestand in de nieuwe chat. De ruwe datapunten staan in `GTM/Accounts/uti/business-case-datapunten.md` (312 regels, per cijfer een bronlabel)._

## 1. Wat dit is

Dante Torbed (CSM Eduface) maakt een business case voor **Universal Technical Institute (UTI)**, eerst voor het **HVAC-programma**. Het is de eerste van meerdere programma's, "it will go to other programs too". Contact bij UTI voor de cijfers: **Bas Schotsman**, Associate VP Academic Operations. Andere UTI-mensen: Robert Jordan (AVP Instructional Design), Dan Lawson (HVAC Bloomfield), Charlie Rosenbam (Blackboard-beheerder).

Twee leveringen bestaan:

| Wat | Pad | Status |
|---|---|---|
| 4-pager PDF, Letter, Engels, 3 cases in kolommen | `GTM/Accounts/uti/UTI_Business_Case.pdf` | Af, verstuurd |
| Managementversie 6 pagina's, gebouwd met de skill business-case-maken | `Design/Concepts/uti-voorstel/UTI Business Case - management.pdf` | Concept, 1 geel open punt |

Dante wil **geen championversie**: "enkel voor het management".

## 2. De cijfers (alleen Bas' operations-cijfers plus de Eduface-prijs)

Invoer, bron UTI Operations 10 en 13 nov 2026 en de HVAC data export:
- 100 secties per dag, 255 lesdagen, 22 studenten per sectie, **$38 per instructeuruur** (UTI-schatting).
- Nakijktijd 30 tot 60 minuten per sectie per dag, **midden 45 minuten (0,75 uur)**. UTI houdt dit niet bij.
- 59,8% van de secties zit in diensten met twee of drie secties. Eenpersoonsdiensten worden 8 uur betaald, dus daar geen besparing.
- Groei: ongeveer 29 secties per cursusstart (okt 2025) naar ongeveer 98 (okt 2026). Instructeurs met 2 of 3 secties: 14% naar 42%.
- Ingepland per twee-sectiedienst gemiddeld 65 minuten, nodig 90. Drie secties: geen vaste limiet, nodig 135.

Kosten, **vaste basis**: 2.200 studenten × $3 × 12 maanden = **$79.200**. Geen staartje van 3 maanden, niet naar boven afgerond, geen vermelding van de toolkosten.

Drie cases, naast elkaar in kolommen:

| | Low | Expected | High |
|---|---|---|---|
| Wat telt | Alleen nakijken buiten ingeplande tijd (overloop, venster gem. 65 min) | Alle bespaarde tijd in twee- en driesectiediensten | Idem Expected |
| Tijd die de tool weghaalt | 50% | 50% | **70%** |
| Uren gewaardeerd | 3.440 | 5.720 | 8.000 |
| Waarde per jaar | $130.700 | $217.300 | $304.200 |
| Licentie | $79.200 | $79.200 | $79.200 |
| Netto | +$51.500 | +$138.100 | +$225.000 |
| Terug per $1 | $1,65 | $2,74 | $3,84 |
| Aangenomen break-evenminuten | 28 | 47 | 65 |

Nakijktijd nu: **19.130 uur per jaar** (100 × 0,75 × 255). Break-even: ongeveer **2.080 uur per jaar**, ongeveer **17 minuten per dag** per instructeur met twee of drie secties.

**High is "bullish case scenario", geen target.** Low is de oude Expected, Expected is de oude High, High is Expected met 70% in plaats van 50%.

Gevoeligheid (uit de PDF): nakijktijd 30 minuten per sectie geeft Low netto -$70.900. Tool haalt maar 30% weg: Low netto +$42.500. Alleen de helft van de uren in Expected echt gerealiseerd: Expected netto +$29.400. Overwerktarief $57: Low netto +$116.800.

## 3. Besluiten van Dante in deze sessie

1. **Kosten:** $79.200 vast, niet afronden, geen staartje, toolkosten niet noemen.
2. **Drie cases** zoals hierboven, alle drie in kolommen.
3. **Alleen Bas' cijfers**: alle tekstverwijzingen naar eerdere gesprekken eruit. Plan en aannames als losse secties eruit.
4. **Korter, meer tabellen en grafieken** in plaats van tekst.
5. **Geen licentiestaartje of afrondingspunt** ("point 5"): daar krijgt de licentie toch pushback op.
6. **HVAC is alleen het eerste programma.**
7. **45 minuten blijft**: Bas heeft al conservatisme ingebouwd, en Robert dacht dat instructeurs 3 tot 4 uur nakijken. Dus de 30 tot 60 minuten is al laag. Niet terugvallen op de 30.
8. **Saved time is niet saved money, maar blijft in dezelfde kolom.** Herlabel als "freed capacity" (uren vrijgemaakt en gewaardeerd tegen de kosten van een instructeuruur), maar maak het niet makkelijk om de regel weg te schrijven. Er staat een gevoeligheidsrij "Only half of step 4 hours realised".
9. **Management only**, geen championversie.

## 4. De grumpy-Bas-kritiek (rollenspel), kort

Punten die Bas zou maken: (1) bespaarde tijd is geen bespaard geld, tenzij UTI overuren, werving of diensten aanpast, (2) 45 minuten is een gok, (3) licentie en afronding, (4) HVAC is maar één programma, (5) niet getrackt, (6) uitbetalingsregels onbevestigd. Dante besloot niet te bouwen op punt 5 (licentie), HVAC als eerste programma te laten, 45 te houden, en punt 1 te herlabelen (zie besluiten 5 tot 8).

## 5. De skill

Dante bedoelt de skill **`business-case-maken`**. Die staat **alleen op branch `origin/claude/lucid-curie-ycx91e`**, niet op `claude/dazzling-clarke-w06plg`. Een verwante skill bestaat als plugin (`business-case-design:business-case-design`), maar dat is **niet** de skill die Dante bedoelt.

Alle kennis uit de skill (SKILL.md, onderdelen.md, huisstijl.md) staat letterlijk in `GTM/Knowledge/business-case-maken-overdracht.md`. Kern:
- **Kies de onderdelen, werk geen lijst af.** Neem mee wat onderbouwd is, laat weg wat geen invulling heeft, vul nooit op met iets plausibels.
- Altijd Voorstel, Kosten en Vervolgstappen. Vaak Uitdaging, Opbrengst, Privacy, Risicoanalyse. Soms Kwaliteit, Integratie, Ervaring, Koersplan.
- Stel eerst een lijstje onderdelen voor en bouw pas na akkoord. Werk in rondes: concept met gele `todo()`-blokken, dan definitief.
- Huisstijl: hoofdkleur van de klant, kaarten onder elkaar, om en om wit en donker, geen rood/groen/oranje (behalve het gele open punt), 30/17/36/12/11/9 pt.
- Claims alleen uit `Platform/product.md`. Prijzen uit `GTM/Pricing/`.

## 6. De managementversie die nu staat

Vijf pagina's (sinds 22-12-2026 zonder Next steps), Engels, **Letter** (Dante heeft nog niet bevestigd of dit goed is, A4 is de skill-standaard), accent UTI-navy `#101828`:
1. **Proposal**: Eduface-zin (Leiden en Radboud, docent keurt goed), de vraag, 19.130 uur tegenover $79.200.
2. **Challenge**: groei 29 naar 98 secties, 14% naar 42%, ingepland tegenover nodig (65 / 90 / 135 minuten).
3. **Return**: uren-grafiek en de drie cases in kolommen, plus de freed-capacity-noot.
4. **Investment**: $79.200, break-even 17 minuten tegenover 28 / 47 / 65.
5. **Risk**: drie risico's met restrisicometers (mijn eigen inschatting: medium, medium, low to medium).
6. **Next steps**: wat de pilot meet, beslisregel, en een **geel open punt** omdat er geen UTI-afspraken in de agenda staan.

Weggelaten, want geen input: Privacy (UTI is Amerikaans, onze privacykennis is NL/EU, open vragen V1 en V3), Kwaliteit, Integratie, Ervaring, Koersplan.

## 7. Opnieuw bouwen

- Bouwscript: `Design/Concepts/uti-voorstel/bron/bouw.py` (leest cijfers uit `GTM/Accounts/uti/business-case-berekening.xlsx`, gecachte waarden).
- Commando: `python3 -I Design/Concepts/uti-voorstel/bron/bouw.py <werkmap> <uit.pdf>`.
- Vereist: openpyxl, node plus playwright, `pdfunite`, fonts uit `Design/Merk/fonts` in `~/.fonts`.
- `motor/` en `style.css` zijn een kopie uit de skill. `bron/uti.css` legt Letter, UTI-navy en de voet eroverheen.
- De 4-pager wordt gebouwd door `GTM/Accounts/uti/business-case/build.py`. Het Excel-model is gebouwd met een `build_model.py` die **niet bewaard is** (alleen het xlsx bestaat). Wijzigingen in het model zijn dus handwerk in Excel, daarna met LibreOffice opnieuw doorrekenen.

## 8. Open punten en dingen om te checken

- **Letter of A4?** Standaard van de skill is A4, UTI is Amerikaans.
- **Geel blok** op pagina 6: pilotdata en vervolgafspraken ontbreken. De go-live-planning (`go-live-plan.json`, 12 nov) is verouderd: eerste cursus 7 dec, campusdagen 18 tot 20 jan 2027 (tentatief), live in jan 2027.
- **Uitbetaling:** UTI Operations heeft nog niet bevestigd hoe de uren in twee- en driesectiediensten worden betaald. Bepaalt of het geld of capaciteit is.
- **Privacypagina:** alleen toevoegen als Bas of hun IT erom vraagt. Open vragen V1 (Azure-regio), V3 (OCR), V10 (AI Act-risicoprofiel) in `Context/open-vragen.md`.
- **Verloop:** 37% HVAC-instructeurs vertrok vorig jaar (25 van 66), Bas stelt 20% voor planning. Niet in de cijfers, geen bewijs dat nakijklast de oorzaak is.
- De vraag van Dante "nee" bij "welke instelling" is nooit uitgelegd. Aangenomen: UTI.

## 9. Regels voor het werk met Dante

- Nederlands in de chat, bondig, bullets, **geen em-dashes**, geen opsmuk. Documenten naar UTI in het Engels.
- Een Artifact alleen als hij erom vraagt. PDF is de oplevering naar buiten.
- Geen PR's. Alleen pushen naar `claude/dazzling-clarke-w06plg`. Niets verwijderen, verplaatsen naar `Archive/`.
- Besluiten in `Decisions/log.md` (append-only), formaat `[JJJJ-MM-DD] DECISION: ... | REASONING: ... | CONTEXT: ...`.
- Commit-trailers: `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` en `Claude-Session: https://claude.ai/code/session_011t24oRj2MCDktvAE9V6N4t`.
- Volledige chatgeschiedenis van deze sessie: `/root/.claude/projects/-home-user-Claude/1f03f438-3d5e-5a4b-9583-b06acb889cbb.jsonl` (verdwijnt als de container wordt vervangen).

## 10. Update 21-12-2026 (tweede ronde managementversie)

- **Review-gebruik (organisatieniveau bevestigd 22-12-2026, zo met UTI afgesproken):** Risk-pagina heeft de rij "Review depth will differ per instructor". Inhoud: UTI keurt de modelinstructies eenmalig op organisatieniveau goed, instructeurs voeren de checks op de AI-voorstellen uit, sommigen keuren alles goed en anderen nemen een steekproef. Eduface raadt steekproeven niet aan maar verwacht ze. De pilot meet "review time per section". Proposal-pagina zegt alleen "UTI decides how much human review each proposal gets" (product.md: "Institutions choose how much human oversight they want").
- **Universiteiten:** "Leiden University and Radboud University" is vervangen door "universities around the world". Product.md noemt alleen Leiden en Radboud als bouwpartners en NL-klanten, dus "wereldwijd" is een keuze van Dante. Bevestigd 22-12-2026: blijft staan.
- **Investment:** opent met $3,00 per student per maand ("The licence follows the students"), daaronder "In HVAC: $79.200 a year". De uitbreiding naar andere programma's staat er niet expliciet in.
- **Groeikop gecorrigeerd:** niet "doubled" maar "more than tripled". Export van Bas (HVAC Data.xlsx, mail 13 nov): secties per start 29 naar 98 (Export-tab) of 25 naar 97 (Instructor Detail-tab), instructeurs 22 naar 67, instructeurs met 2 of 3 secties 14% naar 42%. De 29 is de conservatieve basis.
