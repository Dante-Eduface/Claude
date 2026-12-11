# NEO LMS zonder bestanden: hoe lossen andere LTI-tools dit op?

_Opgesteld 2026-12-11. Stand: standaard, 6 agents (5 Sonnet, 1 Opus op tegenspraak). Gatenronde bewust overgeslagen: de open gaten zijn niet publiek vindbaar en alleen via Cypher/NEO zelf te vullen._

## Vraag
Academica draait op NEO LMS. De NEO API 3.0 geeft cijfers en feedback (teacher comment field), maar geen bestanden. Welke tools uit de lijst `LIT_3.1 tools NEO LMS` lopen tegen hetzelfde aan, en hoe lossen zij het op? Gebruik: gesprek met Marjolein Looij en productkeuzes voor go-live 18 januari.

## Antwoord
- **Het model "student werkt en levert in de tool in, het LMS krijgt een score terug" komt veel voor.** Gedocumenteerd bij Peerceptiv, Buddycheck, CodeGrade, Vocareum, Codio, MATLAB Grader, DigiExam, EduBase, Mettl Examine, GoReact en Watermark. Dat zijn ongeveer 25 bekeken tools van 338, door ons gekozen op vergelijkbaarheid, dus geen telling van de hele lijst. Die tools kiezen het model door ontwerp, ze lossen er geen API-beperking mee op. In dit model haalt niemand bestanden uit het LMS, en we vonden geen truc die wij missen.
- **Tools die wel bestanden uit het LMS nodig hebben (Copyleaks, Turnitin, vroeger Ouriginal/Unicheck) leunen op een LMS-kant-koppeling**: Canvas Plagiarism Framework, een Moodle-plugin, de LTI Asset Processor, of bij NEO een ingebouwde Turnitin-koppeling. Dat is werk van de LMS-leverancier, niet van de tool.
- **De rest van het patroon rond de beperking is ook gedocumenteerd.** Cijfers pas naar het LMS na vrijgeven door de docent, deadlines instellen in de tool in plaats van synchroniseren, eigen e-mail naar de student bij vrijgeven, identificatie via de LTI-launch zonder apart account.
- **Alleen Mettl Examine heeft een NEO-handleiding.** Daar start de kandidaat via een externe LTI-tool in NEO en toetst in Mettl. Terugkoppeling naar NEO staat er niet in, scores haal je handmatig op.
- **Geen enkele tool is voor NEO gedocumenteerd op passback.** Alles wat hieronder staat is gedrag uit Canvas, Moodle, Blackboard of Brightspace, niet bewezen voor NEO.

## Wat de tools doen, per onderdeel

### Cijfer terugzetten en de vrijgavestap
- Peerceptiv: cijfer gaat pas naar het LMS na "Release Results" of automatisch na de deadline (MIT Sloan EdTech, jaartal niet vermeld, tertiair).
- Buddycheck: vrijgeven is nooit automatisch, bij vrijgeven gaat een samenvattingsmail uit (Universiteit Twente, jaartal niet vermeld, secundair).
- CodeGrade: cijfers gaan pas naar het LMS bij "Grades Published = Yes" (help.codegrade.com, 2025/26, primair).
- Codio: standaard verzonden bij vrijgave (GRADE_RELEASE), met een feedbacklink mee (docs.codio.com, primair).
- GoReact: schakelaar "Show feedback & grades". Watermark: per activiteit een opt-in "Enable grade return" (support.watermarkinsights.com, 2026, primair).
- LTI-standaard: alleen `FullyGraded` is een eindcijfer, een platform mag andere scores negeren. Er bestaat ook `gradesReleased` (1EdTech AGS 2.0, primair). Brightspace koppelt dat aan "Hide from Users" (D2L, 01-10-2026).
- Tegen: de examentools (DigiExam, EduBase, Mettl) melden alleen automatische terugkoppeling na afronding, zonder vrijgavestap (vendorclaims). Dat verschilt dus per soort tool.
- **Voor ons:** "pas naar NEO na vrijgeven door de docent" is gangbaar en dekt het Progress-risico af. Of NEO zelf een concept- of verborgen status kent: niet publiek vindbaar.

