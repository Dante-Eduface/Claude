---
name: sso-grid
description: ALLEEN de visuele output-stap. Maakt van een AL INGEVULDE MEDDPICC/SSO deal-kwalificatiegrid een strakke Eduface-styled PNG en hangt die als bijlage onder een note in Close op de juiste lead. Deze skill scoort of kwalificeert de deal NIET zelf, hij rendert alleen een bestaande grid naar een plaat. Wil Dante de deal juist SCOREN, invullen, reviewen of doorlopen (line-by-line coaching, waar staat de deal, is er een stap overgeslagen), gebruik dan de skill meddpicc, NIET deze. Werkt op drie manieren: (1) uit GTM/Accounts/<instelling>/sso-grid.json (format volgens het MEDDICC-boek, 1-10 per element), (2) Dante levert een ingevulde grid aan (screenshot, CSV of tekst) en ik lees het uit, of (3) Dante beschrijft de stand van de deal in gewone taal en ik stel de grid zelf samen. Trigger ALLEEN wanneer Dante een visuele plaat/PNG wil: "maak een SSO grid", "maak een sales grid", "render de grid", "maak er een plaat van", "zet de grid in Close", "hang de grid als bijlage", of een ingevulde grid/scoring matrix aanlevert om te visualiseren. NIET triggeren op "kwalificeer deze deal", "score deze deal", "vul de grid in", "hoe staat deze deal ervoor" (dat is meddpicc).
---

# MEDDPICC / SSO Grid

Zet een deal-kwalificatie om in één heldere plaat. De keten loopt van **Google Drive → PNG → Close**. De **PNG is de deliverable**, en die hoort als **bijlage onder een note op de lead in Close** te belanden. Stop dus niet bij de PNG.

> **Format sinds 11-12-2026: volgens het MEDDICC-boek.** Acht elementen met een confidence score 1-10, Risks als Green/Amber/Red, fasedrempels per Early/Mid/Late. Geen weging, geen totaal op 250, geen win-kans. Definities: `GTM/Knowledge/meddpicc-sso-grid-boek.md`. Plaatregels: `reference.md`. **Lees beide voor je rendert.**

## Drie input-routes

**Route 0 (default): het dealbestand.** De bron is `GTM/Accounts/<instelling>/sso-grid.json`, bijgehouden door de skill `meddpicc`. Het format staat daar onder "Het bestand per deal".

**Route 1: aangeleverde grid.** Dante plakt een screenshot, CSV of tekst. Lees per element de score (1-10) en het bewijs uit en zet het in de JSON.

**Route 2: prompt.** Dante beschrijft de stand van de deal. Stel de JSON zelf samen op basis van die beschrijving + Close. **Laat je scores eerst zien met per element één zin bewijs** voordat je rendert, zodat Dante kan corrigeren. Twijfel tussen twee banden: de lagere.

**Oude grids.** `MEDDPICC SSO.xlsx` in Drive (van Jeroen) en de oude PNG's gebruiken nog 0/2/4/6/8/10 met weging. Niet omrekenen naar 1-10: de oude treden betekenen iets anders dan de banden uit het boek. Scoor zo'n deal opnieuw via `meddpicc`.

**Krijg je maar een deel?** Elementen zonder bewijs krijgen `score: null` en tonen "Niet besproken". Nooit een score verzinnen.

**Ziet de grid er verouderd uit** (bv. Champion op 2 terwijl Close een geteste Champion laat zien), render wat er staat, maar **zeg tegen Dante dat de grid achterloopt** en wat er niet klopt.

## Wat de plaat laat zien

- Per element: band (Aanname / Redelijk begrip / Sterk, bevestigd / Klant drijft het), één zin bewijs, de score op een schaal 1-10, de drempel voor de huidige boekfase, en **Overgeslagen stap** als de score eronder zit.
- Risks met kleur en categorie.
- Onderaan: aantal overgeslagen stappen en aantal rode risico's.

