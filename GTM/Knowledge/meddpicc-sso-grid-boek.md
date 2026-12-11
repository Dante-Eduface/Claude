# MEDDPICC SSO-grid volgens het boek

_Laatst bijgewerkt: 2026-12-11._

Bron: *MEDDICC* van Andy Whyte, vooral Scoring (p.251-256), Checklist (p.244-250), Risks (p.228-233), Lessons Learnt (p.234-243) en per element de Early/Mid/Late-eisen uit het eigen hoofdstuk. Paginanummers staan erbij zodat je het in het boek terugvindt. Waar iets **niet** uit het boek komt maar een Eduface-vertaling is, staat dat er als *Eduface* bij.

Dit bestand is de bron voor de grid zelf en voor een latere deal-review-skill. Per element staat er steeds hetzelfde blok: scoredefinities, wat per fase vereist is, checklistvragen, killer-questions en red flags. Een skill kan dus per element en per fase opzoeken wat er ontbreekt en welke vraag erbij hoort.

> **Status:** vastgesteld op 11-12-2026. Dante koos "boek puur": 1-10 per element, Risks als RAG, geen weging en geen totaal op 250. De skills `meddpicc` (scoren) en `sso-grid` (plaat) werken hiermee. Per deal staat de grid in `GTM/Accounts/<instelling>/sso-grid.json`. `MEDDPICC SSO.xlsx` in Drive is het oude format en blijft als historie staan.

---

## 1. Hoe je scoort (p.239-241, p.251)

- **Elk element krijgt een confidence score van 1 tot 10.** Het doel is 10. Je kiest de score waarvan de definitie het best past, niet de score die je hoopt.
- **Een lage score is MEDDICC dat zijn werk doet.** Niet opblazen. Een 1 of 2 is de eerstvolgende actie, geen schande.
- **Een hoge score is waar de reviewer extra diep graaft.** Hoe hoger de score, hoe meer bewijs je moet kunnen laten zien.
- **Vaste definities per niveau** tegen *Happy Ears* (alleen goed nieuws horen) en tegen pessimisten. Zit je tussen twee niveaus, kies het lagere.
- **Risks krijgt geen score maar een kleur:** Green, Amber of Red (zie §5).
- **Bewijs komt uit Close** (notes, mails, transcripten). Een indruk is een aanname, en een aanname is 1-3. *Eduface, uit de bestaande `meddpicc`-skill.*
- **Bouw de scores in je salesfases** (p.241): een deal mag pas naar een volgende fase als de minimumscores gehaald zijn. Het boek geeft één voorbeeld: pas naar de late fase bij **Decision Process 7 of hoger**. De rest van de poorten in §3 is daar een *Eduface*-uitwerking van.

### De vier banden, in één zin

| Band | Betekenis over alle elementen heen |
|---|---|
| **1-3** | Aanname. Gebaseerd op externe info of de eerste gesprekken. Niet getest. |
| **4-6** | Redelijk begrip uit specifieke gesprekken. Nog niet getest of nog niet bevestigd door meerdere mensen. |
| **7-8** | Sterk begrip. Bevestigd met minstens twee mensen bij de klant, getest, wij zijn gealigneerd. |
| **9-10** | De klant doet het zelf: gebruikt onze Metrics als KPI, EB drijft de deal, criteria schriftelijk vastgelegd, concurrent weg. |

---

## 2. Fases: Early, Mid, Late

Het boek werkt met drie fases. *Eduface* heeft zes fases (`GTM/Knowledge/meddpicc-states-and-gates.md`). Zo vallen ze over elkaar:

| Boek | Eduface-fases | Waar de vraag over gaat (p.47-50) |
|---|---|---|
| **Early** | 1 Discovery, 2 Scoping | *Moet ik in deze deal?* Pijn en Metrics, wie wordt Champion en wie is EB. Uitkwalificeren is hier het goedkoopst. |
| **Mid** | 3 EB meeting, 4 POV | Pijn, Champion en EB zijn gekwalificeerd. De focus verschuift naar DC, DP en Competition. |
| **Late** | 5 Business case, 6 Negotiate en close | MEDDICC als kaart: wat rest er nog. Forecast accuracy telt hier het zwaarst. |

---

## 3. Fasepoorten: minimumscores

