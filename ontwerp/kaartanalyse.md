# Kaartanalyse en balanstest

*29 november 2026.* Alle kaarten van Mistwacht naast elkaar gelegd, vergeleken met de kaarten van Aeon's End, en gemeten met twee tests. **Nog niets aangepast**: dit zijn voorstellen.

## Hoe er gemeten is

- **`node tools/testbot.js --potjes 100 --schrijf`**: 6.400 potjes, alle goden × 1–4 helden × 4 moeilijkheden. Uitslag in `ontwerp/balans.json`.
- **`node tools/kaarttest.js --potjes 500 --schrijf`** (nieuw): elke held krijgt 1 exemplaar van één marktkaart in zijn beginstapel. Daarna dezelfde 500 potjes (zelfde zaadjes) vergelijken. Expert, 2 helden. Uitslag in `ontwerp/kaartbalans.json`.
- **Ijkpunt:** een *lege* kaart (doet niets) kost al **25 procentpunt** winst (36,6% → 11,2%). Omdat er nooit geschud wordt, verschuift elke extra kaart de hele volgorde van je stapel. Alle kaartscores hieronder zijn daarom gemeten **ten opzichte van die lege kaart**.
- **Beperking:** de bot speelt simpel. Hij levert nooit Moed in voor extra schade, kiest de aflegvolgorde niet slim en laat "zolang voorbereid"-spreuken niet bewust liggen. Kaarten die daarop leunen, scoren lager dan bij echte spelers.

## Wat Aeon's End als maatstaf gebruikt (basisdoos en War Eternal)

| Kost | Kristal (gem) | Artefact (relic) | Spreuk (spell) |
|---|---|---|---|
| 2 | Jade: 2 Ether | Flexing Dagger: volgende afstemming/opening 3 goedkoper, **of** vernietig: 1 schade | |
| 3 | Sifter's Pearl: 2 Ether + elke speler bekijkt zijn bovenste kaart (houden of afleggen). Dread Diamond: 2 Ether, leg een voorbereide spreuk af voor +1 | Unstable Prism: speel een kristal twee keer en vernietig het, **of** 2 Ether. Bottled Vortex: vernietig deze, vernietig tot 2 kaarten, trek 1 | Phoenix Flame: 2 schade, lever 1 Moed in voor +2. Spectral Echo: 2 schade, vernietig een kaart |
| 4 | Diamond Cluster: 2, tweede keer deze beurt +2. Searing Ruby: 2 + 1 alleen voor spreuken | Blasting Staff: spreek een spreuk uit die je deze beurt voorbereidde, +2 schade. Focusing Orb: stem een poort af van wie dan ook, **of** vernietig: Londen +3 | Ignite: 2 schade, een bondgenoot 1 Moed. Amplify Vision: stemt je goedkoopste poort af, 2 schade (+1 als alles open is). Lava Tendril: 3 schade, zolang voorbereid 1 schade per beurt |
| 5 | Burning Opal: 3 Ether, leg een kaart af → een bondgenoot trekt 1 | Mage's Talisman: jij en een bondgenoot elk 1 Moed | Essence Theft: 3 schade, leg een kaart af → iemand 1 leven. Dark Fire: leg tot 2 kaarten af, 3 schade per kaart. Feral Lightning: 3 schade, mag in een dichte poort zonder afstemmen |
| 6 | Clouded Sapphire: 3, eerste keer: een bondgenoot 1 Moed | Vortex Gauntlet: spreek de spreuk van een ander uit, terug naar zijn hand | Planar Insight: 2 + 1 per open poort. Chaos Arc: 3 + 2 per spreuk in een naastgelegen poort |
| 7 | | Temporal Helix: spreek de spreuk van een ander uit zonder afleggen | Consuming Void: vernietig tot 2 kaarten, 3 schade per kaart |
| 8 | | | Radiance: 5 schade, elke bondgenoot trekt 1 |

