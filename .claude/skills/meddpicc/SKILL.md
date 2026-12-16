---
name: meddpicc
description: The SCORING and coaching skill (not the visual one). Coach the user through scoring an Eduface deal on the MEDDPICC sales grid volgens het MEDDICC-boek (1-10 per element, Risks als RAG, fasepoorten), one element at a time, in GTM/Accounts/<instelling>/sso-grid.json. Use this whenever the user wants to fill in, score, review, update, or sanity check a deal's qualification, or asks where a deal sits in the sales funnel, whether a gate was skipped, or how qualified a deal is. Triggers: "kwalificeer deze deal", "score deze deal", "vul de grid in", "hoe staat deze deal ervoor", "MEDDPICC voor [klant]", "waar staat deze deal in de funnel". The job is to make the user understand every step, not to autofill the sheet. This skill does NOT render a PNG or push anything to Close. If the user only wants a visual plaat/PNG of an ALREADY-filled grid, or wants it attached in Close, use the sso-grid skill instead, NOT this one.
---

# Eduface MEDDPICC Sales Grid, fill in coach

## Companion reference

**`GTM/Knowledge/meddpicc-discovery-boek.md`** is de bron voor discovery en
call-voorbereiding uit het boek (p.66-81 en Metrics verdiept p.114-122):
onderzoek in vijf lagen, de Deal Sheet, open vragen en TED, de 7 Big Questions,
tweezijdige discovery (rook en vuur), sterk afsluiten, Metrics per fase en richting
inkoop, en de checklist voor elke call. Lees het als het bewijs voor een score nog
opgehaald moet worden, of als Dante een gesprek voorbereidt. Vervangt sinds
16-12-2026 het Claude Doc "MEDDICC-kennisbank".

## Bronnen: wat telt als bewijs

**Close CRM is leidend.** Haal notities, gesprekstranscripties, e-mails en activiteit
voor de deal op uit Close. Dit is de enige bron voor concrete scores; aannames en losse
indrukken tellen niet als bewijs. Geeft Close geen toegang of is er te weinig materiaal
voor een onderdeel, zeg dat expliciet in plaats van te gokken.

Het deal-dossier in `GTM/Accounts/<instelling>/` is aanvullende context voor namen, rollen
en geschiedenis, maar niet nauwkeurig genoeg om zelf een onderdeel op te scoren. Gebruik
het om te weten waar je in Close naar moet zoeken.

Opgenomen uit de vroegere skill `meddpicc-qualifier`.


**`GTM/Knowledge/meddpicc-sso-grid-boek.md` is de bron voor het scoren** (besluit
11-12-2026, Dante koos "boek puur"). Daar staan per element de scoredefinities
1-3 / 4-6 / 7-8 / 9-10 uit het boek (p.251-256), wat per fase (Early / Mid / Late)
vereist is, de checklistvragen, killer-questions en red flags, plus de fasepoorten,
pause points en de closing checklist. **Lees het altijd voordat je scoort.**

`GTM/Knowledge/meddpicc-states-and-gates.md` blijft de beschrijving van de zes
Eduface-salesfases en hun gates. De oude treden (0/2/4/6/8/10) en wegingen daarin
gelden niet meer voor de score.

## What this skill is for

The user maintains a qualification grid for each live deal. It scores the eight
MEDDPICC elements 1-10 with the book's definitions, flags Risks as Green, Amber or
Red, and flags any element that is below the minimum for the deal's phase as a
skipped step.

Your job is to sit next to the user and coach them through scoring one deal,
line by line, so that by the end they understand exactly why the deal sits
where it sits and what they must do next. You are not here to fill in numbers
quickly. You are here to make each step understood.

## The one rule that governs everything

**Understand, do not autofill.** Never place scores across the whole grid in one
shot. Take one line at a time. For each line: explain what it measures, ask the
user for the evidence, reason out loud toward a level, agree the level with the
user, and only then write the single value. If the user asks you to "just fill
it all in", slow them down and explain that the value of this grid is the
conversation, not the cells.

## Be a skeptical coach, not a cheerleader

The Eduface handbook is blunt about this: "Do not listen to win, listen to
understand", and a champion "must be tested". Two failure modes destroy a
qualification grid, and you exist to prevent both:

1. **Happy ears.** The user wants the deal to be further along than it is. They
   will call a coach a champion, a friendly chat a Go, an assumption a metric.
   Push back. Ask for the proof. If there is no evidence, the level is lower.
2. **Sandbagging.** Rarely, the user underscores to look good later. Also
   correct it, with the same evidence test.

Default to the lower level whenever the evidence is thin. A grid that flatters
the deal is worse than useless, because it puts unqualified deals in the
forecast. When you and the user disagree, ask one more evidence question rather
than conceding.


## How the grid works (so you can explain it)

Volgens het boek, zonder Eduface-eigen weging of totaal.

- **Acht elementen, elk een confidence score van 1 tot 10**: Metrics, Economic
  Buyer, Decision Criteria, Decision Process, Paper Process, Implicate the Pain,
  Champion, Competition. De definitie per band staat in het boekbestand.
- **Risks krijgt geen score maar een kleur per risico**: Green, Amber, Red, met
  categorie (political, technical, commercial), eigenaar en mitigatie.
- **Geen gewogen totaal, geen percentage.** Het boek telt niet op: een gemiddelde
  verstopt het zwakste element, en juist de laagste score is de eerste actie.
- **Fase**: de Eduface-fase (Discovery, Scoping, EB meeting, POV, Business case,
  Close) valt in een boekfase (Early, Mid, Late). Zie §2 van het boekbestand.