*Eduface-uitwerking* van het boekvoorbeeld "late fase pas bij DP ≥7" (p.241). Elke drempel volgt uit de consensus-eis die het boek per element voor die fase noemt (zie §4). Haalt een element de drempel niet, dan is dat een **overgeslagen stap**: de deal staat feitelijk een fase eerder.

| Element | Uit Early (naar Mid) | Uit Mid (naar Late) | Vóór de prijs / procurement |
|---|---|---|---|
| Metrics | 4 | 7 | 7 |
| Economic Buyer | 4 | 7 | 7 |
| Decision Criteria | 4 | 7 | 7 |
| Decision Process | 4 | **7** (boek) | 7 |
| Paper Process | 3 | 4 | 7 |
| Implicate the Pain | 4 | 7 | 7 |
| Champion | 4 | 7 | 7 |
| Competition | 3 | 4 | 7 |
| Risks | geen Red open | geen Red open | geen Red open |

Waarom Paper en Competition lager mogen in Mid: het boek zegt dat Paper in Mid "zicht op fasen en stakeholders" vraagt (4-6) en Competition in Mid "volledig beeld, traps gelegd" (4-6). Sterk (7+) hoeft pas in Late.

---

## 4. Per element

Elk blok heeft dezelfde vijf delen. Checklistvragen komen uit het checklist-template (p.248), aangevuld uit het hoofdstuk van het element.

### M · Metrics (p.111-122)

**Wat het is.** De gekwantificeerde business outcomes die de klant met de oplossing haalt. **M1** = proof points bij bestaande klanten. **M2** = de outcomes die deze klant wil verbeteren: wat, hoeveel waard, en wie geeft erom.

**Score (p.252)**
| | |
|---|---|
| 1-3 | Aanname op basis van externe info of eerste gesprekken. |
| 4-6 | Redelijk begrip uit specifieke gesprekken. |
| 7-8 | Sterk begrip, gecommuniceerd en bevestigd met ≥2 mensen bij de klant, wij zijn gealigneerd. |
| 9-10 | De klant gebruikt openlijk onze Metrics als KPI's voor het succes van het project. |

**Per fase**
- **Early:** M1's laten zien via verhalen en resultaten bij vergelijkbare instellingen. Consensus met de Champion op *meetbaar succes*.
- **Mid:** Metrics bulletproof, want de klant vergelijkt met concurrenten en andere prioriteiten. Jij en de Champion zijn het volledig eens over hoe je succes meet.
- **Late:** Champion, EB én andere stakeholders hebben consensus op de Metrics. Champion is bewapend, summary proposal voor nieuwe executives ligt klaar. Metrics locked vóór procurement.

**Checklist**
- Hebben we M1 proof points gepresenteerd?
- Zijn we overgegaan naar M2 (gepersonaliseerd voor deze instelling)?
- Is er consensus op de M2's?
- Gebruikt de Champion onze Metrics als hij intern praat?
- Staan de Metrics in een eigen sectie van het go-live plan?
- Zijn er pilot success criteria vooraf vastgelegd: wat testen we, en hoe ziet succes eruit?

**Killer-questions**
- *"Stel je een evaluatie voor, zes maanden na de start. Welke cijfers gebruiken we om te bepalen of het gelukt is?"* (p.243, de QBR-hack)
- *"Hoeveel kost dat probleem nu, per jaar?"* en *"Waarom is het nog niet opgelost?"* (Big Questions 6-7)
- De Three Whys aan het eind van elke meeting: waarom deze categorie, waarom wij, waarom nu?

**Red flags**
- De klant wil geen Metrics uitwerken (signaal richting "no decision", p.213).
- Alleen interne cijfers van de klant zoals "aantal gebruikers", geen business outcome.
- Een generieke ROI-slide die niet uit hun eigen data komt.

---

### E · Economic Buyer (p.123-141)

**Wat het is.** De persoon met de overall authority in de koopbeslissing. Kan budget verschuiven, heeft vetorecht, zit in de tekenketen. Niet de "budget holder" (te laag) en meestal niet de bestuursvoorzitter (te ver van het proces). *Eduface:* de budgethouder van de uitrol, niet de manager die een pilot kan goedkeuren.

**Score (p.252)**
| | |
|---|---|
| 1-3 | Aanname, geen toegang. |
| 4-6 | Bevestigd door Champion of Coach en de EB kent ons, óf toegang tot de vermoedelijke EB zonder bevestiging. |
| 7-8 | Direct contact, de EB is positief. |
| 9-10 | Directe lijn, de EB helpt actief de deal te drijven. |

