# Open vragen

_Aangelegd 19-09-2026, bijgewerkt 14-12-2026 (W6 t/m W8 erbij voor de minimale dealwaarde)._

De enige plek waar openstaande vragen aan Dante staan. Een vraag die hier staat is een vraag die ik **niet zelf mag invullen**.

## Hoe deze lijst werkt

- Kom ik iets tegen dat ik niet zeker weet, dan komt het hier te staan met de datum. Niet raden, niet "waarschijnlijk".
- **In de chat** stel ik er hoogstens twee of drie per keer, en alleen als het gesprek er toch al over gaat.
- **In dit bestand mag de hele lijst staan.** Dante beantwoordt ze het liefst in één keer door hier te schrijven. Ik verwerk de antwoorden daarna naar het juiste contextbestand en haal de vraag uit de lijst.
- Blijft een vraag langer dan 90 dagen liggen, dan stel ik hem opnieuw of stel ik voor hem te schrappen.
- De werkwijze eromheen staat in `.claude/rules/context-onderhoud.md`.

## Open

**Vragen over sport, eten en gewicht (F-nummers) staan sinds 13-12-2026 in het coach-doc**, onder Open vragen: https://claude.ai/artifact/5YCLPGam1ZwzS5rfRhKmpK. Dante beantwoordt ze daar.

