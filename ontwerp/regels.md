# Spelregels (zoals de motor ze uitvoert)

Houd dit gelijk met `app/scherm/regels-tekst.js`.

## Opzet

- Kies een god, 1–4 helden en een moeilijkheid. De markt: 9 stapels (3 kristallen waarvan één van 3 Ether, 2 artefacten, 4 spreuken). Kristallen 7 stuks per stapel, de rest 5.
- Elke held: 4 poorten (zie `data/helden.json`), beginhand van 5 en een trekstapel van 5 in vaste volgorde.
- **Godstapel:** drie lagen, onderop laag 3, bovenop laag 1, elk geschud. Per laag 3 eigen kaarten van de god plus gewone kaarten: laag 1 = 1/3/5/8, laag 2 = 3/5/6/7, laag 3 = 7 (voor 1/2/3/4 helden).
- **Klok:** 1 held: 3× held + vrije slag + 2× god. 2 helden: 2× elk + 2× god. 3 helden: 1× elk + vrije slag + 2× god. 4 helden: 1× elk + 2× god.
- **Moeilijkheid:** Beginner 12 Lichaam / 10 Geest / Londen 35 / god −10. Normaal 10/8/30/±0. Expert 10/8/30/±0 + extra regels van de god. Uitsterven 8/6/25/+10 + extra regels.
- **Aantal helden:** met 3 helden Londen +5 en god −5, met 4 helden Londen +10 en god −10 (afwijking van Aeon's End, gevonden met de testbot).

Bij de opzet kies je per soort hoeveel stapels er in de markt liggen. Minstens één per soort. De standaard is drie kristallen, twee artefacten en vier spreuken.

## Beurt van een held

1. **Uitspreken:** spreuken in poorten mogen; in een niet-open poort moeten ze. Spreuk naar de aflegstapel, dan het effect. Open poorten met een bonus (III en IV) geven +1 schade.
2. **Hoofdfase:** kristal/artefact/vloek spelen, kopen, Moed (2 Ether), afstemmen, openen (nodig × afstemprijs), voorbereiden (open poort of deze beurt afgestemd), ritueel verstoren, Waanzin verbannen (2 Ether), vermogen.
3. **Trekken:** gespeelde kaarten naar de aflegstapel (in de volgorde van spelen), aanvullen tot 5, Ether en Poortether vervallen.

Sleep de afbeelding van een spreuk uit je hand naar een vrije Poort die open of afgestemd is. Als je aan het begin van je beurt een spreuk met een doel mag uitspreken, kun je die uit de Poort naar een monster of de god slepen. Tikken werkt ook. **Herstel beurt** zet alle zetten van de huidige held terug naar het begin van diens beurt.

## Beurt van de god

1. Monsters en rituelen in volgorde van binnenkomst: monster doet zijn doorlopende effect (tenzij **stil**: dan slaat het over); ritueel −1, op 0 effect en weg.
2. Trek een godkaart. Onheil: effect, weg. Monster/ritueel: in spel. Is de stapel op: de god roert zich 3×.
3. Odile's Voorgevoel kan een getrokken Onheil of Ritueel afleggen. Aggie's Muur werkt als de klok de god aanwijst.

## Keuzes van de helden

Raakt een effect "een held naar keuze", of is er een gelijkspel bij "minste/meeste", dan kiezen de helden (`g.keuze`).

## Lichaam, Geest, bezwijken

- Gruwel → Geest. Geest ≤ helft = Verlicht. Geest 0 → Waanzin op de aflegstapel, Geest naar de helft.
- Lichaam 0 → bezweken: god roert zich 2×, held kiest een poort die breekt (spreuk erin naar de aflegstapel), Moed 0. Geen herstel meer. Schade/Gruwel op een bezweken held gaat ×2 naar Londen.

## Einde

- Winst: god op 0 Leven, of godstapel leeg en geen monsters/rituelen aan het eind van een beurt.
- Verlies: Londen 0, alle helden bezweken, of 8 doornwichten (Ysmara).