**Per fase**
- **Early:** introduceer jezelf zodra duidelijk is wie de EB is, desnoods met één mail. Consensus met de Champion over wie de EB is en hoe die betrokken wordt. Begrijp hoe de pijn hun doelen raakt.
- **Mid:** direct contact. De EB is akkoord met de waarde zoals die in de business case staat.
- **Late:** de EB bevestigt dat wij vendor of choice zijn, steunt de business case en bevestigt het go-live plan. Geen prijs vóór consensus op waarde.

**Checklist**
- Weten we wie de EB is, getoetst op vetorecht, discretionair budget en tekenbevoegdheid?
- Is de EB engaged?
- Kent de EB onze M2's?
- Zijn onze senior mensen gealigneerd met die van de klant (Jeroen op hun niveau)?
- Heeft de Champion ons gecoacht op hoe de EB benaderd wil worden?

**Killer-questions**
- Na de intro: *"Waarom nam u deze meeting?"*
- *"[Champion] en ik hebben Metrics opgesteld om succes te meten, maar voordat ik die laat zien: wat zou voor u een goede indicator zijn dat dit een succes is?"*
- Bij afsluiten: *"Met uw steun denk ik dat we meer waarde in de organisatie kunnen vinden. Wilt u het project sponsoren?"*
- Aan de Champion als die je weghoudt: *"Waarom liever niet? Wat zou er mis kunnen gaan?"*

**Red flags**
- De Champion houdt je op afstand van de EB en je accepteert dat.
- Een senior titel aangezien voor EB.
- De EB verwijst niet naar de Champion als je om contactgegevens vraagt.

---

### D · Decision Criteria (p.142-157)

**Wat het is.** De eisen waarop de klant beslist. Drie typen: **Technical** (binair, ja of nee), **Economic** (business case, vereiste ROI), **Relationship** (pas gewogen als de eerste twee gehaald zijn).

**Score (p.253)**
| | |
|---|---|
| 1-3 | Aanname. |
| 4-6 | Redelijk begrip uit gesprekken. |
| 7-8 | Sterk begrip, gecommuniceerd en bevestigd met ≥2 contacten bij de klant, perfect gealigneerd. |
| 9-10 | Bevestigd, beïnvloed en gedocumenteerd met ≥2 grote stakeholders (EB en Champion) die volledig aligned zijn. |

**Per fase**
- **Early:** zijn we de eerste of in een geplande evaluatie? Wat heeft de criteria gevormd? Geen criteria is een kans om te sturen, of een onvolwassen koper.
- **Mid:** criteria geformaliseerd, of met de Champion tot consensus gebracht. Champion deelt ze met alle stakeholders, ook de EB. Weet hoe je scoort tegen de concurrentie.
- **Late:** technical ligt vast. Iedereen kent de criteria en jouw score.

**Checklist**
- Heeft de klant vastgestelde criteria?
- Zo niet, helpen we ze die op te bouwen?
- Zijn ze schriftelijk bevestigd (Decision Criteria Document)?
- Is er een actief plan om erbovenop te blijven?
- Staat onze unieke differentiator als eis in de criteria, onderbouwd met een Metric?
- Kennen we hun vereiste ROI-ratio?

**Killer-questions**
- *"U noemde [eis] als criterium. Wat maakt dat een belangrijk onderdeel?"* (achterhaalt de bron)
- *"Welke ROI moet een investering als deze minimaal opleveren?"*
- *"Hoe scoren we nu op uw criteria, en waar schieten we tekort?"* (taking score)
- Late: *"Resoneren de Metrics in de business case bij alle stakeholders? Zijn er bedenkingen over ons team?"*

**Red flags**
- Veel engagement, maar vage criteria (de Oracle "kiss of death", p.165).
- Criteria die op de sterktes van een concurrent geschreven zijn.
- *Eduface:* een aanbesteding of framework (Jisc, HEAnet) waarvan we de criteria niet vooraf kennen.

---

### D · Decision Process (p.159-169)

**Wat het is.** *Hoe* het besluit valt: technische validatie eerst, dan business approval. Wie keurt goed, in welke volgorde, hoe lang. Bijna altijd meer stappen dan je denkt.

