# Te doen

## Stand

- **Fase 1 — speelbare kern:** klaar (29 nov 2026). Motor, 8 helden, 4 goden, 22 gewone godkaarten, 27 marktkaarten, Geest/Verlichting/Waanzin, vier moeilijkheden, opzetscherm, speelveld voor iPad, testbot, offline (PWA).
- **Fase 2 — gevoel en uitleg:** grotendeels klaar. De interactieve uitlegmodus voor een eerste potje staat nog open.
- **Fase 3 — meer inhoud:** open.
- **Fase 4 — veldtocht:** open.

## Laatste balansmeting (testbot, 40 potjes per god × aantal helden)

| Stand | Winkans bot |
|---|---|
| Beginner | 73% |
| Normaal | 44% |
| Expert | 31% |
| Uitsterven | 12% |

De bot speelt simpel; mensen winnen waarschijnlijk vaker. Volledige cijfers: `ontwerp/balans.json`.

## Open punten

- [ ] **Morghast met 3–4 helden** is veel te zwaar voor de bot (±5%). Opstaan van monsters bijstellen, of minder Leven bij meer helden.
- [ ] **Nebet-Ankhu** is voor de bot de makkelijkste (moeilijkheid 3), Morghast de zwaarste (5). Na echte potjes opnieuw wegen.
- [ ] Uitleg-modus voor het eerste potje.
- [ ] Fase 3 en 4: de beelden staan al in `art/` (onheil, rituelen, kaarten, veldtocht); alleen nog koppelen als die kaarten in de data komen.
- [ ] Fase 3: de andere 8 goden en 20 helden uit Londen 1888.

## Gedaan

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