| # | Vraag | Waarom het uitmaakt | Sinds |
|---|---|---|---|
| A5 | **Wordt de leidende maat "geboekte eerste gesprekken per week", vijf stuks?** Uren deep work blijven dan het scorebord, de gesprekken worden de knop waar je op stuurt. | Uren zijn beinvloedbaar maar matig voorspellend: je kunt 28 uur aan het verkeerde werk besteden. Zie `Context/deep-work.md`. | 19-09-2026 |
| W4 | Wanneer komt de NPS-meting op Enterprise er? | Tot die er is staat het doel in `current-priorities.md` als niet stuurbaar. Dante weet het nog niet. | 19-09-2026 |
| W5 | Na twee weken deep work: welk weektarget zetten we vast? | Het schema staat op 28 uur. De eerste twee weken zijn een nulmeting. | Vanaf 03-10-2026 |
| W6 | **Wat kost Eduface per nagekeken opdracht?** Azure-compute plus Google OCR, gedeeld door het aantal verwerkte opdrachten. Menno of Samuel kan dit uit de factuur en de logs halen. | Bepaalt de variabele marge per student en dus of 3 per student per maand genoeg overhoudt. Zie de berekening van 14-12-2026. | 14-12-2026 |
| W7 | Hoeveel opdrachten levert een gemiddelde student per jaar in bij een klant? | Kosten per student = opdrachten per student x kosten per opdracht. Zonder dit getal is de marge niet uit te rekenen. | 14-12-2026 |
| W8 | Hoeveel uur kost een enterprise-deal ons van eerste gesprek tot go-live (sales, privacy en DPA, LMS-koppeling, onboarding), en tegen welk uurtarief rekenen we dat? | Dit is de vaste kost per deal en bepaalt de ondergrens van de ARR. Het uurtarief is een keuze van Dante of Jeroen, geen feit dat ik kan opzoeken. | 14-12-2026 |
| G15 | De actuele standen van je potjes. Je levert hier een nieuw bestand voor. | `Context/financien.md` noemt bewust geen bedragen tot dat er is. | 19-09-2026 |
| V1 | **Welke Azure-regio('s)?** De DPA zegt "Nederland + EU" en elders "gehost in Nederland". | Een instelling vraagt dit als eerste. Tot het bevestigd is zeggen we alleen "EU". | 02-10-2026 |
| V3 | **`Platform/product.md` zegt "Studentdata gaat nooit naar externe AI-aanbieders".** Google Cloud OCR verwerkt wel studentdocumenten (in de EU, bevestigd). Blijft die zin staan, en telt OCR als "AI-aanbieder"? | Een instelling leest beide en ziet het verschil. | 02-10-2026 |
| V7 | Wie is plaatsvervanger voor Jeroen bij een datalek, met 48 uur als termijn? | Eén contactpersoon is een risico op een gemiste termijn. | 02-10-2026 |
| V8 | Wat staat er precies bij Railway ("interne metadata, tijdelijke verwerkingsgegevens")? Zit er studentdata of een identificeerbare gebruiker in? | Bepaalt of Railway een volwaardige subverwerker is. | 02-10-2026 |
| V9 | Hoe lang blijven back-ups bewaard nadat een opdracht is verwijderd? | "Verwijderd op verzoek" moet ook voor back-ups kloppen. | 02-10-2026 |
| V10 | **Risicoprofiel onder de AI Act, per gebruik.** Voorstel: formatieve feedback zonder scores = laag (onderbouwing onder art. 6 lid 3 vastleggen), summatief scoren = hoog (bijlage III, leerresultaten beoordelen). Bevestig je dat, en wat is de situatie bij de RBS? | Een instelling vraagt het letterlijk (RBS-vragenlijst). "Geen scores" alleen is geen vrijbrief, bijlage III noemt ook leerresultaten die het leerproces sturen. | 02-10-2026 |
| V11 | Werkt alles in de browser zonder lokale installatie, kunnen functies per instelling aan en uit, wat moet een instelling technisch inrichten (LMS-koppeling, SSO, accountbeheer), en kunnen studenten zelf verwijderen? | Staat geel in `GTM/Knowledge/privacy-vragenlijsten/antwoorden-privacy-it-vragen-2026-10-02.docx`. | 02-10-2026 |
| V12 | Continuïteit van het bedrijf zelf (financiering, team, exit- of escrowregeling) en het aantal getekende verwerkersovereenkomsten met Nederlandse instellingen. | Zelfde vragenlijst, vraag 9 en 12. | 02-10-2026 |

## Later, geen vraag maar een richting

Dante wil op termijn **losse vensters** voor een paar onderdelen van zijn leven, en daar dieper in duiken dan nu:

- geld
- fitness
- koken
- gym, apart van fitness

Zijn eigen woorden op 19-09-2026: *"ik wil wel langzaam tot dat punt komen, ik denk dat we nu heel erg aan het optimaliseren zijn."* Dus niet nu beginnen. Wel oppakken zodra hij erover begint, en dan één onderdeel tegelijk.

Onduidelijk is nog wat het verschil is tussen "fitness" en "gym" in zijn hoofd. Vragen zodra dit aan de beurt is, niet nu.

## Beantwoord en verwerkt

Blijft staan zodat zichtbaar is wat er al gevraagd is. Alles hieronder is op 19-09-2026 beantwoord.

| Vraag | Antwoord | Waar het nu staat |
|---|---|---|
| Azure en Google Cloud, EU-only? (V2) | Microsoft, Google en Railway werken voor Eduface alleen met EU-infrastructuur. Uitspraak over wat Amerikaans recht daarvoor betekent is er niet. | `.claude/skills/privacy-it/platform-privacykennis.md` |
| Wordt er getraind op studentdata? (V3, deels) | Nee, nooit. | `.claude/skills/privacy-it/platform-privacykennis.md` |
| Bevat feedback persoonsgegevens? (V4) | Het model zet er geen in. Zet een docent er zelf een persoonsgegeven in, dan staat het er wel. | `.claude/skills/privacy-it/platform-privacykennis.md` |
| Waar geldt de 8 jaar voor? (V5) | Voor alles, tenzij de opdracht in Eduface wordt verwijderd, dan verwijdert Eduface hem ook. | `.claude/skills/privacy-it/platform-privacykennis.md` |
| Is de privacykennis voor de UK? (V6) | Niet specifiek. Het is brede privacykennis over het platform, niet de DPA zelf. | `.claude/skills/privacy-it/SKILL.md` |
| Hoe ziet je werkdag eruit sinds je CSM bent? | De functiewissel veranderde niets, alleen de titel op LinkedIn. Een dag gaat mis als hij ongezond begint te eten. Over een slechte week heeft hij nog niet nagedacht. | `Context/me.md` |
| Wat is Tjarko Kwee's rol? | Sales adviseur en angel investor in Eduface. | `Context/eduface.md` |
| Wanneer moeten de 20 salesprocessen gestart zijn? | Maandelijks 20, doorlopend, geen einddatum. | `Context/current-priorities.md` |
| Wat telt als gestart salesproces, en hoe tel ik dat in Close? | Niet uit Close halen. Vraag het gewoon aan Dante, hij vult het zelf in. | `Context/current-priorities.md` |
| NPS boven 50, van wie? | Alleen de Enterprise-versie, niet PLG. | `Context/eduface.md` |
| Hoe meten we die NPS? | Nu niet. Er is geen meting, dus er valt nog niet op te sturen. | `Context/current-priorities.md` |
| De LinkedIn-ads in de skills-backlog? | Eruit. Doet hij niet meer. | `CLAUDE.md` |
| Je 5- en 10-jaarsambities? | Bewust geen lange-termijndoelen meer. Eén prioriteit, het hele jaar. | `Context/me.md` |
| Is Eduface een thuis of een leerplek? | Een thuis. Hij blijft. | `Context/personal.md` |
| Het salarismoment van september, pad naar CRO? | Weg. Wil er niet over nadenken of praten. Niet opnieuw opbrengen. | geschrapt |
| Heb je een startup-idee? Route naar oprichter? | Nee en niet relevant. Focus is Eduface. | `Context/personal.md` |
| Content, wanneer en in welke vorm? | Geen prioriteit. | `Context/personal.md` |
| Spaans? | Geen prioriteit. | `Context/personal.md` |
| Blijft het bij 4x gym? | Ja, di, do, za, zo. Geen competitieve sport erbij. | `Context/personal.md` |
| Is Blockbook B.V. de loonentiteit van Eduface? | Ja, dat is de juridische naam. | `Context/eduface.md` |
| Is 2.118 netto, en wat is bruto? | Wat op de rekening komt is netto. Nu ongeveer 2.000 per maand. | `Context/financien.md` |
| De 950 euro van je vader? | Was voor het boeken van Curaçao. Terugbetalen zodra het salaris binnen is. | `Context/financien.md` |
| De vijfde rekening? | Archiefrekening, geen bestemming. | `Context/financien.md` |
| Worden je reiskosten vergoed? | Nee. Hij is er zelf mee bezig om ze omlaag te krijgen. | `Context/financien.md` |
| Staat Curaçao vast? | Ja, geboekt, 26-01-2027. | `Context/financien.md` |
| Uit huis, waarheen? | Waarschijnlijk Utrecht of Rotterdam. | `Context/financien.md` |
| Is 10.000 euro vermogen nog het doel? | Ja. | `Context/financien.md` |
| Doe je de 55/35/10-verdeling echt? | Ja, met de hand op salarisdag. | `Context/financien.md` |
| Heb je Trade Republic al? | Ja. | `Context/financien.md` |
| Komt er nog een InBody? | Nee. Achterhaald op 12-12-2026: tracking (wegen, eten, vetpercentage) is weer gewenst. Geen gewichtdoel blijft. | coach-doc |
| Mogen de calorieën omlaag? | Ja. Herrekend naar 2.800. | `Personal/fitness/calorieen.md` |
| Gym ma/wo/vr/zo of di/do/za/zo? | Di, do, za, zo. De agenda klopt, het oude schema niet. | `Context/personal.md` |
| Klopt het dat je di en do eerder stopt met werken voor de gym? | Ja, bewust. | `Context/personal.md` |
| Gewichtdoel 92 tot 96 kg? | Geen gewichtdoel. Hij wil gewoon groter worden. | `Context/personal.md` |
| Waarom staat Jeroen's naam op je voedingsdocument? | Kladartefact, ze werken in hetzelfde document. De cijfers zijn van Dante. | `Context/personal.md` |
| Trainingsbestanden in de repo? | Ja. | `Personal/fitness/schema/` |
| Moet er een trainingsapp gebouwd worden? | Nee. | `Context/personal.md` |
| Twee tegenstrijdige inkomens (920 en 2.118)? | Achterhaald. Nu ongeveer 2.000 netto. | `Context/financien.md` |
| Hoeveel zet je automatisch opzij? | Niets automatisch, hij doet het met de hand. | `Context/financien.md` |
| Verhuis je zelf naar Utrecht? | Nog niet. Kantoor is verhuisd, hij woont in Leiden. | `Context/me.md` |
| Stop je met American football? | Gestopt. | `Context/personal.md` |
| De relatievragen. | Geschrapt op zijn verzoek. Niet meer opbrengen. | geschrapt |
| Heb je een rustdag nodig bij 7 dagen deep work? | Nee, mits de dagelijkse grens en het afsluitritueel echt zijn. Newport schrijft geen rustdag voor, wel een harde eindtijd. | `Context/deep-work.md` |
| De trein tegen blok 1? | Opgelost. Hij pakt nu de trein van 05:53 en staat om 05:00 op. | `Context/deep-work.md` |
| Geen afspraken voor 12:00 in Calendly? | Nee. Een geboekte meeting wint van een blok, Calendly blijft open. | `Context/deep-work.md` |
| Zijn de weekendblokken al bezet? | Opgelost. Gym dashboard is eruit, week plannen en LinkedIn staan nu in blok 1. | `Context/deep-work.md` |
| LinkedIn-post elke zondag, terwijl content geen prioriteit is? | Die is wel prioriteit. Het is een Eduface-taak en hoort bij het SHIFT-project. | `Context/current-priorities.md` |
| Waar staat de productpagina? | Gebruik `Platform/product.md` voor productclaims. Dat is de bron. | `Context/eduface.md` |
| Ga je wekelijks wegen? | Achterhaald: sinds 12-12-2026 dagelijks. | coach-doc |
| Draag je nog een WHOOP? | Gestopt. Geen herstel- of slaapdata meer. | `Context/personal.md` |
| Wat doe je in het pauze-uur? | Gecorrigeerd op 20-09-2026: helemaal leeg. Eten en lopen, geen scherm. Shallow werk gaat naar de middag, want dat is werktijd en geen pauze. | `Context/deep-work.md` |
| "Hulp voor het huis" en de oude uitgaven? | Geschrapt. Kijk vooruit, niet naar het verleden. De situatie is anders. | geschrapt |
| Wat wisselt er per week in het menu, en hoe geef je feedback? (F4, 12-12-2026) | Vooral het avondeten. Lunch mag wisselen over een klein aantal gerechten. Feedback per avondeten: "herhalen" of "schrappen". | `Context/personal.md` |
| Voorraad: waar leeft die? (F7, 12-12-2026) | In een Claude Sheet, omdat dat het makkelijkst is om boodschappen in te zetten. | `Context/personal.md` |
| Voorraad: hoe nauwkeurig? (F8, 12-12-2026) | Alles in huis, ook kast, kruiden en blikken. Zowel grammen als "ongeveer een halve zak" mag. | `Context/personal.md` |
| Voorraad: hoe geef je door dat je iets gemaakt hebt? (F9, 12-12-2026) | Hij geeft alleen afwijkingen door. Ik ga ervan uit dat hij het menu volgt en boek zelf af. | `Context/personal.md` |
| Welke cut? (F11, 12-12-2026) | Middel: 2.200 kcal, 190 g eiwit, 65 g vet, 215 g koolhydraten, tot Curaçao (26-01-2027). | `Context/personal.md` |
| Welke maaltijden zijn de twee gerechten? (F12, deels, 12-12-2026) | Lunch en avondeten. Ontbijt en tussendoortjes vast. | `Context/personal.md` |
| Financiele controle op zaterdag, hoe laat? (A6, 13-12-2026) | Kijk in Todoist, daar staat het moment ("Financieel controle", op 13-12: za 14:00). | Todoist, project Agenda |
| Schoonmaken verhuizen? (A7, 13-12-2026) | Kijk in Todoist ("Schoon maken", op 13-12: za 19:00). | Todoist, project Agenda |
| Heenreis schrijven in plaats van lezen? (A8, 13-12-2026) | Al gedaan, staat in Todoist ("🚆 & 📝", ma en wo 06:14). | Todoist, project Agenda |
| Waar landt het schrijven? (A9, 13-12-2026) | In zijn handgeschreven boekje. | hier |
| Vaardigheid van dit jaar? (P11, 13-12-2026) | Te specifiek, geschrapt. Hij heeft er niet per se een. | geschrapt |
| Welke Lower-sessie op welke dag? (F5, 13-12-2026) | Maakt niet uit, Strong laat zien wat hij trainde. | coach-doc |
| Eten bijhouden? (F3, 13-12-2026) | In een eigen chat Food tracking, met foto's. Het menu is de basis. | coach-doc |
| Na de gym klaar met eten om 20:00? (F6, 13-12-2026) | 20:00 klopt als harde grens, de maaltijdtijden ervoor zijn flexibel. | coach-doc |
| Twee gerechten meerdere weken? (F12, 13-12-2026) | Nee, elke week nieuwe gerechten. | Koken-chat |
