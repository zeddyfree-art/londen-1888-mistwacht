# Londen 1888: Mistwacht — opdracht

Een coöperatieve deckbuilder in de wereld van [Londen 1888](https://github.com/zeddyfree-art/londen-1888), gebouwd op de regels van **Aeon's End**. Eén tot vier helden verdedigen Londen tegen één ontwakende oude god. Je stapel wordt **nooit geschud**: je bepaalt zelf in welke volgorde kaarten terugkomen.

Zusje van [Londen 1888: Het Kaartspel](https://github.com/zeddyfree-art/londen-1888-kaartspel) (roguelike, één held). Mistwacht is anders: geen run over een kaart, maar één lang gevecht tegen een god, samen, op één iPad die je doorgeeft.

## Vaste keuzes

- **Spelers:** 1–4 helden op één scherm. Wie aan de beurt is, speelt. Solo met meerdere helden mag.
- **Horror-twist:** helden hebben **Lichaam** én **Geest**. Occulte kaarten worden sterker als je **Verlicht** bent (Geest op de helft of lager). Geest op 0 geeft een **Waanzin**-kaart.
- **Taal:** alles Nederlands, B1-niveau. Code, data-sleutels en bestandsnamen ook.
- **Stijl:** donkere olieverf, art en geluid uit de twee bestaande repo's.
- **Techniek:** zoals Het Kaartspel: vanilla JS-modules, geen bundler, PWA op GitHub Pages, motor als pure functies met seeded toeval, testbot zonder scherm.

## Van Aeon's End naar Londen 1888

| Aeon's End | Mistwacht | Toelichting |
|---|---|---|
| Breach mage | **Held** | 8 helden in fase 1 (2 per klasse), later alle 28 |
| Gravehold | **Londen** | 30 Leven. Op 0 verliezen de helden |
| Nemesis | **Oude god** | 4 goden in fase 1, later alle 12 |
| Life (mage) | **Lichaam** (10) | Op 0 is de held **Bezweken** |
| — | **Geest** (8) | Nieuw. Gruwel gaat van de Geest af |
| Breach | **Poort** | Krijtcirkel. Dicht → **Afstemmen** → **Open** |
| Aether | **Ether** | Victoriaanse 'lichtether'. Verdwijnt aan het eind van de beurt |
| Gem | **Kristal** | Geeft Ether |
| Relic | **Artefact** | Direct effect |
| Spell | **Spreuk** | **Voorbereiden** in een poort, volgende beurt **Uitspreken** |
| Charge | **Moed** | Vult het vermogen van de held |
| Unleash | **De god roert zich** | Per god anders |
| Nemesis attack | **Onheil** | Werkt één keer |
| Minion | **Monster** | Blijft met Leven (en soms **Schild**) |
| Power | **Ritueel** | Telt af; op 0 werkt het. Sommige kun je **Verstoren** |
| Turn order deck | **Klokslagen** | Big Ben slaat. Nooit geschud tot hij op is |
| Supply | **Markt** | Minstens één stapel per soort. Standaard 9 stapels: 3 kristallen, 2 artefacten, 4 spreuken |
| Corruption / exhausted | **Waanzin** / **Bezweken** | |

## Regels (fase 1)

Zie `ontwerp/regels.md` voor de volledige spelregels zoals de motor ze uitvoert, en `ontwerp/aeons-end.md` voor het onderzoek naar het origineel (nieuwste regels van de wiki, met de verschillen met de oude pdf).

## Fasen

### Fase 1 — Speelbare kern ✅ (deze eerste versie)
- Motor: klokslagen, beurtfasen (uitspreken, hoofdfase, trekken), poorten, ether, moed en vermogens, markt, god-beurt (monsters, rituelen, onheil), god roert zich, bezwijken, winnen/verliezen.
- Geest, Gruwel, Verlichting, Waanzin.
- 8 helden, 4 goden (Vathrûn, Morghast, Ysmara, Nebet-Ankhu), 22 gewone godkaarten, 27 marktkaarten.
- Moeilijkheid: Beginner, Normaal, Expert, Uitsterven.
- Opzetscherm zoals de Aeon's End-app: god kiezen (of willekeurig), 1–4 helden, markt willekeurig of zelf, moeilijkheid.
- Testbot met balansmeting per god, per aantal helden en per stand.

### Fase 2 — Gevoel en uitleg
- Animaties: kaart vliegt naar poort, spreuk slaat in, god-kaart draait om.
- Uitleg-modus voor het eerste potje (stap voor stap, zoals in de app: "Tik of sleep een spreuk naar een poort").
- Kaartdetail met een tik. Doorzoekbare handleiding met regels en links naar de motor.
- Trekstapel en aflegstapel bekijken. Zelf kiezen in welke volgorde gespeelde kaarten worden afgelegd.
- Sfeermuziek per god (staat al in `art/geluid/sfeer-*.mp3`).

### Fase 3 — Meer inhoud (klaar, 29 nov 2026)
- Alle 12 goden, elk met eigen mechaniek uit Londen 1888 (Ouroch's klokslagen, Gul-Marrach's koers, Sirrhae's bekoring, …).
- Alle 28 helden met eigen beginkaart en vermogen.
- Markt naar ±60 kaarten. Marktvoorstellen ("Beginners", "Veel ether", "Verlichting").
- Nieuwe art via `ontwerp/beeldinventaris.md`, nieuwe geluiden via ElevenLabs.

### Fase 4 — Veldtocht
- Een reeks van 4–5 gevechten met dezelfde helden (zoals Aeon's End *Legacy* / *Expedition*): na elke overwinning een marktkaart erbij, een litteken of een schat.
- Opslaan en verdergaan.

## Werkwijze voor Claude Code

1. Lees `CLAUDE.md` en `ontwerp/woordenlijst.md`.
2. Kijk in `ontwerp/te-doen.md` wat er open staat.
3. Spelregels horen in `app/motor/` (geen DOM). Kaarten zijn data in `data/`; effecten zijn kleine objecten die `app/motor/effecten.js` uitvoert.
4. Na elke regelwijziging: `node tools/controleer.js` en `node tools/testbot.js --potjes 500`.
5. Pull request naar `main`, zelf mergen. De workflow zet de site online.