**Vaste lijn bij Aeon's End:** een kristal geeft (kost ÷ 2) Ether plus een klein extraatje; een spreuk doet ongeveer (kost − 1) schade, of minder met een extra effect. Veel artefacten hebben **twee standen** ("doe dit, **of** vernietig deze kaart en doe dat").

## Onze kaarten naast elkaar

### Kristallen

| Kost | Kaart | Δwinst | Oordeel |
|---|---|---|---|
| 2 | Rivierkristal (+2) | +47 | Klopt (= Jade). Per kostpunt de beste kaart van het spel, net als in Aeon's End. |
| 3 | Gitten rozenkrans (+2, of +1 en 1 Moed) | +47 | Klopt. |
| 4 | Bloedsteen (+2, vernietig een kaart) | +54 | Klopt. Maar: hij is niet meer occult (Codex verving het Verlicht-effect). Er is nu **geen enkel occult kristal**. |
| 4 | **Maansteen** (+2, +1 na een ander kristal) | **+66** | **Te sterk.** Na Kwarts (zit altijd in je hand) is het bijna altijd +3 voor 4. Daardoor is Obsidiaan (5) overbodig. |
| 5 | Kristallen schedel (+2, trek 1) | +65 | Klopt. |
| 5 | Obsidiaanspiegel (+3) | +66 | Kaal. Dezelfde winst als Maansteen, voor 1 meer. |
| 6 | Zonneschijf van Aton (+3, een held 1 Moed) | +75 | Klopt (= Clouded Sapphire). |

### Artefacten

| Kost | Kaart | Δwinst | Oordeel |
|---|---|---|---|
| 2 | **Laudanum** (+2 Geest, verban Waanzin) | **−0** | **Doet in de praktijk niets.** Even slecht als een lege kaart. |
| 3 | **Stormlantaarn** (stem gratis af) | **+13** | Zwak. Flexing Dagger kost 2 en heeft een tweede stand. |
| 3 | Wijwater (1 Lichaam, 2 Geest) | +19 | Zwak, maar herstel is situatief. Mag zo blijven. |
| 3 | Jade masker (+1 Ether, vernietig uit hand) | +21 | Klopt. |
| 4 | Necrologium (spreuk uit aflegstapel naar hand) | +20 | Iets zwak voor 4. |
| 4 | Kristallen gebedsmolen (vernietig zichzelf + 1 kaart, trek 2) | +31 | Klopt (= Bottled Vortex). |
| 5 | **Webley-revolver** (2 schade + 1 Ether) | **+60** | **Te sterk.** Schade zonder voorbereiden plus Ether; geen enkel artefact in Aeon's End doet dat voor 5. |
| 5 | Gewijde dolk (een held 2 Moed) | +26 | Zwak volgens de bot (die Moed matig benut). Aeon's End vraagt 5 voor 1 + 1 Moed. Laten staan of naar 4. |

### Spreuken

| Kost | Kaart | Δwinst | Oordeel |
|---|---|---|---|
| 3 | **"Poort" van zout en ijzer** | +32 | **Naamfout.** Bij het hernoemen Kring → Poort is de kaartnaam mee veranderd. Een cirkel van zout en ijzer is een *kring*. Terugzetten naar "Kring van zout en ijzer". (Zwak bij de bot omdat die geen Moed inlevert; is gelijk aan Phoenix Flame.) |
| 4 | Tarot (2, trek 1) | +54 | Klopt. |
| 4 | Pentagram (3) | +47 | Klopt. |
| 4 | **Mesmerisme** (2, monster slaat over) | **+38** | Zwak. Naar 3, of 3 schade. |
| 5 | Verbanning (3, +2 tegen monster) | +56 | Klopt. |
| 5 | Etherische projectie (3, 1 Moed) | +59 | Klopt. |
| 5 | Bloedoffer (4, 1 Gruwel; V: 6) | +64 | Sterk maar met prijs (Gruwel). Klopt. |
| 5 | Fluistering van de doden (3 + herstel; V: 5 + herstel) | +65 | Aan de sterke kant: beter dan alle spreuken van 6 behalve twee. |
| 6 | Kaars van terugkeer (4, vernietig) | +61 | Klopt. |
| 6 | **Astrale reis** (3, trek 2) | **+78** | **Te sterk.** Even goed als Grote verbanning (8). Twee kaarten trekken is extra sterk in een spel zonder schudden. |
| 6 | Wekroep van de klokken (2 god + 2 elk monster) | +66 | Klopt. |
| 6 | **Woord van sluiting** (3, zolang voorbereid +1) | **+47** | Zwak voor 6 (de bot benut de bonus slecht). Naar 5. |
| 7 | Sleutel van Salomo (5, 1 Moed) | +74 | Klopt. |
| 7 | Ontbinding (5; V: 4 god + 4 elk monster) | +71 | Klopt. |
| 8 | Grote verbanning (7) | +78 | Klopt. |

