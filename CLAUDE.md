# Werkafspraken

- **Na elke aanpassing:** een pull request maken naar `main` en die zelf mergen. De workflow `.github/workflows/pages.yml` controleert de data, bouwt de site (`node tools/bouw.js`) en zet hem op GitHub Pages. Frédéric test de live versie zelf.
- **Bij elke update die spelers merken:** een nieuw bericht bovenaan `data/nieuws.json` (hoger `id`) en een regel in `ontwerp/te-doen.md`.
- **Alle teksten in het spel zijn Nederlands (B1).** Code, bestandsnamen en data-sleutels ook. Geen Engelse Aeon's End-woorden in de data: `tools/controleer.js` zoekt naar breach, aether, nemesis, gravehold, unleash en charge.
- **Vaste woorden:** gebruik overal de termen uit `ontwerp/woordenlijst.md` (Poort, Afstemmen, Ether, Moed, Uitspreken, Voorbereiden, Roert zich, Bezweken, Klokslag, …).
- **Handleiding:** schrijf de spelregels in `ontwerp/regels.md` en termen in `ontwerp/woordenlijst.md`. De build gebruikt die teksten in de wiki. Elk regelhoofdstuk linkt naar de motor. Als daar regels veranderen, pas het gekoppelde hoofdstuk bij dezelfde wijziging aan. De kaart-, goden- en heldenpagina’s lezen direct uit `data/`.
- **Bronnen:** clone `zeddyfree-art/londen-1888-kaartspel` en `zeddyfree-art/londen-1888` naast deze repo. `node tools/kopieer-art.js ../londen-1888-kaartspel ../londen-1888` haalt alle art en geluid die de data noemt.

# Documenten

- `ontwerp/brief.md`: de opdracht, de vertaling van Aeon's End naar Londen 1888, en de fasen.
- `ontwerp/aeons-end.md`: onderzoek naar de regels van het origineel (wiki + oud regelboek).
- `ontwerp/regels.md`: de spelregels zoals de motor ze uitvoert.
- `ontwerp/te-doen.md`: stand van de fasen, open punten, laatste balansmeting.
- `ontwerp/woordenlijst.md`: vaste woorden.
- `ontwerp/kaartanalyse.md`: vergelijking met Aeon's End, kaartscores uit `tools/kaarttest.js` en balansvoorstellen.
- `ontwerp/beeldopdracht.md`: alle beelden die nog gemaakt moeten worden (Drive-map `mistwacht/`), en hoe je ze ophaalt met `tools/haal-art.py`.

# Opbouw

- `app/motor/`: de spelregels als pure functies, zonder DOM. Eén toestand `g` als gewoon JSON-object (wordt in `localStorage` bewaard). Al het toeval via `motor/toeval.js` (seeded, `g.rng`).
  - `spel.js`: `maakSpel()`, `doe(g, actie)` → `{ g, ev }`. De beurt van de god en de klok lopen via een rij met stappen (`g.rij`); moeten de helden iets kiezen, dan staat er een `g.keuze` en wacht de rij op `{ type: "kies", waarde }`.
  - `effecten.js`: alle effectsoorten van helden- en godkaarten. Effecten zijn data.
  - `regels.js`: schade, Gruwel, Waanzin, bezwijken, trekken (nooit schudden!), einde van het spel.
  - `vermogens.js`: de vermogens van de helden.
  - `bot.js`: een eenvoudige speler voor de testbot.
- `app/scherm/`: tekent de toestand en vertaalt tikken naar acties. `spel-scherm.js` vraagt doelen en keuzes met kleine async-vragen en stuurt dan één actie naar de motor.
- `data/`: `kaarten.json` (heldenkaarten, markt, Waanzin, Vloeken), `helden.json`, `goden.json`, `godkaarten.json`, `standen.json` (moeilijkheid, godstapel per aantal helden, klokslagen).
- `tools/`: `controleer.js`, `testbot.js`, `bouw.js`, `kopieer-art.js`.

# Controleren voor een PR

```
node tools/controleer.js
node tools/testbot.js --potjes 50
node tools/bouw.js
```

Bekijk een schermwijziging altijd in de browser (`cd site && python3 -m http.server`) op 1180×820 (iPad liggend).