## Salestaal

Anker aan `cro`. Belangrijkste: **we sturen op de uitrol, niet de pilot**, en de **EB is de uitrol-budgethouder**, niet de manager die een pilot kan goedkeuren. Beschrijf Economic Buyer en Metrics dus in uitrol-termen.

## Bouwen

1. Render de HTML uit de JSON met het script, nooit met de hand:
   ```
   python3 .claude/skills/sso-grid/scripts/render_grid.py GTM/Accounts/<instelling>/sso-grid.json
   ```
   Dat zet `sso-grid.html` naast de JSON, op basis van `template.html`, met de drempels en kleuren uit `reference.md`.
2. Render naar PNG:
   ```
   "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu \
     --hide-scrollbars --force-device-scale-factor=2 --window-size=1180,1000 \
     --screenshot="sso-grid-<klant>.png" "sso-grid.html"
   ```
3. **Lees de PNG terug** om te checken dat er niks is afgekapt. Meer risico's = langere plaat; verhoog dan de window-hoogte.
4. Opslaan in `GTM/Accounts/<instelling>/` als `sso-grid-<klant>.png`.

## In Close zetten (laatste stap, altijd doen)

De PNG hoort als **bijlage onder een note** op de juiste lead. De note-titel is **`SSO grid 1`**. Staat er al een `SSO grid 1`, tel dan op: `SSO grid 2`, `SSO grid 3`, enzovoort. Zo blijft de historie van de deal zichtbaar.

1. Zoek de lead: `lead_search` met de instellingsnaam (let op, zoek op de **volledige naam**, niet op de afkorting uit de tab; "RUG" geeft niks, "Groningen" geeft "Rijksuniversiteit Groningen").
2. Check met `find_notes` op die lead of er al een `SSO grid N` staat, en bepaal het volgnummer.
3. Hang de PNG eronder met het script in deze skill-map:

```
CLOSE_API_KEY=$CLOSE_API_KEY python3 .claude/skills/sso-grid/scripts/close_attach.py \
  --lead-id <lead_id> \
  --png GTM/Accounts/<instelling>/sso-grid-<klant>.png \
  --title "SSO grid 1" \
  --note "MEDDPICC/SSO grid <klant>, stand <datum>. Fase <fase> (<boekfase>), <n> overgeslagen stappen, <n> rode risico's."
```

**Waarom een script en niet de MCP:** de Close MCP-server heeft `create_note`, maar dat kent geen `attachments`-veld. Bijlagen kunnen alleen via de REST API (signed S3 upload, dan de note met `attachments[]`). Het script doet die drie stappen.

**Setup, eenmalig:** het script heeft `CLOSE_API_KEY` nodig (Close → Settings → API Keys). Zet die in `.claude/settings.local.json` onder `env`, dan blijft hij lokaal en gaat hij niet mee in git. Ontbreekt de key, maak dan **geen** halve note aan: zeg tegen Dante dat de key mist en lever de PNG aan zodat hij hem zelf kan slepen.

## Niet doen (harde regels, feedback van Dante)

- **Geen "grootste hefbomen"-blok.**
- **Geen sterk/zwak-tekst in de scorebalk.**

Houd het puur: header + meta-chips + de grid + risks + samenvatting + footer. Verder niks. Geen totaalscore of win-kans.

## Done

- [ ] Alle 8 elementen staan erin met score 1-10 (of "Niet besproken") en één zin bewijs.
- [ ] Boekfase klopt met de Eduface-fase (zie §2 van het boekbestand), drempels en overgeslagen stappen kloppen.
- [ ] Risks staan erin met kleur en categorie.
- [ ] PNG teruggelezen, niks afgekapt.
- [ ] Opgeslagen in `GTM/Accounts/<instelling>/`.
- [ ] In Close gezet: note `SSO grid N` op de juiste lead, met de PNG als bijlage.
