# Metrics, uitgewerkt voor Eduface-deals

_Laatst bijgewerkt: 2026-12-10._

Bron: MEDDICC van Andy Whyte, hoofdstuk Metrics (p.114-122), Dante's markeringen in de projectkennisbank, plus wat we zelf al hebben vastgelegd in `meddpicc-states-and-gates.md`, `sales-handbook-v1.md` en de echte deals (Bath Spa, RUG, UTI, CMI). Productclaims komen uit `Platform/product.md`, prijs uit `GTM/Pricing/prijsmodel-psu-26-27.md`.

Dit is geen samenvatting van het boek, die staat al in de kennisbank. Dit is wat je ermee doet in een deal.

---

## 1. Waar het om draait

- **Metrics = hoe groot het probleem is, in hún getallen, en hoe zij succes gaan meten.** Niet onze ROI-slide.
- **"Small problems receive big discounts, big problems receive small discounts."** Is het probleem klein in hun ogen, dan onderhandelt procurement je prijs kapot. Metrics maken het probleem groot.
- **De koper ergert zich nooit aan Metrics.** Je mag er meedogenloos in zijn. Vragen naar hun cijfers voelt voor hen als serieus genomen worden, niet als verkopen.
- **Twee soorten, altijd allebei:**
  - **M1** = wat we bij anderen bewezen hebben (proof points).
  - **M2** = wat déze instelling wil verbeteren: wat, hoeveel waard, en wie erom geeft.
- **De champion moet M1 en M2 kunnen navertellen** aan de Economic Buyer zonder ons erbij. Kan ze dat niet, dan heb je geen Metrics, dan heb jij Metrics.

---

## 2. M1: onze proof points, en wat je er wel en niet mee zegt

Wat je mag noemen (staat in `Platform/product.md`):

| Proof point | Hoe je het zegt | Let op |
|---|---|---|
| Bath Spa-pilot, juni 2026 | 435 inzendingen, 6 vakken, 13 nakijkers. Het cijfervoorstel zat gemiddeld ongeveer 6 punten van de docent af (94%), bij docenten die het model afstemden ongeveer 2 punten (98%). | Eén instelling. Noem het sectorvalidatie, niet bewijs voor hún vak. Het is geen overeenstemmingspercentage. |
| Reviewtijd | 2 tot 3 minuten per inzending om het voorstel te checken en af te tekenen (Bath Spa). | Zet het altijd naast hún huidige minuten per inzending, anders zegt het niets. |
| De 98% | "Het wordt beter naarmate de docent het afstemt. De docent stuurt." | Dit is het sterkste deel, niet het gemiddelde. |
| Betaalde klanten | Hogeschool Rotterdam (lerarenopleiding), De Haagse Hogeschool, Tilburg University, Radboud Universiteit. | Nooit een opleiding noemen waar het niet draait. TIO en ICM nooit noemen. |

**Het gat, en dat is jouw werk als CSM:** we hebben geen gekwantificeerde resultaten bij betalende klanten. Geen "Hogeschool Rotterdam bespaarde X uur" of "doorlooptijd ging van Y naar Z dagen". Het boek zegt het letterlijk: resultaten na de deal worden de geloofwaardigste referenties. Zie §10.

**Storytelling, zo vertel je een M1.** Feiten worden 20 keer beter onthouden in een verhaal. Dus niet "94% accuraatheid", maar:

> "Bij Bath Spa keken 13 docenten 435 opdrachten na met het model ernaast. Gemiddeld zat het voorstel zo'n 6 punten van hun eigen cijfer. Maar de docenten die er een middag in staken om het af te stemmen, zaten op 2 punten. En ze waren 2 tot 3 minuten per opdracht kwijt aan checken en aftekenen."

Kies het verhaal dat het dichtst bij hun businessmodel ligt. Een UK-universiteit hoort Bath Spa, een Nederlandse hogeschool een NL-klant, met de alma-mater-toets uit `product.md`.

---

## 3. M2: wat de instelling wil verbeteren, per stakeholder

Metrics moeten voor **elke** stakeholder te snappen zijn, in hún taal. De technische koper wil het hoe, de Economic Buyer het waarom.

| Wie | Waar die op stuurt | Metric in hun taal | Vraag die het oplevert |
|---|---|---|---|
| **Economic Buyer** (DVC, PVC Education, rector, CvB, CFO) | Instroom en doorstroom, financiële gezondheid, risico | Uitval of continuation, NSS-score op Assessment and Feedback, TEF, personeelskosten, compliance-risico rond AI | "Which institutional measure would this move that you report on to the board?" |
| **Champion** (onderwijsdirecteur, Head of Learning & Teaching, Academic Developer) | Kwaliteit en werkdruk van het team | Doorlooptijd van feedback, consistentie tussen nakijkers, nakijkuren per docent | "How many working days does feedback take today, and what does your policy say?" |
| **Docent / module leader** | Avonden en weekenden | Minuten per inzending, aantal inzendingen per cyclus | "How long does one submission take you, start to finish?" |
| **Examencommissie / kwaliteitszorg** | Betrouwbaarheid en verantwoording | Afwijking tussen beoordelaars, aantal herbeoordelingen en bezwaren | "How often do second markers disagree, and what happens then?" |
| **IT / technische koper** | Het hoe | Koppeling met het LMS, beheerlast, privacy | Geen ROI-vraag. Geef het hoe, en verwijs privacy naar `/privacy-it`. |

