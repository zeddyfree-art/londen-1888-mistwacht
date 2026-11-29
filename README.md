# Londen 1888: Mistwacht

Een coöperatief kaartspel in de wereld van [Londen 1888](https://github.com/zeddyfree-art/londen-1888), naar de regels van **Aeon's End**. Eén tot vier helden houden samen de wacht tegen een ontwakende oude god. Je stapel wordt nooit geschud, Big Ben bepaalt wie er aan de beurt is, en wie te diep in het occulte kijkt, wordt Verlicht.

Zusje van [Londen 1888: Het Kaartspel](https://github.com/zeddyfree-art/londen-1888-kaartspel).

## Spelen

De site staat op GitHub Pages en werkt offline als app (*Zet op beginscherm* op de iPad). Speel op één liggende iPad. Bedien solo je hele ploeg of geef de iPad aan de volgende speler als de klok slaat.

Lokaal:

```
node tools/bouw.js
cd site && python3 -m http.server 8000
```

## Werken aan het spel

Lees eerst `CLAUDE.md` en `ontwerp/brief.md`.

| Wat | Waar |
|---|---|
| Spelregels (pure functies, geen DOM) | `app/motor/` |
| Handleiding (ook in het spel) | [Spelregels](ontwerp/regels.md) en [woordenlijst](ontwerp/woordenlijst.md) |
| Scherm, tikken, geluid | `app/scherm/` |
| Kaarten, helden, goden, moeilijkheid | `data/` |
| Data controleren | `node tools/controleer.js` |
| Testbot / balans | `node tools/testbot.js --potjes 100 [--god vathrun] [--helden 2] [--stand normaal] [--schrijf]` |
| Art en geluid ophalen | `node tools/kopieer-art.js ../londen-1888-kaartspel ../londen-1888` |
| Onderzoek Aeon's End | `ontwerp/aeons-end.md` |
| Wat er nog moet | `ontwerp/te-doen.md` |
