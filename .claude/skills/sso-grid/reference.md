# SSO-grid, de regels voor de plaat

_Laatst bijgewerkt: 2026-12-11. Format volgens het MEDDICC-boek, besluit van Dante op 11-12-2026._

De scoredefinities, fase-eisen en fasepoorten staan in `GTM/Knowledge/meddpicc-sso-grid-boek.md`. Dit bestand gaat alleen over hoe de plaat ze laat zien.

## Wat er op de plaat staat

1. **Header**: klant, type, deal value, datum, Eduface-fase en boekfase (Early, Mid, Late).
2. **Acht elementen**, elk met score 1-10, één zin bewijs, de drempel voor de huidige fase, en een vlag **Overgeslagen stap** als de score onder die drempel zit.
3. **Risks**: één regel per risico met kleur (Green, Amber, Red) en categorie.
4. **Samenvatting onderaan**: aantal overgeslagen stappen en aantal rode risico's. **Geen totaal, geen percentage, geen win-kans.** Het boek telt niet op.

## Volgorde van de elementen

Metrics · Economic Buyer · Decision Criteria · Decision Process · Paper Process · Implicate the Pain · Champion · Competition · Risks.

## Kleuren per score

| Score | Band | Kleur | Hex |
|---|---|---|---|
| leeg | niet besproken | grijs | `#b6c3c8` |
| 1-3 | aanname | rood | `#e05a4f` |
| 4-6 | redelijk begrip | oranje | `#e0a43b` |
| 7-10 | sterk of bevestigd | groen | `#1fb98a` |

Risks: red `#e05a4f`, amber `#e0a43b`, green `#1fb98a`.

## Fasedrempels (kopie van §3 in het boekbestand, voor de render)

| Element | Early | Mid | Late |
|---|---|---|---|
| Metrics | 0 | 4 | 7 |
| Economic Buyer | 0 | 4 | 7 |
| Decision Criteria | 0 | 4 | 7 |
| Decision Process | 0 | 4 | 7 |
| Paper Process | 0 | 3 | 4 |
| Implicate the Pain | 0 | 4 | 7 |
| Champion | 0 | 4 | 7 |
| Competition | 0 | 3 | 4 |

Lees dit zo: een deal die in **Mid** zit, moet de drempels van "uit Early" gehaald hebben. Een deal in **Late** die van "uit Mid". Early heeft geen drempel. De drempels zitten ook in `scripts/render_grid.py`; verandert §3 in het boekbestand, pas dan beide aan.
