# Te doen

## Stand

- **Fase 1 — speelbare kern:** klaar (29 nov 2026). Motor, 8 helden, 4 goden, 22 gewone godkaarten, 27 marktkaarten, Geest/Verlichting/Waanzin, vier moeilijkheden, opzetscherm, speelveld voor iPad, testbot, offline (PWA).
- **Fase 2 — gevoel en uitleg:** open.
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
- [ ] Afleggen na je beurt: nu in de volgorde van spelen. In Aeon's End kies je zelf de volgorde (belangrijk omdat er nooit geschud wordt). Scherm om de volgorde te kiezen.
- [ ] Animaties: spreuk vliegt naar de god, godkaart draait om, schadegetallen.
- [ ] Uitleg-modus voor het eerste potje.
- [ ] Kaarten slepen naar een kring (nu: tikken op spreuk, dan op kring).
- [ ] Laatste speelde actie ongedaan maken (de motor is puur, dus een vorige `g` bewaren is genoeg).
- [ ] Eigen icoon voor Mistwacht (nu het oog van Het Kaartspel).
- [ ] Achtergrond voor Ysmara's scheur (`scheur/ysmara.jpg` bestaat nog niet; nu Covent Garden).
- [ ] Fase 3: de andere 8 goden en 20 helden uit Londen 1888.

## Gedaan

- 2026-11-29: beeldopdracht voor 123 beelden (`ontwerp/beeldopdracht.md`), Drive-map `mistwacht/` aangemaakt, `tools/haal-art.py` toegevoegd.

- 2026-11-29: eerste versie (fase 1).