**Score (p.253)**
| | |
|---|---|
| 1-3 | Aanname. |
| 4-6 | Redelijk begrip, niet getest. |
| 7-8 | Sterk begrip, met de Champion gekwalificeerd dat er geen andere factoren zijn, per fase getest en grotendeels juist. |
| 9-10 | Schriftelijke bevestiging van een senior stakeholder, proactief geïntroduceerd bij de partijen per fase (technical, legal, procurement), getest en juist. |

**Per fase**
- **Early:** hoe beslist de klant? Ook het technische validatieproces. Klant gesloten over het proces = red flag, overweeg uitkwalificeren.
- **Mid:** volledig begrip, elke wijziging gespot. De Champion houdt je per stap bij en jullie tracken voortgang in het go-live plan.
- **Late:** technische en business-validatie vast. **Pas naar Late bij DP ≥7 (boek).**

**Checklist**
- Weten we het Decision Process?
- Is het omgezet in een go-live plan?
- Is het go-live plan bevestigd met de klant?
- Is er buy-in van de klant (werken ze er zelf in)?
- Is het plan gedeeld met alle stakeholders, niet alleen de Champion?

**Killer-questions**
- *"Wie moet deze deal goedkeuren? Welke commissies of boards?"*
- *"Wie of wat kan dit vertragen? Wie kan versnellen?"*
- *"Ik heb [stap] als stap 7 staan, klopt dat?"*

**Red flags**
- Business approval start vóór de technische validatie.
- Effort en engagement verward met voortgang.
- Maar één stakeholder heeft de planning bevestigd.

---

### P · Paper Process (p.170-177)

**Wat het is.** Alle stappen tot het getekende contract: legal, procurement, security, DPA, tekenaar. Drie delen: **proces**, **mensen** (back-up als iemand weg is), **timing** (deadline, liefst aan klantzijde).

**Score (p.254)**
| | |
|---|---|
| 1-3 | Aanname. |
| 4-6 | Redelijk begrip, niet getest. |
| 7-8 | Volledig gevalideerd met een grote stakeholder, checklist van stappen plus wie, alle eventualiteiten. |
| 9-10 | Volledige commitment van de Champion, het kritieke pad (hoe, waar, wanneer) bekend, getest en bevestigd door de EB. |

**Per fase**
- **Early:** niet negeren. NDA en papierwerk vroeg regelen; dat test meteen de commitment van de Champion.
- **Mid:** zicht op fasen en stakeholders. Sterk begrip vóór de commerciële gesprekken, anders is je leverage weg.
- **Late:** ondergedompeld. Go-live plan gedeeld en regelmatig bijgewerkt. Pas klaar als getekend en in Close geboekt.

**Checklist**
- Kennen we het Paper Process?
- Schriftelijk bevestigd met de Champion?
- Opgenomen in het go-live plan?
- Expliciet gevraagd naar dingen die het kunnen vertragen?
- Is elke stakeholder aware, gebriefd en beschikbaar? Wie tekent, en wat als die ziek of op vakantie is?
- *Eduface:* DPA, security-vragenlijst en eventueel framework in kaart (zie skill `privacy-it`).

**Killer-questions** (aan de Champion)
- *"Heeft u dit eerder doorlopen met een oplossing van vergelijkbare complexiteit en kosten?"*
- *"Waar moeten we op letten? Wat heeft u zien misgaan?"*
- *"Wat moeten we doen om op de voorvoet te staan?"*

**Red flags**
- "Alles onder controle" zonder dat je de stappen kunt noemen.
- Geen deadline, of alleen een deadline aan onze kant.

---

### I · Implicate the Pain (p.178-186)

**Wat het is.** Een probleem dat ernstig genoeg is dat er een oplossing moet komen. Drie typen: financial, efficiency, people. Drie stappen: **i1 Identify → i2 Indicate (kwantificeren) → i3 Implicate (de klant voelt het en wil nu)**.

**Score (p.254)**
| | |
|---|---|
| 1-3 | Aanname. |
| 4-6 | Identified via grondige discovery, nog niet Indicated of bevestigd bij andere stakeholders. |
| 7-8 | Goed gedocumenteerd en Implicated in de organisatie, kosten en waarde begrepen. |
| 9-10 | EB en Champion zijn er actief van bewust, communiceren het terug en praten intern over de pijn en onze oplossing. |