### Deadlines
- MATLAB Grader: "due dates are not passed to MATLAB Grader" (MathWorks, 13-06-2023). Advies: opdracht in het LMS verbergen of de beschikbaarheid beperken.
- CodeGrade: harde deadline in de tool. MyOpenMath: gebruikersmeldingen dat een gewijzigde Canvas-deadline niet doorkomt.
- Canvas pusht LTI-cijfers ongeacht de deadline, en een cijfer na de deadline kan als "laat" worden gemarkeerd (Canvas-community, via snippet, laag vertrouwen).
- **Voor ons:** het vervallen van de deadline-sync is normaal in de sector, geen zwakte van Eduface. Deadline in Eduface zetten, in NEO de beschikbaarheid beperken.

### Notificaties
- Peerceptiv en Buddycheck sturen eigen mails (start, herinnering, vrijgeven). In geen enkel gevonden geval speelt het LMS de notificatie.
- Mettl identificeert op e-mailadres.
- **Voor ons (inferentie):** de student heeft via de LTI-launch al ingeleverd, dus Eduface kent hem. Een eigen mail bij vrijgeven is het gangbare patroon en lost het formatieve geval op zonder extra handeling van de docent. Een bericht in het teacher comment field (jullie idee) staat bij geen enkele tool beschreven. Dat kan, maar is dan een eigen oplossing.

### Identiteit en toegang
- LTI-launch of SSO zonder apart account: DigiExam, Vocareum, CodeGrade, Codio. Peerceptiv importeert het rooster bij de eerste launch.
- Koppeling per opdracht via deep linking of "External Tool" als inleversoort (CodeGrade, Codio, Vocareum).

### Wat er in de teruggestuurde score zit
- Meestal één score plus soms een link. Watermark: "Rubrics will not passback". Codio: percentage plus een feedback-preview-URL.
- **Voor ons:** NEO accepteert schriftelijke feedback bij het cijfer. Dat is meer dan de meeste tools terugsturen, dus een sterk punt in de framing.

## Tegenspraak
- **Asset Processor + Platform Notification Service** is de standaardroute om toch bestanden uit het LMS te halen. Canvas heeft het live (Document Processor), Brightspace noemt het, Moodle bouwt eraan (MDL-79117, "in development", 30-10-2026). Voor NEO geen ondersteuning of roadmap publiek vindbaar. Status bij 1EdTech: "Candidate Final". Dit helpt dus niet voor januari.
- **De afwijzing van bulk-upload door de docent is aanvechtbaar.** Gradescope koppelt docent-uploads automatisch aan het rooster op naam en studentnummer, met een tab "Unassigned" voor de rest (Boston University IT, 2026, secundair). NRPS levert per student `user_id`, gelijk aan `sub` uit de launch, en optioneel `lis_person_sourcedid` (vaak het studentnummer). Of NEO dat laatste meestuurt: niet publiek vindbaar. "Studenten zien elkaars werk" is een autorisatiekwestie in de tool, geen gevolg van bulk-upload zelf.
- **NEO kan intern wel bestanden doorgeven.** Cypher noemt ingebouwde koppelingen met Turnitin en Unicheck (Cypher Integrations-pdf, 2026, vendor). Het zijn geen LTI-tools en de bestanden stromen er wel in. Unicheck is sinds 01-01-2025 gestopt (Turnitin, primair). Of dezelfde route voor een partner beschikbaar is: niet publiek vindbaar.
- **Bewijs dat inleveren in de tool faalt:** niet gevonden. Gradescope draait er bij grote universiteiten op. Afwezigheid van bewijs is geen bewijs van afwezigheid, Yale haalt FeedbackFruits wel weg (2025, reden niet gelezen).
- **Peerceptiv-passback:** een universiteit uit 2026 noemt alleen Canvas, de vendorlisting ook Moodle, Blackboard en D2L met LTI 1.3. Niet gereconcilieerd.

