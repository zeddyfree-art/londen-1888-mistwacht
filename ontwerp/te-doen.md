# Te doen

## Stand

- **Fase 1 — speelbare kern:** klaar (29 nov 2026). Motor, 8 helden, 4 goden, 22 gewone godkaarten, 27 marktkaarten, Geest/Verlichting/Waanzin, vier moeilijkheden, opzetscherm, speelveld voor iPad, testbot, offline (PWA).
- **Fase 2 — gevoel en uitleg:** grotendeels klaar. De interactieve uitlegmodus voor een eerste potje staat nog open.
- **Fase 3 — meer inhoud:** klaar (29 nov 2026). Alle 12 goden met eigen regel, 28 helden met eigen beginkaart en vermogen, markt van 62 kaarten, bijzondere poorten. Beelden voor het weer en de Leugen staan nog in de beeldopdracht (deel C).
- **Fase 4 — veldtocht:** open.

## Laatste balansmeting (testbot, 60 potjes per god × aantal helden, 29 nov 2026)

| Stand | Winkans bot |
|---|---|
| Beginner | 79% |
| Normaal | 51% |
| Expert | 39% |
| Uitsterven | 16% |

Normaal per god: Azh-Ilareth 69%, Yth-Nemora 58%, Karathos 56%, Ommeth 54%, Nebet-Ankhu 54%, Morghast 50%, Sirrhae 49%, Ulvereth 46%, Ouroch 43%, Vathrûn 41%, Gul-Marrach 41%, Ysmara 40%.

De bot speelt simpel; mensen winnen waarschijnlijk vaker. Volledige cijfers: `ontwerp/balans.json`.

## Open punten

- [ ] **Septimus Crane** wint met de bot 66%, de andere helden 37–50%. Na echte potjes kijken of zijn Oude poort nog zwakker moet.
- [ ] **Azh-Ilareth** is de makkelijkste god (69%); dat past bij zwaarte 3, maar kan iets zwaarder.
- [ ] **4 helden** tegen Ysmara, Vathrûn en Ommeth ligt rond 30–40%; bij Gul-Marrach is 4 helden juist makkelijker dan 2. Na echte potjes opnieuw wegen.
- [ ] Beelden voor de zes weerkaarten en de Leugen (beeldopdracht deel C) ophalen en koppelen.
- [ ] Uitleg-modus voor het eerste potje.
- [ ] Fase 4: de beelden voor de veldtocht staan al in `art/veldtocht/`.

## Gedaan

- 2026-11-29: zes weerkaarten en Leugen geïllustreerd en gekoppeld. Boven Poort III en IV staat de schadebonus die geldt bij openen.

- 2026-11-29: **Fase 3 en balanspatch.** 8 nieuwe goden met eigen regel (Sterrenlicht, Kudde, Splinters, Weer, Betovering, Dertiende slag, Leugens, Koers) en elk 9 eigen kaarten. 20 nieuwe helden met eigen beginkaart en vermogen; daarbij een genezer (Benedict Ashcombe, naar Brama en Kadir), +1 Moed via een Poort (Cordelia's Bezieling, naar Soskel), Londen 7 laten herstellen bij 5 Moed (Paddy Flynn, naar Z'hana) en een Oude poort met Tekens (Septimus Crane, naar Gygar). Markt van 62 kaarten: 32 nieuw. Verstoorprijzen met kaarten, Moed of Lichaam. Alle 10 voorstellen uit de kaartanalyse doorgevoerd; Bloedsteen is weer occult. Verlicht is duidelijker: occulte kaarten (☾) tonen beide regels, de geldende licht op, en het spel meldt het als een held Verlicht raakt. Nieuw: `tools/opmaak.js` houdt de data compact.

- 2026-11-29: kaartanalyse en balanstest (`ontwerp/kaartanalyse.md`, nieuwe `tools/kaarttest.js`). Voorstellen staan daar; nog niet doorgevoerd.

- 2026-11-29: eigen Scheurbeeld voor Morghast in Mistwacht. Drie marktkaarten voor het opschonen van je hand en aflegstapel. Fluistering van de doden krijgt herstelkeuze buiten Verlichting.

- 2026-11-29: Fase 2 gecontroleerd. De kaartvlucht, spreukinslag, klokslag, godkaartanimatie en sfeermuziek per god zitten in het spel. Kaartdetails gaan met een tik open. De handleiding heeft het logboek vervangen, met kaarten, helden, goden, pictogrammen en regels gekoppeld aan de motor. De stapels zijn in te kijken, gespeelde kaarten krijgen een gekozen aflegvolgorde en acties zijn één voor één te herstellen.

- 2026-11-29: Poorten en handkaarten op één middenlijn. Andere helden tonen alleen hun grotere portret. Handkaarten en grotere monsterkaarten gebruiken pictogrammen. Voorbereide spreuken zijn leesbaar vóór het uitspreken. De stapel- en aflegaantallen van helden zijn weg. Big Ben klinkt en toont de gevolgen per held.

- 2026-11-29: instelbare markt, grotere Poorten, groene mist, pictogrammen, beurt herstellen en leesbare godkaart. Bloedsteen en vier dubbele Onheil-effecten aangepast. Zie [kaartcontrole en balans](kaartbalans.md).

- 2026-11-29: spreuken slepen van hand naar Kring en van Kring naar de god of een monster.

- 2026-11-29: vernieuwde start, opzet en speelveld. Geïllustreerde marktkeuze, solo met een ploeg of iPad doorgeven, meteen opslaan, toetsenbordbediening en korte animaties bij een kaart, schade en klokslag.

- 2026-11-29: alle 129 beelden uit de beeldopdracht opgehaald (`tools/art-drive.json`) en gekoppeld: godkaarten, Vloeken, beginkaarten, monsters, titel, opzet, kringen, fiches, icoon, klokslag-verslag, speelveld per god. Varianten: telkens A gekozen.

- 2026-11-29: beeldopdracht voor 123 beelden (`ontwerp/beeldopdracht.md`), Drive-map `mistwacht/` aangemaakt, `tools/haal-art.py` toegevoegd.

- 2026-11-29: eerste versie (fase 1).