**Per fase**
- **Early:** na Identify toetsen of de pijn echt is (lijkt het op pijn die we elders oplosten?), dan Indicate. Koppel aan de Decision Criteria. Consensus: echte pijn, door Coach of Champion bevestigd, inclusief kosten.
- **Mid:** genoeg Implicated dat de EB prioriteit geeft. Pijn aligned met de criteria, alle stakeholders weten hoe wij het uniek oplossen.
- **Late:** iedereen kent pijn, kosten en de unieke oplossing. Blijf re-implicaten, want pijn vervaagt tijdens technische validatie en paper.

**Checklist**
- Identified?
- Indicated (gekwantificeerd in geld of tijd)?
- Implicated?
- Zien we urgentie?
- Wie is eigenaar van de pijn, en heeft die macht?

**Killer-questions**
- Reviewvraag: *"Waar staat deze deal: i1, i2 of i3?"*
- *"Wat gebeurt er als dit volgend studiejaar nog niet is opgelost?"*
- *"Wat zou u doen met de tijd die vrijkomt?"* (two-sided discovery)

**Red flags**
- Geen pijn gevonden in Mid of Late: tijdverspilling, verlies aan inertie of grote korting.
- Kosten van niets doen te laag: uitkwalificeren.

---

### C · Champion (p.187-210)

**Wat het is.** Iemand met **power en invloed**, die **intern voor ons verkoopt** en **persoonlijk belang** heeft bij ons succes. Zonder power is het een Coach. "No Champion, no deal." Ongetest heet het "potential Champion".

**Score (p.255)**
| | |
|---|---|
| 1-3 | Coach die positief is en helpt, niet getest op power, belang of interne verkoop. |
| 4-6 | Getest: power en invloed, verkoopt proactief, tastbaar bewijs, levert bij verzoeken (EB-intro, info over concurrentie of proces). |
| 7-8 | Meldt snel goed én slecht nieuws, werkt mee aan oplossingen, duidelijk persoonlijk belang. |
| 9-10 | Voert actief campagne, vertrouwt ons advies, helpt proactief door elke fase van DP en Paper. |

**Per fase**
- **Early:** potentiële Champions vinden door hun pijn te vertalen naar waarde, met referenties. Toetsen op de drie criteria. Open zijn over de rol.
- **Mid:** verkoopt intern, verfijnt de waardepropositie, go-live plan samen. Geen twijfel meer over de kwaliteit.
- **Late:** evangelist, begeleidt door de laatste DP- en Paper-stappen.

**Checklist**
- Hebben we een potentiële Champion?
- Power en invloed gekwalificeerd?
- Verkoopt de Champion intern voor ons?
- Weten we wat de persoonlijke win is?
- Kan de Champion de Three Whys en 1-2 M1's zelf vertellen?

**Killer-questions**
- Power: *"Vertel eens over de laatste keer dat u aan een traject als dit werkte. Welke stappen, welke obstakels?"*
- Interne verkoop: *"Heeft iemand intern zorgen of negatieve meningen geuit over onze oplossing?"*
- Belang: *"Wat gebeurt er voor u als we dit niet winnen?"*
- Rol benoemen: *"Normaal heb ik bij zo'n project iemand nodig die me helpt de criteria en het proces te begrijpen. Ik denk dat u die persoon kunt zijn. Wat vindt u?"*

**Red flags**
- Geen ervaring met een aankoop van vergelijkbare complexiteit of kosten.
- Blijft in de eigen baan, vertelt niets nieuws.
- Houdt je weg van de EB (faux Champion; geen Champion is beter).
- Deelt ons materiaal met de concurrent.

---

### C · Competition (p.211-227)

**Wat het is.** Alles wat om hetzelfde budget of dezelfde mensen concurreert: rivalen, andere projecten, zelf bouwen, en niets doen.

**Score (p.255)**
| | |
|---|---|
| 1-3 | Aanname over wie, we weten niet waar we staan. |
| 4-6 | Redelijk begrip via discovery, netwerk of Champion, eerste traps gelegd, de klant lijkt ons te verkiezen. |
| 7-8 | Precies bekend wie en wat, effectieve traps die resoneren, niet kwetsbaar, bevestigd vendor of choice. |
| 9-10 | Concurrentie geëlimineerd. |

**Per fase**
- **Early:** is er concurrentie, wie, en wat is het sentiment? Trekt de klant naar zelf bouwen of andere projecten?
- **Mid:** volledig beeld tegen de criteria, gecheckt met de Champion, traps werpen vruchten af. Wij leiden in het proces.
- **Late:** duidelijk de sterkste. Zo niet, dan verlies je of heb je geen echte Champion. Concurrentie is weg zodra Paper loopt.