## Over de toollijst
- De afbeeldingen in het CSV-bestand komen uit de Canvas EduAppCenter-bucket (Instructure). Geen NEO-eigen LTI-catalogus gevonden.
- Eduface staat zelf in de lijst als "Test" (nr. 123). Waarschijnlijk komt het bestand dus uit jullie eigen NEO-omgeving, waar NEO de EduAppCenter-catalogus laat zien (inferentie). Een tool in de lijst betekent daarom niet dat hij in NEO werkt.
- Gestopt of niet vergelijkbaar: Ouriginal/Urkund (gestopt 30-06-2026), Unicheck (01-01-2025), Peergrade (december 2023), Ecree (domein redirect, vermoedelijk niet meer actief), Learning.com Grader App (K-12), GradeOn (nog niet gelanceerd, identiteit onzeker).

## Betrouwbaarheid
- Steekproef van ongeveer 25 van 338 tools, geen systematische telling.
- Veel bronnen zijn vendordocumentatie of marketing. Een deel kwam alleen uit zoekresultaat-snippets omdat pagina's 403 gaven.
- Geen enkele tool is op passback voor NEO gedocumenteerd.
- Geen bewijs gevonden dat inleveren in de tool faalt. Dat is afwezigheid van bewijs, geen bewijs van afwezigheid.

## Wat dit betekent voor Eduface
Het besluit van vandaag (inleveren in Eduface, cijfers en feedback terug) is een bekend en gedocumenteerd model. Voor het gesprek met Marjolein: zeg "dit model gebruiken meerdere assessmenttools", niet "zo doet de sector het". Dat laatste is niet aangetoond. Het onderzoek laat niet zien hoe tools omgaan met een LMS-API zonder bestanden, en voor NEO is niets gedocumenteerd. De moeilijkste stukken zijn de vrijgavestap richting Progress en de melding aan de student, en daarvoor bestaan voorbeelden: cijfer pas na vrijgeven door de docent, en een eigen mail bij vrijgeven. Wat nog niet vaststaat is wat NEO zelf toestaat.

## Gaten, vragen voor Cypher (via Jan)
1. Kan een cijfer via API 3.0 als concept of verborgen worden gezet, zodat het niet direct naar Progress gaat?
2. Is de route van de ingebouwde Turnitin-koppeling (bestanden uit NEO) ook beschikbaar voor een partner?
3. Stuurt NEO `lis_person_sourcedid` of een studentnummer mee in de LTI-launch en NRPS?
4. Ondersteunt NEO LTI 1.3 met Deep Linking, AGS en NRPS? Publiek staat alleen "LTI" zonder versie.
5. Bevatten de NEO-webhooks inleverevents, en met welke inhoud?
6. Staat de Asset Processor of Platform Notification Service op de NEO-roadmap?

## Bronnen (selectie, details bij de bevindingen hierboven)
- **Primair:** 1EdTech standaarden (AGS 2.0, NRPS 2.0, Asset Processor), Canvas Document Processor-docs (Instructure, 2025/26), Moodle tracker MDL-79117 (30-10-2026), D2L AGS-extensie (01-10-2026), Watermark-supportdocs (2026), help.codegrade.com, docs.codio.com, help.vocareum.com, MathWorks (MATLAB Grader), Moodle Peerwork-docs, Turnitin productpagina's (Unicheck, Ouriginal).
- **Secundair:** Boston University IT (Gradescope), UW-Madison KB (2026-04-10), Universiteit Twente (Buddycheck), VCU (Peerceptiv, 2026), MIT Sloan EdTech.
- **Tertiair (vendor):** cypherlearning.com (Integrations-pdf, marketplace, 2026), Mettl-supportpagina (NEO-handleiding), EduAppCenter-listings, digiexam.com, copyleaks.com.
- **Niet geopend, via snippet:** Turnitin-NEO-partnerpagina (403), Turnitin developer-FAQ, SOWISO-supportpagina (403), Canvas-community over late cijfers. Het eerste rapport noemde NEO eerst Anthology. Aan de bron is het Cypher Learning.