**Les uit Bath Spa:** hun eigen concept paper leidt met risico en governance (ongecontroleerd AI-gebruik door staf), niet met kosten. Werkdruk is één van zes criteria, en dan nog als "tijd vrijmaken voor persoonlijke studentbegeleiding". Als je daar met kostenbesparing binnenkomt, praat je een andere taal dan de DVC.

**Les uit CMI:** de nakijkkosten zijn ongeveer €120.000 per jaar, maar dat is zo'n 5% van de omzet. Daar ligt een eigenaar niet wakker van. Doorlooptijd, consistentie tussen 35 losse docenten en de flessenhals bij één Education Officer zijn de sterkere Metrics.

**Vuistregel:** begin bij de Metric waar de EB al op afgerekend wordt. Tijdwinst is de onderbouwing, zelden het verhaal.

---

## 4. De rekensom (cost justification)

Dit is de stap van CURRENT STATE naar TARGET STATE in onze grid. Alles in hun getallen, door de champion bevestigd.

### As-is, de getallen die je moet hebben

1. Aantal studenten (bepaalt ook de prijs)
2. Inzendingen per student per jaar die nagekeken worden
3. Minuten per inzending, inclusief feedback schrijven
4. Wie nakijkt en wat een uur kost (vast personeel, PhD's, student-assistenten, ingehuurde markers)
5. Doorlooptijd van inleveren tot feedback, en wat hun beleid zegt
6. Herbeoordelingen, second marking, bezwaren
7. Wat ze nu al uitgeven aan tools of ingehuurde capaciteit

### De formule

- **Nakijkuren as-is** = studenten × inzendingen × minuten ÷ 60
- **Nakijkuren to-be** = studenten × inzendingen × reviewminuten ÷ 60 (start met 2 tot 3 minuten uit Bath Spa, vervang door hun pilotgetal zodra je dat hebt)
- **Vrijgemaakte uren** × hun uurtarief = waarde in geld
- **Licentie** = studenten × 3 × 12 (instellingsbreed, valuta van de markt)
- **Ratio** = totale waarde ÷ licentie plus implementatie. **Onder ongeveer 3× is het geen dwingende case**, dan blijf je op CURRENT STATE.

### Rekenvoorbeeld, verzonnen getallen

Een instelling met 3.000 studenten, 6 nagekeken inzendingen per student per jaar, 15 minuten per inzending, €45 per uur.

| | |
|---|---|
| Licentie | 3.000 × 36 = **€108.000 per jaar** |
| Nakijkuren as-is | 18.000 × 15 min = 4.500 uur |
| Nakijkuren to-be | 18.000 × 3 min = 900 uur |
| Vrijgemaakt | 3.600 uur × €45 = **€162.000** |
| Ratio op tijd alleen | **1,5×. Niet genoeg.** |

**Dit is het belangrijkste inzicht van dit hoofdstuk voor Eduface:** met een instellingsbrede prijs haalt pure tijdwinst de 3× bijna nooit. Je hebt een tweede hefboom nodig die op de agenda van de EB staat:

- **Doorstroom.** Wat levert één student per jaar op (collegegeld plus overheidsbijdrage, vraag het hun controller)? Als de instelling zelf aanneemt dat snellere feedback 1% minder uitval geeft, is dat in dit voorbeeld 30 studenten. Bij een UK home fee van ongeveer £9.500 per jaar is dat al bijna drie keer de licentie. **Die aanname moet van hen komen.** Wij beloven nooit minder uitval, wij zeggen "kan uitval tegengaan" (`product.md`).
- **NSS en TEF.** Assessment and Feedback is structureel een van de laagst scorende thema's in de NSS. Vraag wat een punt erbij hun waard is.
- **Risico.** Ongecontroleerd AI-gebruik door staf, AI Act-verantwoording, een audit trail. Moeilijk in euro's, wel precies waar Bath Spa mee leidde.
- **Vermeden inhuur.** Vacaturestop (RUG sinds maart 2026), ingehuurde markers, student-assistenten met wisselende kwaliteit.

**Valkuil:** een generieke ROI-slide is geen Metric. Kwam het getal niet uit hun eigen data, dan telt het niet boven CURRENT STATE.

---

## 5. De Three Whys, voor Eduface ingevuld

Verlaat elke meeting met een antwoord op alle drie. Zijn 2 en 3 te zwak, dan doet de klant niets, en "niets doen" is onze grootste concurrent.

**1. Waarom AI in beoordelen?** Onderbouw met M2: hun nakijkuren, hun doorlooptijd, hun NSS.

**2. Waarom Eduface?** Zoek de Metric die alleen wij kunnen leveren. Wat we mogen claimen en wat het meetbaar maakt:

| Uniek | De Metric die het kwantificeert |
|---|---|
| Docent tekent elk voorstel af ("The AI assists. The academic decides.") | Percentage feedback dat door een docent is goedgekeurd: 100%, en zichtbaar in de audit trail |
| Afstemmen door de docent, 2 punten in plaats van 6 | Afwijking AI-voorstel versus docent, gemeten in de pilot |
| Zes vakmodellen, geen generiek model | Afwijking per vak in de pilot, naast elkaar |
| Grader comparison dashboard | Afwijking tussen nakijkers onderling, voor en na |
| Eigen model, geen OpenAI of Anthropic, studentdata niet voor training | Ja of nee in hun privacy-checklist. Details via `/privacy-it` |

Bij Bath Spa haalde KEATH hun success criteria niet en draaien Graide en TeacherMatic in de Jisc-pool. Zeg niets over die tools wat niet ergens vastligt, laat de pilotcijfers het werk doen.

**3. Waarom nu?** Geen "elke week uitstel kost €X", dat werkt slecht en procurement hoort het te vaak. Zoek hún deadline: begrotingscyclus, business case naar het bestuur (Bath Spa: september), een vacaturestop, slechte NSS-uitslag, een nieuw AI-beleid, start van het studiejaar.

---

## 6. Metrics per fase van de deal

Gekoppeld aan de states in onze grid. Elke fase heeft een eigen vraag die de klant zich stelt.

| Fase | Wat de klant zich afvraagt | Wat jij doet | State in de grid |
|---|---|---|---|
| **Early** (discovery, scoping) | Hoeveel helpt dit, en geloof ik je? | M1-verhaal van een vergelijkbare instelling. As-is getallen ophalen. Pain kwantificeren en verbreden: koppel elke nieuwe pijn aan een Metric. | UNKNOWN → CURRENT STATE |
| **Early consensus** | | Met de champion afspreken hoe succes gemeten wordt. Dat zet de standaard op meetbaar succes en toetst je aannames vroeg. | → TARGET STATE |
| **Mid** (pilot, evaluatie) | Hoe verhoudt dit zich tot andere tools en andere prioriteiten? | Pilot meten tegen exact de afgesproken success criteria. Bewijs, geen projecties. | → POV VALIDATED |
| **Mid consensus** | | Jij en de champion zijn het volledig eens over hoe het resultaat gelezen wordt. Voordat het rapport naar boven gaat. | |
| **Late** (EB, procurement) | Is bewezen dat deze waarde haalbaar is? | Nieuwe executives zien de business case. Summary proposal van één pagina. Champion gebriefd en bewapend. Referentiecall klaar. | → EB AGREED |
| **Late consensus** | | Champion, EB en de andere stakeholders zeggen dezelfde getallen. | → INSTITUTION OWNED |

---

## 7. Pilot success criteria, vooraf en zonder interpretatieruimte

Leg vóór de pilot vast **wat je exact test** en **hoe een geslaagde test eruitziet**. Success criteria zijn niet hetzelfde als de Metrics van de deal, maar ze moeten de rekensom uit §4 wel voeden.

Bath Spa schreef zelf zes criteria op, waaronder "Stakeholder Acceptance" en "Scalability and Feasibility". Goed bedoeld, maar niet meetbaar. Zo maak je ze hard:

| Hun woorden | Meetbaar gemaakt |
|---|---|
| Marking consistency | Gemiddeld verschil tussen AI-voorstel en docentcijfer is maximaal X punten, over minimaal N inzendingen, per vak gerapporteerd |
| Workload efficiencies | Reviewtijd per inzending is maximaal X minuten, gemeten bij minimaal N docenten, naast hun eigen as-is minuten |
| Feedback timeliness | Doorlooptijd van inleveren tot feedback daalt van X naar Y werkdagen |
| Stakeholder acceptance | Minimaal X% van de deelnemende docenten wil doorgaan, via één vraag aan het eind |
| Scalability | Lijst van vakken of opleidingen waar het na de pilot direct kan, en wat er daarvoor nodig is |

UTI noemde accuraatheid en minder werkdruk voor instructeurs als succesmaat voor de pilot van ongeveer 125 studenten in HVAC. Dat zijn de goede richtingen, maak er met deze tabel getallen van.

**Twee dingen die je in het pilotontwerp regelt:**

- **Laat de docent bij een steekproef eerst blind cijferen**, vóór hij het AI-voorstel ziet. Anders kan iemand zeggen dat de docent het voorstel gewoon overnam, en is je accuraatheidscijfer niets waard. Dit is bij Bath Spa nog niet uitgezocht (`product.md`).
- **Meet de as-is vóór de pilot.** Zonder hun minuten per inzending van vóór Eduface heb je geen "van X naar Y".

---

## 8. Metrics in het go-live plan

Het boek zegt: Metrics krijgen een eigen sectie in het go-live plan, met momenten om consensus te halen. In het UTI-plan staat de pijn (3 tot 4 uur nakijken per avond, bijna 20.000 studenten) wel in de samenvatting, maar er is geen Metrics-sectie.

Voorstel voor die sectie, per deal:

- De twee of drie Metrics die tellen, as-is en target, met wie ze bevestigd heeft
- De success criteria van de pilot uit §7
- Consensusmomenten: met de champion na de pilotopzet, met de champion na de resultaten, met de EB bij de business case

Dit is een voorstel, de skill `go-live-plan` heb ik niet aangepast.

---

## 9. Procurement

- **Metrics locked down en gevalideerd vóór procurement.** Geen universele buy-in? Stop en regel dat eerst. "Slow things down to speed them up."
- **Eerste gesprek met procurement:** agendapunt "briefing over het traject tot nu toe", onderbouwd met de Metrics. Stuur de business case vooraf mee.
- **Blijf leiden met Metrics.** De reflex is om naar paper process en contractdetails te schuiven. Dat kost dealgrootte en tijd.
- Voor de UK: bij Bath Spa liep het via AI Programme Board, Digital Oversight Group en daarna UEB, en tekenen ze pas na DPIA en DOG-akkoord. Elke laag leest dezelfde Metrics, dus de champion moet ze in elke ruimte kunnen vertellen.

---

## 10. Na de deal: jij maakt de volgende M1

Dit is waar het hoofdstuk het meest over jou gaat. Als CSM zit je op de plek waar M1's ontstaan.

- **Meet bij elke betalende klant dezelfde getallen als in een pilot**: minuten per inzending, doorlooptijd, afwijking AI versus docent, wil het team door.
- **Leg het vast als referentie**: een quote van een docent, een getal, een naam die we mogen noemen. Vraag expliciet toestemming.
- **Overdracht van sales naar jou gebeurt met de Metrics erbij.** Wat er beloofd is, is wat je meet.
- Eerste kandidaten: de klanten die al betalen (Hogeschool Rotterdam lerarenopleiding, De Haagse Hogeschool, Tilburg, Radboud). Eén hard getal bij een van hen is meer waard dan nog een slide.

---

## 11. Vragenbank

Engels voor de UK-markt, het Nederlands spreekt voor zich.

**As-is**
- How many submissions does one marker handle in a typical cycle?
- How long does one take you, including writing the feedback?
- Who does the marking, and is that paid separately or part of the role?
- How many working days between submission and feedback today? What does your policy say?
- How often do second markers disagree? What happens then?

**Impact en eigenaar**
- If that turnaround halved, what would change for students?
- Which institutional measure does this affect that you report on? Who owns that number?
- What happened in your last NSS on Assessment and Feedback?
- What is it costing you not to solve this?

**Succes**
- If we sat here in six months and this had worked, what would you be able to show?
- How will you measure whether the pilot succeeded? Who decides that?
- What would make you stop the pilot?

**Waarom nu**
- What is the deadline that makes this a this-year decision?
- When does the business case need to go to the board?

---

## 12. Checklist per deal

- [ ] As-is getallen uit hun eigen data, door de champion bevestigd
- [ ] Metric gevonden waar de EB al op afgerekend wordt (niet alleen uren)
- [ ] Rekensom gemaakt, ratio boven ongeveer 3×
- [ ] Three Whys beantwoord, ook "waarom Eduface" met een eigen Metric
- [ ] Pilot success criteria meetbaar en vooraf vastgelegd, inclusief blinde steekproef en as-is meting
- [ ] Champion kan M1 en M2 in 30 seconden navertellen
- [ ] Metrics-sectie in het go-live plan
- [ ] Buy-in van alle stakeholders vóór procurement
- [ ] Na de deal: resultaat gemeten en vastgelegd als nieuwe M1

**De champion-test**, laat haar het hardop zeggen:

> "Bij [vergelijkbare instelling] [M1-resultaat]. Bij ons kost nakijken nu [as-is], en we willen naar [target]. Dat betekent voor [EB-metric] [impact], en we meten het aan [success criterium]."

Lukt dat niet zonder hulp, dan staat Metrics in de grid niet hoger dan TARGET STATE.