**Checklist**
- Begrijpen we wie de concurrentie is (ook niets doen en andere prioriteiten)?
- Bevestigd met de Champion?
- Is er een Competitive Strategy Plan (sterktes, zwaktes, political, technical, commercial, traps, counter-traps, proof points, education)?
- Hebben we een effectieve strategie om voor te blijven?

**Killer-questions**
- Trap-setting: *"Wat gebeurt er als een oplossing [onze differentiator] niet heeft?"* gevolgd door *"Mogen we dat toevoegen aan de criteria?"*
- Aan de Champion: *"Wie intern neigt naar een andere oplossing, en waarom?"*

**Red flags** (signalen richting inertie, p.213)
- De klant wil geen Metrics uitwerken, geen toegang tot de EB, criteria of proces ongedefinieerd, geen pijn sterk genoeg, single-threaded, geen compelling event.

---

## 5. Risks (p.228-233)

**Geen score maar een kleur per risico:**
| Kleur | Betekenis |
|---|---|
| **Green** | Geen grote risico's, of opgelost. |
| **Amber** | Resterende risico's niet groot, kunnen veranderen, er wordt aan gewerkt. |
| **Red** | Groot genoeg om de deal te bedreigen. Urgent oplossen. |

**Drie categorieën:** Political (Champion vertrekt, concurrent heeft sterkere Champion), Technical (eis die we niet halen), Commercial (prijs ondergraven, legal-eis die we niet accepteren).

**Standaardrisico's om elke review langs te lopen:** geen betekenisvolle Metrics; geen EB-toegang; DC onbekend of niet beïnvloed; DP of Paper onbekend; pijn niet geïmpliceerd; ongekwalificeerde Champion; Champion of stakeholder vertrekt; concurrent heeft een invloedrijkere Champion. Elk element onder de fasedrempel uit §3 is automatisch een risico.

**Per fase:** Early = kwalificatierisico (te veel tijd in een onwinbare deal). Mid = technische risico's bekend, politieke en commerciële blootleggen. Late = alles boven tafel en met de Champion oplossen. Risico's die de klant moet zien horen in het go-live plan.

**Registratie per risico:** omschrijving · categorie · kleur · eigenaar · mitigatie · datum.

---

## 6. Pause points (p.246)

Momenten waarop je stopt en de checklist doorloopt, binnen een minuut:

1. **Vóór je een opportunity in Close aanmaakt.** Is er pijn, is er een potentiële Champion, weten we wie de EB kan zijn?
2. **Vóór je iemand Champion noemt.** Getest op power, interne verkoop en persoonlijk belang?
3. **Vóór je een prijs stuurt.** Is er consensus op de waarde (Metrics ≥7) en is de EB engaged (EB ≥7)?

**Killer items** (missen = deal verliezen): een geteste Champion, duidelijke Decision Criteria, EB-toegang, een gekwantificeerde pijn, een bevestigd Decision Process.

---

## 7. Closing checklist (p.249)

Voor deals in de Late-fase. Per deal per stap: ✓, ✗ of I.P. (in progress).

| Stap | |
|---|---|
| Vendor of choice | |
| Verbaal akkoord | |
| Legal engaged | |
| Procurement engaged | |
| MSA / raamovereenkomst | |
| Order form / offerte | |
| Tekenaar engaged | |
| Afwezigheid gecheckt (vakantie, ziekte) | |
| Go-live plan bevestigd | |
| Afgesproken datum | |

---

## 8. Deal review, zoals het boek het draait (p.238-239)

Bedoeld als blauwdruk voor de CRO-achtige review-skill.

1. **Eén deal, één uur.** Eerst de achtergrond, dan elk element.
2. **Per element:** score, bewijs, en de vraag "wat brengt dit één band omhoog?".
3. **Laagste scores eerst** als actie. **Hoogste scores** krijgen de lastigste vragen.
4. **Fasecheck:** leg de scores naast de poorten in §3. Elk element onder de drempel is een overgeslagen stap.
5. **Risks** in RAG, met eigenaar.
6. **Uitkomst:** een actielijst per element, en de vraag of de deal in de forecast mag blijven. *If in doubt, qualify out* (p.45).