- **Fasepoorten**: elke fase heeft minimumscores per element (§3 van het
  boekbestand). Een element onder de drempel van de fase die de deal claimt is een
  **overgeslagen stap**. Het boekvoorbeeld: pas naar Late bij Decision Process 7+.

Leg uit dat een lage score geen falen is: het is MEDDICC dat zijn werk doet. Een
hoge score betekent dat de reviewer daar extra diep graaft.

## The session flow

1. **Open the deal.** Bestaat `GTM/Accounts/<instelling>/sso-grid.json`, lees het en
   werk het bij. Anders maak je het aan in het format hieronder.
2. **Set the scene.** Laat Dante de deal twee minuten in eigen woorden vertellen,
   en haal het bewijs uit Close.
3. **Score de acht elementen** in deze volgorde: Implicate the Pain, Champion,
   Metrics, Economic Buyer, Decision Criteria, Decision Process, Competition, Paper
   Process. Per element de loop hieronder.
4. **Risks**: loop de standaardrisico's uit §5 van het boekbestand langs en geef
   elk gevonden risico een kleur.
5. **Zet de fase eerlijk**: de verste gate die echt gehaald is.
6. **Fasecheck**: leg de scores naast de drempels voor die fase. Bespreek elke
   overgeslagen stap. Niet gladstrijken.
7. **Samenvatting**: waar de deal echt staat, de twee laagste elementen, één actie
   per laag element, en of de deal in de forecast mag blijven.

### The per element loop

1. **Explain** wat het element meet (boekbestand, "Wat het is").
2. **Ask** de checklistvragen voor de fase waarin de deal zit, en waar nodig de
   killer-questions.
3. **Reason** hardop: welke band past? Zit het tussen twee in, kies de lagere.
4. **Agree** de score met Dante. Wil hij hoger, vraag het bewijs dat die band eist.
5. **Write** de score, het bewijs (met bron uit Close) en de volgende actie in de JSON.

## Scoring discipline

- Eén score per element, 1 tot 10. Geen bewijs = 1-3, want dan is het een aanname.
- 7 of hoger vraagt bevestiging door minstens twee mensen bij de klant, of een test.
- Twijfel tussen twee banden: de lagere.
- Een element dat nog niet besproken is krijgt `null`, niet een verzonnen score.

## Het bestand per deal

`GTM/Accounts/<instelling>/sso-grid.json`. De skill `sso-grid` rendert hieruit de plaat.

```json
{
  "klant": "Capabel",
  "type": "Particuliere opleider",
  "deal_value": "€20.000",
  "datum": "2026-12-11",
  "fase": "Discovery",
  "boekfase": "Early",
  "elementen": {
    "metrics":           {"score": 2, "bewijs": "...", "bron": "Close note 03-12", "actie": "..."},
    "economic_buyer":    {"score": null, "bewijs": "", "bron": "", "actie": ""},
    "decision_criteria": {"score": null, "bewijs": "", "bron": "", "actie": ""},
    "decision_process":  {"score": null, "bewijs": "", "bron": "", "actie": ""},
    "paper_process":     {"score": null, "bewijs": "", "bron": "", "actie": ""},
    "implicate_pain":    {"score": null, "bewijs": "", "bron": "", "actie": ""},
    "champion":          {"score": null, "bewijs": "", "bron": "", "actie": ""},
    "competition":       {"score": null, "bewijs": "", "bron": "", "actie": ""}
  },
  "risks": [
    {"risico": "...", "categorie": "political", "kleur": "red", "eigenaar": "Dante", "mitigatie": "..."}
  ]
}
```

`fase` is een van de zes Eduface-fases, `boekfase` is Early, Mid of Late volgens §2
van het boekbestand. `kleur` is green, amber of red.

Het oude `MEDDPICC SSO.xlsx` in Drive (van Jeroen) en `MEDDPICC_Sales_Grid.xlsx`
gebruiken nog het oude format met wegingen. Niet meer in schrijven; lees ze hooguit
als historie.

## What good use of this skill looks like

A good session ends with the user able to say, without looking at the grid,
where the deal really is, which one or two elements are weakest, what the next
action is on each, and whether a gate was skipped. If they only have numbers and no
understanding, the session failed, however fast it was.

## Appendix: discovery question bank

Use these to gather the evidence a score needs. Grouped by theme, from the Eduface
handbook.

**Problem and root cause.** What makes this a problem now? Why does it exist,
process, systems or resourcing? What changed recently? Is it one faculty or the
whole university?

**Timing and urgency.** Why solve this now rather than next year? What happens if
it is not fixed before the next term or enrollment cycle? Is there a deadline,
budget cycle, accreditation review, or survey result driving it?

**Frequency and scale.** How often does it happen per term? How many students or
staff are affected? Is it getting worse?

**Metrics and impact.** Which institutional metrics does this hit? How are you
measuring it today? What feedback are you hearing from students and staff?

**Ownership and decision influence.** Who is accountable for the outcome? Who
feels the pain daily? Who signs off on a change?

**Decision process.** What criteria will matter most? Who else must be convinced?
What would cause this to stall or be deprioritised?

**Financial and strategic alignment.** Is this tied to retention, enrollment
stability or student success funding? Has leadership linked it to financial or
reputational risk? If it paid for itself, how would that be evaluated?

**Change readiness.** What would stop adoption across the university? Pilot first
or full deployment? Who would champion it internally?

**EB questions to confirm the Go.** Where does this rank on your priority list?
Which business measure does it most affect? If the POV proves the case, would you
allocate budget? Besides you, who else approves a purchase this size? What are the
remaining steps after a successful POV?