## Aanvulling 2026-12-11: NEO API 3.0 zelf gelezen
Bron: "CYPHER Learning API Reference, API Version 3.0", 292 pagina's, door Dante aangeleverd (primair, Cypher, zonder datum in het document). Doorzocht op grades, assignments, results, users en webhooks. Dit vervangt voor deze punten wat hierboven "niet publiek vindbaar" was.

### Bevestigd
- **Geen enkel bestandsendpoint.** In de hele referentie komt geen upload, download of attachment voor. Dat bevestigt de beperking aan de bron.
- **Grades kunnen wel.** `POST` en `PATCH` (ook in batch) op `/classes/{id}/assignments/{assignment_id}/grades`, met precies één van `score`, `percent` of `grade`, plus `teacher_comment`, `graded_at`, `grader_id`. Een grade kan ook worden gewijzigd (`PATCH`) of verwijderd (`DELETE`). Technisch kan een cijfer dus achteraf worden gecorrigeerd. Of Progress een eerder cijfer al heeft overgenomen staat niet in de documentatie.

### Vraag 1, concept of verborgen cijfer: niet in de API
- Een grade heeft geen veld voor concept, verborgen of vrijgegeven. Alleen `fully_graded` (read-only), `finished` en `finished_at` (schrijfbaar), `excused`, `incomplete`, `missing`, `absent`.
- Of een cijfer zonder `finished_at` als niet-afgerond blijft en dus niet naar Progress gaat, staat er niet in. Dat is een vraag aan Cypher.
- **Voor ons:** niet bouwen op een concept-status. Cijfer pas posten nadat de docent in Eduface vrijgeeft (zoals Peerceptiv, CodeGrade, Codio).

### Vraag 3, studentnummer: ja
- Gebruikers hebben `studentID`, `sis_id`, `sis_pid`, `userid` en `email`, filterbaar via `$filter` in `GET /users`.
- Een studentnummer-match is dus mogelijk via de API, ook als de LTI-launch het niet meestuurt. Het vereist wel API-toegang met rechten om gebruikers te lezen. Of Academica die geeft is niet bekend.

### Nieuw: deadlines zijn leesbaar
- `GET /classes/{id}/assignments` en `.../{assignment_id}` geven `begin_at`, `end_at`, `given`, `points`, `grading` terug. Er zijn geen `POST`, `PATCH` of `DELETE` voor assignments, dus alleen lezen.
- Een eenrichtingssync van NEO naar Eduface is dus mogelijk. **Het besluit van vandaag, "deadline-sync vervalt", is daarmee waarschijnlijk te herzien.** Eduface kan de NEO-deadline lezen en tonen of afdwingen.
- **Niet geverifieerd:** hoe de LTI-resourcelink aan de NEO-assignment-ID gekoppeld wordt. Dat moeten Menno of Samuel nakijken.

### Webhooks (vraag 5): nog open
- `POST /webhooks` heeft alleen `event`, `target_url` en `recipe_id`. De eventnamen staan nergens in de documentatie. Of er een inlever- of cijfer-event bestaat is dus niet vast te stellen.

### Nieuw: `results` geeft antwoorden per vraag terug
- `GET .../assignments/{assignment_id}/results` geeft per vraag het `response` van de lerende als tekst, met `question_id`, `position`, `score`, `points` en `user_id`.
- Dat lijkt te gelden voor NEO-assessments met vragen. **Niet geverifieerd:** of open antwoorden daarbij zitten, en of het bruikbaar is voor de Exam Grader, waarbij een instelling in NEO toetst en Eduface de open antwoorden zou kunnen nakijken. Als dat werkt, is dat een route voor tentamens die geen bestandsuploads nodig heeft.

### Niet in dit document
- LTI-versie, Deep Linking, AGS, NRPS en een Asset Processor. De API-referentie dekt LTI niet. Vragen 4 en 6 aan Cypher blijven dus open.
- Of `teacher_comment` een lengtelimiet heeft of links toelaat.
