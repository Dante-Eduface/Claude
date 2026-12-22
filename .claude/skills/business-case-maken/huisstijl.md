# Huisstijl van het A4-voorstel

Vastgelegd 29-10-2026, uit Dantes feedback tijdens het Academica-voorstel. Alles hieronder is een keer gecorrigeerd. Niet terugdraaien zonder dat Dante het vraagt.

## Opbouw van een pagina
- Kop: klein nummer (01, 02, ...) boven een titel van **één woord over de inhoud**. Geen soortnaam als "Managementsamenvatting"; de opening heet "Voorstel".
- Daaronder kaarten **onder elkaar**, van belangrijk naar minder belangrijk. Naast elkaar alleen voor een echte vergelijking (Nu tegenover Met Eduface).
- Rangorde zit in de kaartsoort, nooit in nummers: `primary` (getinte kaart, icoon op donkere tegel), `secondary` (lichte tint), `tertiary` (wit met rand).
- Een toelichtende tekst onder de kaarten is ondergeschikt: kleine tekst, streepje links, geen vlak.
- Voetnoten met een sterretje, heel klein, onder de grafiek waar ze bij horen.
- Geef elke pagina één eigen blikvanger (groot getal, poppetjes, balken per docent). Zonder blikvanger lijken pagina's op elkaar.
- Laat ruimte: A4 staand, marge 20 mm, liever een halflege pagina dan een volle.
- **Geen dunne lijn onder de kop.** Die leest als AI-sjabloon (Dante, 22-12-2026). In plaats daarvan staat de Eduface-hoed (`motor/hoed.png`, ook in `Design/Merk/logos/hoed_groen.png`) rechtsboven op elke pagina, 22 mm breed, volledig zichtbaar en op de rechtermarge uitgelijnd met de titel. Nooit buiten de pagina laten steken: Chromium krimpt dan de hele pagina bij het printen en op donkere pagina's komt een witte rand rechts en onder. `page()` zet hem er vanzelf op.
- **Geen conceptlabel in de voet.** Geen "Draft for validation" of datum onderaan. De voet heeft alleen de logo's en het paginanummer (Dante, 22-12-2026). Wat nog open is staat in gele `todo()`-blokken, niet in de voet.

## Afwisseling door het document
- **Om en om wit en donker**: oneven pagina's wit, even pagina's in het donkerblauw. Geen kopbalk op witte pagina's.
- **Eigen tint per onderdeel** voor de primary en secondary kaarten, allemaal binnen de blauwfamilie (zie `TINT` in `motor/bouwstenen.py`).

## Kleur
- **Sinds 21-12-2026: de huisstijl van de klant.** Hun hoofdkleur neemt de rol van het donkerblauw over, hun font die van League Spartan als dat past. De regels hieronder blijven gelden, met hun kleur in plaats van het blauw. Geen huisstijl te vinden? Dan het Eduface-blauw.
- De hoofdkleur (bij Academica donkerblauw `#000326`) is **accent**: tekst, iconentegels, de balk waar het om gaat, en de achtergrond van donkere pagina's. Nooit als groot vlak op een witte pagina.
- Verder alleen lichtere varianten van die kleur en wit.
- **Geen rood, groen of oranje.** Ook niet om een afwijking te markeren: gebruik donker tegenover licht, vet tegenover normaal.
- **Eén uitzondering: open punten.** Gaat het document eerst naar de champion, dan krijgt alles wat zij nog moet aanvullen of waar meer duidelijkheid over moet komen een geel blok (`todo()` in `motor/bouwstenen.py`). Zo valt het meteen op (Dante, 03-11-2026).
- Logo's van instellingen houden hun eigen kleuren. Op een donkere pagina staat het logo op een wit vlak.

## Typografie (vast, staat in `motor/style.css`)
| Wat | Maat |
|---|---|
| Paginatitel | 30 pt League Spartan |
| Kaarttitel | 17 pt League Spartan |
| Groot getal | 36 pt League Spartan |
| Lopende tekst | 12 pt Inter |
| Uitleg in kaart | 11 pt Inter |
| Labels, voetnoten | 9 pt Inter |
Nergens een andere maat. Een titel is overal even groot, ook als de kaart minder belangrijk is.

## Tekst
- Minder tekst: kop plus hooguit één regel per kaart. Dante zegt het als er meer bij moet.
- Geen visualisatie bij een kaart die niet de belangrijkste is, tenzij gevraagd.
- Verzonnen voorbeeldcijfers krijgen het woord "Voorbeeld" erbij.
- Rekensommen zelf narekenen (bedragen, percentages, gemiddelden) en het melden als de getallen elkaar tegenspreken.

## Pptx
- Altijd bewerkbare tekstvakken, nooit platte plaatjes van de pagina. Iconen en poppetjes zijn plaatjes.
- Tekstvakken nooit laten krimpen en nooit voorbij de marge laten lopen; korte regels krijgen wat speling omdat fontbreedte per programma verschilt.
- Zet een titel nooit naast iets dat eronder vastzit (meter, label). Andere programma's tonen League Spartan breder, dan breekt de titel een regel extra af en schuift hij eroverheen. Titel op een eigen regel over de volle breedte (gecorrigeerd 01-11-2026, risicoanalyse).
- Geen schaduwen (het standaardthema zet ze anders onder elk vlak).
- Paginanummer rechtsonder, logo instelling linksonder.
- Werkt het best in Canva; daar zitten League Spartan en Inter standaard in.