### Beginkaarten en helden

- **Opgerolde mouwen** (Aggie: +1 Ether **en** 1 Moed) is de sterkste eigen beginkaart: 1 Moed is 2 Ether waard.
- **Kristallen bol** (Odile: +1 Ether, je ziet de bovenste godkaart) is de zwakste: alleen informatie.
- **Winkans per held** (alle potjes): Pell 31%, Bridie 35%, Ezra 36%, Clementine 36%, Hu 37%, Odile 38%, Silas 38%, Aggie 38%. **Goed in balans**; alleen Pell blijft wat achter.

### Godkaarten: variatie

Van de 58 godkaarten draaien **18 effecten om schade aan Londen** en **14 om "de god roert zich"**. Weinig of niets:

- 1 kaart laat je kaarten afleggen, 1 raakt voorbereide spreuken, 1 kost Moed.
- **Geen** monster doet iets als het binnenkomt (`meteen`) of als het sterft.
- **Alle** rituelen verstoor je met Ether. Aeon's End kent ook "leg 2 kaarten af", "verlies Lichaam" of "lever Moed in".
- **Geen** kaart valt de markt aan (bewaar dat voor Gul-Marrach in fase 3).

## Wat Aeon's End heeft en wij missen

| Aeon's End | Bij ons | Voorstel |
|---|---|---|
| Spreuk die sterker wordt per open poort (Planar Insight) | Nee | "Hemelkaart": 2 schade + 1 per open poort. Past bij onze +1 van poort III en IV. |
| Spreuk die sterker wordt door spreuken ernaast (Chaos Arc) | Nee | Fase 3. |
| Kaarten afleggen/vernietigen voor schade (Dark Fire, Consuming Void) | Nee | **"Exorcisme"**: vernietig tot 2 kaarten uit je hand, 3 schade per kaart. Ideaal tegen Waanzin en Vloeken. |
| Zolang voorbereid: schade per beurt (Lava Tendril) | Nee (alleen Woord van sluiting) | Pentagram of een nieuwe spreuk. |
| Voorbereiden in een dichte poort zonder afstemmen (Feral Lightning) | Nee | Fase 3. |
| Spreuk die een poort afstemt (Amplify Vision) | Nee | Fase 3. |
| Kristal: bovenste kaart van iedereen bekijken, houden of afleggen (Sifter's Pearl) | Nee | **Sterk aanbevolen**: past precies bij "nooit schudden". |
| Kristal met Ether alleen voor spreuken (Searing Ruby) | Alleen Poortether (Pell) | Fase 3. |
| Artefacten met twee standen ("… **of** vernietig deze kaart: …") | Nee | Laudanum en Stormlantaarn zo verbeteren. |
| **Londen herstellen** met een marktkaart (Focusing Orb) | **Nee**: alleen Ezra en Pell | Belangrijk gat. Stormlantaarn: "stem gratis af, **of** vernietig deze kaart: Londen herstelt 3". |
| Spreuk van een ander uitspreken (Vortex Gauntlet, Temporal Helix) | Alleen Bridie's vermogen | Fase 3. |
| Spreuk die je deze beurt voorbereidde meteen uitspreken (Blasting Staff) | Nee | Fase 3. |

## Balans per god en aantal helden (Normaal, bot)

| | 1 held | 2 | 3 | 4 |
|---|---|---|---|---|
| Vathrûn | 66% | 51% | 46% | 34% |
| **Morghast** | 75% | **32%** | **12%** | **9%** |
| Ysmara | 68% | 58% | 41% | 36% |
| Nebet-Ankhu | 71% | 54% | 42% | 39% |

Per stand: Beginner 73%, Normaal 46%, Expert 38%, Uitsterven 14%. De curve klopt; drie dingen niet:

1. **Meer helden = veel moeilijker.** Elke held komt minder vaak aan de beurt en zijn stapel groeit trager. Proef: met god −10 Leven bij 3 helden en −20 bij 4 gaat Vathrûn met 4 helden van 34% naar **59%** (te veel). **Voorstel: −8 bij 3 helden, −15 bij 4 helden**, daarna opnieuw meten.
2. **Morghast is met 2+ helden te zwaar.** De schade komt vooral van monsters die blijven liggen (Lijkenrover, Smogslang, Pestdokter) en opstaan uit de knekelput. Ze vangen de schade op die anders naar de god zou gaan. Proeven: opstaan met ⅓ Leven helpt weinig (12% → 17% bij 3 helden); Leven 40 ook niet (→ 21%). **Voorstel:** een opgestaan monster staat op met ⅓ Leven **en zonder schild**, Morghast naar 45 Leven, en "De putten gaan open" alleen de laatste 2 monsters. Samen testen.
3. **Expert bij Nebet-Ankhu** is bijna even makkelijk als Normaal (met 2 helden zelfs makkelijker). De extra regel (1 Gruwel per Vloek) is te mild. **Voorstel:** Expert = 2 Gruwel per Vloek, en 10 Vloeken in plaats van 8.

## Voorstellen in één lijst

**Stand (29 nov 2026):** alle tien voorstellen zijn doorgevoerd, samen met fase 3. Exorcisme, Hemelkaart, verstoorprijzen met kaarten, Moed of Lichaam en monsters met een effect bij sterven zitten nu in het spel. Bloedsteen is weer occult (+3 Ether als je Verlicht bent). Kosten later bijgesteld: Gewijde dolk 4, Necrologium 3.

**Nu (kleine aanpassingen):**
1. "Poort van zout en ijzer" → **Kring van zout en ijzer**.
2. **Maansteen**: weer een occult kristal maken: "+2 Ether. **Verlicht:** +3 Ether en je herstelt 1 Geest."
3. **Obsidiaanspiegel**: "+3 Ether. Je mag een kaart uit je hand afleggen; doe je dat, dan trekt een andere held 1 kaart." (= Burning Opal)
4. **Laudanum**: "+2 Geest, verban een Waanzin. **Trek 1 kaart.**" (vervangt zichzelf, dus geen lege plek in je stapel)
5. **Stormlantaarn** (kost 2): "Stem een poort gratis af, **of** vernietig deze kaart: Londen herstelt 3."
6. **Webley-revolver**: "Doe 2 schade." (zonder +1 Ether)
7. **Mesmerisme** naar kost 3, **Woord van sluiting** naar kost 5.
8. **Astrale reis**: "Doe 3 schade. Trek 1 kaart. **Verlicht:** trek 2 kaarten en je krijgt 1 Moed."
9. **Aantal helden**: god −8 Leven bij 3 helden, −15 bij 4.
10. **Morghast**: zie hierboven. **Nebet-Ankhu Expert**: zie hierboven.

**Nieuwe kaarten (kan samen met fase 3):** Exorcisme (spreuk), Hemelkaart (spreuk), een Sifter's Pearl-kristal, 2–3 godkaarten met andere verstoorprijzen (kaarten afleggen, Lichaam, Moed) en 2 monsters met een effect bij binnenkomen of sterven.

**Bot verbeteren (voor betere metingen):** Moed inleveren voor extra schade, aflegvolgorde slim kiezen, "zolang voorbereid"-spreuken laten liggen.
