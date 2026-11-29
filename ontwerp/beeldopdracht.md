# Beeldopdracht: Londen 1888: Mistwacht

**Stand 29 november 2026: alles uit deel A en B is gemaakt en staat in `art/`.** Deel A en B1 zijn in het spel gekoppeld; B2–B4 worden gekoppeld zodra fase 3 en 4 de kaarten toevoegen. Nog open: A10.

*29 november 2026.* Alle beelden die Mistwacht nu mist (**deel A**), en alles wat we verwachten nodig te hebben voor fase 2 tot en met 4 (**deel B**). Wat hier niet staat, is er al (art uit Londen 1888 en Het Kaartspel) of wordt in CSS getekend.

## Samenvatting

| Groep | Aantal | Prioriteit | Wordt gebruikt voor |
|---|---|---|---|
| A1. Titel, opzet en icoon | 3 | **Nu** | Startscherm, opzetscherm, app-icoon |
| A2. Speelveld van Ysmara | 1 | **Nu** | Achtergrond als Ysmara de god is |
| A3. Beginkaarten | 3 | **Nu** | Kwarts, Vonk, Opgerolde mouwen |
| A4. Markt: kristallen | 2 | **Nu** | Rivierkristal, Maansteen |
| A5. Vloeken van Nebet-Ankhu | 4 | **Nu** | De vier soorten Vloek |
| A6. Gewone godkaarten: Onheil en Ritueel | 14 | **Nu** | In elke godstapel |
| A7. Eigen godkaarten van de 4 goden | 20 | **Nu** | Vathrûn, Morghast, Ysmara, Nebet-Ankhu |
| A8. Nieuwe monsters | 2 | **Nu** | Doornwicht, Hof onder de wortels |
| **Totaal deel A** | **49** | | |
| A9. Kringen en fiches | 6 | Mooi | Geschilderde kringen, Ether, Moed, Londen |
| B1. Klokslag en uitleg (fase 2) | 3 | Verwacht | Verslag na de beurt van de god, uitleg-modus |
| B2. Eigen godkaarten van de 8 andere goden (fase 3) | 48 | Verwacht | Azh-Ilareth, Ommeth, Karathos, Ulvereth, Sirrhae, Ouroch, Yth-Nemora, Gul-Marrach |
| B3. Markt: nieuwe kristallen en spreuken (fase 3) | 16 | Verwacht | Markt naar ±60 kaarten |
| B4. Veldtocht (fase 4) | 7 | Verwacht | Kaart en hoofdstukken van de veldtocht |
| **Totaal deel B** | **74** | | |
| C1. Weerkaarten van Ulvereth (fase 3) | 6 | **Nu** | Het weer dat elke godenbeurt valt |
| C2. De Leugen van Yth-Nemora (fase 3) | 1 | **Nu** | De dode kaart in de markt |

Volgorde als het abonnement bijna afloopt: **A6 → A7 → A3 → A5 → A1 → A2 → A4 → A8 → B2 → B3 → A9 → B1 → B4.**

## Wat je níet hoeft te maken

- **Helden.** Alle 28 portretten staan al in `art/helden/`. De eigen beginkaarten van de 20 helden voor fase 3 gebruiken de voorwerpen in `art/persoonlijk/` (52 stuks).
- **Goden.** Alle 12 portretten (`goden/`) zijn er. Scheurbeelden (`scheur/`) zijn er voor 10 goden; Ysmara (A2, gemaakt) en Morghast (A10) ontbraken.
- **Monsters van de 8 andere goden.** Alle 62 monsters en de 12 epische monsters staan in `art/monsters/`.
- **Artefacten.** In `art/spullen/` en `art/artefacten/` staan nog tientallen ongebruikte voorwerpen.
- **Spreuken.** 10 spreukbeelden uit Het Kaartspel zijn nog vrij (doodsmasker, gebed-mercurius, goud-uit-lood, helderziendheid, henochiaanse-aanroeping, ogen-nacht, spiegelgang, sympathiepop, wake-van-de-wachter, zegen-dunstan).
- **Waanzin, winst en verlies.** `waanzin/`, `scherm/dageraad.jpg` en `scherm/verzwolgen.jpg` zijn er al.
- **Tekst, getallen, kaartranden, tellers.** Die tekent het spel zelf.

---

## Werkwijze

1. Plak eerst de **prompt** uit de tabel, dan de **stijlregel**, dan de **vermijden-regel**. Verander de stijl- en vermijden-regel nooit, dan blijft alles één geheel met Londen 1888 en Het Kaartspel.
2. **Nooit tekst, letters of cijfers** in het beeld. Namen en getallen zet het spel erop.
3. **Formaat** staat boven elke groep. Lukt het exacte formaat niet, kies dan dezelfde verhouding (3:2, 1:1 of 16:9).
4. **Bestandsformaat:** PNG, met **precies** de bestandsnaam uit de tabel: kleine letters, streepjes, geen spaties, geen hoofdletters, geen versienummers. Dus `onheil/klauw-in-de-mist.png`, niet `Klauw in de mist (2).png`.
5. **Waar:** in de gedeelde Google Drive, in de map **`mistwacht/`** (https://drive.google.com/drive/folders/1-lt48sRoMIoqTvzk1ufqRbaukn9qFRml). Die staat in *Mijn Drive*, naast de mappen `kaartspel/` en `Londen1888-art/`. Alle submappen staan er al: `scherm`, `icoon`, `scheur`, `kaarten`, `vloeken`, `onheil`, `rituelen`, `monsters`, `kringen`, `fiches`, `veldtocht`. Het volledige pad wordt bijvoorbeeld:
   **Mijn Drive › mistwacht › onheil › klauw-in-de-mist.png**
6. **Kaartbeelden (3:2)** komen bovenaan een staande kaart en in een kleine kring. Houd het onderwerp **in het midden**, met lucht eromheen; links en rechts mag er iets af.
7. **Twee varianten?** Maak bij monsters en grote beelden (titel, opzet) twee varianten en noem de tweede `…-b.png` (bijvoorbeeld `scherm/titel-b.png`). Claude Code kiest dan of jij zegt welke. Bij voorwerpen is één poging genoeg.
8. **Daarna:** zeg in een sessie met Claude Code "de beelden staan in de Drive". Claude zet de Drive-ID's in `tools/art-drive.json`, draait `python3 -I tools/haal-art.py tools/art-drive.json` (maakt lichte JPG's in `art/<map>/<naam>.jpg`) en koppelt ze in `data/`.

### Stijlregel (achter elke prompt, ongewijzigd)

> Late-Victorian oil painting, 1888 London, rich dark palette of soot black, deep teal and oxblood, warm amber gaslight against cold green-grey fog, visible loose brushstrokes and canvas texture, dramatic chiaroscuro, slightly uncanny atmosphere, museum-quality academic painting

### Vermijden (achter elke prompt, ongewijzigd)

> no text, no letters, no captions, no watermark, no signature, no frame, no border, no modern objects, no photograph look, no 3D render, no anime, no gore

### Kleurtoets per soort godkaart

Zet dit stukje **voor** de stijlregel, zodat je in één oogopslag ziet wat voor kaart het is:

- **Onheil:** `dominant blood-red and ember tones, sense of sudden violence or catastrophe,`
- **Ritueel:** `dominant violet and sickly purple light, sense of slow ceremony and dread,`
- **Monster:** `dominant murky green and grey, the creature fills the centre of the image,`

---

# Deel A — nu nodig

## A1. Titel, opzet en icoon (3)

| Bestand | Formaat | Prompt |
|---|---|---|
| `scherm/titel.png` | 16:9, 2560 × 1440 | four Victorian figures seen from behind standing shoulder to shoulder on Westminster Bridge at night, a lantern raised, facing a towering wall of yellow-green fog rolling up the Thames, Big Ben looming above them with its clock face glowing faintly, something vast and dark half-visible inside the fog, the figures small against it, keep the centre of the sky empty and calm for a title |
| `scherm/opzet.png` | 16:9, 2560 × 1440 | a candlelit war room in an old Bloomsbury townhouse at night, a large table covered with a map of London, scattered tarot-like cards, brass instruments, a revolver, a violin case and a teapot, four empty chairs pulled back as if people just stood up, through the tall window the fog and the lit face of Big Ben, the room seen from slightly above, calm and dim so text can be read over it |
| `icoon/mistwacht.png` | 1:1, 1024 × 1024 | the glowing clock face of Big Ben seen close up through thick yellow-green fog, a single bright lantern flame in front of it, very simple bold shapes that still read at the size of a thumbnail, centred with a dark margin around it |

## A2. Speelveld van Ysmara (1)

1:1, 1024 × 1024. Wordt vervaagd als achtergrond van het speelveld gebruikt, net als de andere Scheurbeelden.

| Bestand | Prompt |
|---|---|
| `scheur/ysmara.png` | a crack in the cobblestones of a London street at night from which an ancient forest bursts upward, huge thorned hawthorn branches tearing through brick and gas lamps, pale blossom falling like snow, a throne of roots and thorns faintly visible deep inside the rift, children's shoes left at the edge |

## A3. Beginkaarten (3)

3:2, 1536 × 1024. Elke held heeft deze kaarten vanaf het begin; ze worden dus het vaakst gezien.

| Bestand | Kaart | Prompt |
|---|---|---|
| `kaarten/kwarts.png` | Kwarts (+1 Ether) | a single raw quartz crystal the size of a thumb resting on a worn wooden table, a faint cold cyan light glowing from inside it, candlelight from the side, shallow focus, dark background |
| `kaarten/vonk.png` | Vonk (1 schade) | a gloved hand snapping its fingers in the dark, a single small burst of pale blue-white spark leaping from the fingertips, faint smoke, everything else in deep shadow |
| `kaarten/opgerolde-mouwen.png` | Opgerolde mouwen (Aggie Pruitt) | strong freckled forearms of a Whitechapel washerwoman rolling up her sleeves above a steaming washtub, a scrubbing board and a bar of soap, warm lamplight, determined and calm |

## A4. Markt: kristallen (2)

3:2, 1536 × 1024. Kristallen geven Ether: laat altijd een licht **in** het voorwerp zien (koel cyaan, de kleur van Ether in het spel).

| Bestand | Kaart | Prompt |
|---|---|---|
| `kaarten/rivierkristal.png` | Rivierkristal | a cluster of grey-green crystals pulled from the Thames mud, still wet and dripping, a cold cyan glow inside them, resting on a mudlark's rag at low tide, fog behind |
| `kaarten/maansteen.png` | Maansteen | a pale moonstone set in a tarnished silver ring, a milky blue light shifting inside the stone, lying on a windowsill, the full moon blurred in the fog outside |

## A5. Vloeken van Nebet-Ankhu (4)

3:2, 1536 × 1024. Egyptische voorwerpen uit de vallei bij Thebe, die in een Londense kamer niet thuishoren. Zet voor de stijlregel: `dominant dusty ochre and dull gold, faint sickly green glow,`

| Bestand | Kaart | Prompt |
|---|---|---|
| `vloeken/vloek-zand.png` | Zand in de mond | fine desert sand pouring endlessly from the open mouth of a sleeping Victorian man in his bed, grains spreading across the white pillow, a single oil lamp |
| `vloeken/vloek-masker.png` | Masker van klei | a crude clay funeral mask with empty eye holes hanging on the wall of a London parlour where a family portrait used to be, cracks spreading from it into the wallpaper |
| `vloeken/vloek-scarabee.png` | Scarabee onder de huid | the back of a man's hand on a desk, the faint outline of a scarab beetle visible moving under the skin, an Egyptian amulet lying beside it, no blood, unsettling but not gory |
| `vloeken/vloek-naam.png` | Vergeten naam | a Victorian calling card on a silver tray whose engraved name is scratched out and replaced by an Egyptian cartouche with the face chiselled away, dust settling on it |

## A6. Gewone godkaarten: Onheil en Ritueel (14)

3:2, 1536 × 1024. Deze kaarten zitten in **elke** godstapel. Gebruik de kleurtoets **Onheil** of **Ritueel** uit de werkwijze.

| Bestand | Kaart | Soort | Prompt |
|---|---|---|---|
| `onheil/gerucht.png` | Gerucht | Onheil | a crowded East End street at night where every passer-by is whispering into another's ear, faces turned away, a torn newspaper blowing past, one shadowy figure with no face at the centre listening |
| `onheil/klauw-in-de-mist.png` | Klauw in de mist | Onheil | a huge pale claw with too many joints reaching out of thick yellow fog toward a lone gentleman with a cane under a gas lamp, he has not seen it yet |
| `onheil/iets-roert-zich.png` | Iets roert zich | Onheil | the cobbled street of a London alley bulging upward as if something enormous breathes beneath it, cracks of faint red light between the stones, a dropped lantern rolling away |
| `rituelen/teken-op-de-deur.png` | Het teken op de deur | Ritueel | a strange sigil painted in dripping dark paint on the door of a terraced house, candles lit on the doorstep in a circle, the street empty, every window dark |
| `onheil/slapeloze-nacht.png` | Slapeloze nacht | Onheil | a man sitting upright in bed at three in the morning, eyes wide open, a candle burnt down to a stub, papers and books thrown on the floor, a shadow at the window |
| `onheil/verstoring.png` | Verstoring | Onheil | chalk circles drawn on a wooden floor being smeared and broken by a sudden gust of black wind, scattered spell cards and a toppled candle, sparks dying |
| `rituelen/bloedmaan.png` | Bloedmaan | Ritueel | a huge blood-red moon over the rooftops and chimneys of London, hooded figures standing on the roofs in a ring with raised arms, red light falling on the fog |
| `onheil/gekte.png` | Gekte | Onheil | a respectable Victorian drawing room where every person at a dinner party is laughing uncontrollably, faces twisted, wine spilling, a mirror on the wall showing them all screaming instead |
| `onheil/diepe-slaap-verstoord.png` | Diepe slaap verstoord | Onheil | workmen digging a new underground railway tunnel fleeing in panic as their pickaxes break through into an ancient chamber, a vast eyelid of stone beginning to open in the dark |
| `onheil/uitwissing.png` | Uitwissing | Onheil | a London street seen from above being swallowed by a spreading circle of absolute black fog, houses and lamps fading into nothing at its edge, tiny figures running |
| `rituelen/einde-van-de-nacht.png` | Het einde van de nacht | Ritueel | Big Ben seen from below, its clock hands moving backwards, a ring of black-robed figures in Parliament Square chanting with raised arms, the sky the colour of a bruise with no dawn coming |
| `onheil/ondergang.png` | Ondergang | Onheil | a row of terraced houses collapsing into a sinkhole in the street, gas lamps falling, a torrent of fog pouring upward from the hole like smoke from a chimney |
| `rituelen/verzwelgen.png` | Verzwelgen | Ritueel | a vast whirlpool of fog over the Thames turning slowly like a mouth, small boats and lights being drawn toward its dark centre, cultists on the embankment with torches |
| `onheil/doodsklok.png` | Doodsklok | Onheil | a church bell tower at night with its bell swinging on its own, ropes hanging loose, black birds bursting from the belfry, a single figure in the street below covering his ears |

## A7. Eigen godkaarten van de 4 goden (20)

3:2, 1536 × 1024. Kleurtoets **Onheil** of **Ritueel** zoals aangegeven.

### Vathrûn, die onder de rivier ademt

| Bestand | Kaart | Soort | Prompt |
|---|---|---|---|
| `onheil/hoogwater.png` | Hoogwater | Onheil | the Thames rising over the embankment wall at Wapping at night, black water flooding the street and swirling around gas lamps, a mooring rope snapping, a pale shape under the surface |
| `rituelen/zuiging.png` | Zuiging | Ritueel | the river at St Katharine Docks being slowly sucked downward into a dark spiral, moored ships tilting toward it, the water level dropping to show ancient slimy stones and bones |
| `onheil/springvloed.png` | Springvloed | Onheil | a towering wave of brown river water and fog crashing over the quays of Southwark, barrels and crates flying, dockworkers running, green light inside the wave |
| `rituelen/het-slib-ademt.png` | Het slib ademt | Ritueel | the exposed Thames mud at low tide heaving up and down like a giant chest breathing, bubbles bursting, drowned men's hats and bottles rising from it, a fog-shrouded bridge behind |
| `onheil/zwijgende-stroom.png` | Zwijgende stroom | Onheil | a sewer tunnel under London where the water flows uphill in perfect silence, a sewer man's lantern lying abandoned on the walkway, faint faces in the black water |

### Morghast, de Slaper in de knekelputten

| Bestand | Kaart | Soort | Prompt |
|---|---|---|---|
| `onheil/graafwerk.png` | Graafwerk | Onheil | navvies digging a railway cutting under the City at night uncovering a wall of skulls packed in lime, their shovels frozen mid-swing, lanterns trembling |
| `rituelen/pestputten.png` | De putten gaan open | Ritueel | a ring of old plague pits in a churchyard splitting open one by one, pale lime dust rising like smoke, a bishop's crook planted in the centre, hooded figures with bells |
| `onheil/dodenmars.png` | Dodenmars | Onheil | a silent procession of figures in 1665 burial shrouds walking through a foggy Spitalfields street, the living pressing themselves against doorways, no faces visible, no gore |
| `onheil/de-slaper-draait.png` | De Slaper draait zich om | Onheil | a cross-section view deep under London of a colossal sleeping shape made of bones and earth turning over in its sleep, the streets and houses above it tilting and cracking |
| `rituelen/kalkput.png` | Kalkput | Ritueel | a deep pit of glowing white quicklime under a railway arch, smoke rising, cultists in leather aprons pouring sacks into it while chanting, a burning white light on their faces |

### Ysmara, de Doornkoningin

| Bestand | Kaart | Soort | Prompt |
|---|---|---|---|
| `onheil/meidoornkind.png` | Meidoornkind | Onheil | a small child in a nightgown standing barefoot in a foggy street at midnight, hawthorn twigs growing from her hair, her back to us, walking toward a dark park gate that is overgrown with thorns |
| `rituelen/doornenhaag.png` | Doornenhaag | Ritueel | a thick hedge of black hawthorn growing across a Hampstead lane overnight, white blossom on it, small shoes and ribbons caught in the thorns, moonlight |
| `onheil/het-woud-roept.png` | Het woud roept | Onheil | the trees of a Chelsea garden square bending toward one house, their branches reaching through the windows, a nursery inside with empty beds, the curtains streaming outward |
| `rituelen/koningin-houdt-hof.png` | De Koningin houdt hof | Ritueel | an underground hall of roots and earth beneath Covent Garden lit by pale glowing blossom, small thorn creatures kneeling in rows before an empty throne of twisted hawthorn |
| `onheil/koude-doorns.png` | Koude doorns | Onheil | a London street covered in frost overnight where every railing and lamp post has sprouted long icy thorns, a frozen policeman's helmet in the snow, breath steaming in the cold |

### Nebet-Ankhu, de farao zonder gezicht

| Bestand | Kaart | Soort | Prompt |
|---|---|---|---|
| `onheil/het-gezicht-dat-ontbreekt.png` | Het gezicht dat ontbreekt | Onheil | a gallery of Victorian family portraits on a staircase wall where every painted face has been smoothly erased to blank canvas, a candle held up by an unseen hand |
| `rituelen/canope.png` | De canope breekt | Ritueel | an Egyptian canopic jar on a museum display table cracking open, dark sand and a faint green mist pouring out across the glass case, a museum guard's lantern on the floor |
| `onheil/woord-van-de-farao.png` | Woord van de farao | Onheil | the faceless golden mask of a pharaoh looming in the dark above a London bedroom, sound waves of sand rippling from where its mouth should be, the sleepers below clutching their ears |
| `onheil/de-naamloze-spreekt.png` | De Naamloze spreekt | Onheil | a huge seated Egyptian statue with its face chiselled away rising out of the fog over the British Museum, its stone hand opening, the columns of the museum cracking |
| `rituelen/dodenboek.png` | Dodenboek | Ritueel | an ancient papyrus scroll unrolling by itself across a long library table, its painted figures moving, candles burning green, a scholar collapsed asleep in his chair |

## A8. Nieuwe monsters (2)

1:1, 1024 × 1024. Kleurtoets **Monster**. Maak twee varianten (`-b.png`).

| Bestand | Kaart | Prompt |
|---|---|---|
| `monsters/doornwicht.png` | Doornwicht | a tiny goblin-like creature the size of a cat made of hawthorn twigs and white blossom, with the round curious eyes of a child, crouching on a wet cobblestone, a small crowd of them half-hidden in the fog behind |
| `monsters/hof-onder-de-wortels.png` | Hof onder de wortels | a towering knight-like figure made entirely of ancient roots, thorns and moss, wearing a crown of pale hawthorn blossom, rising out of a broken London cellar floor, lanterns of glowing fungus hanging from its arms |

## A9. Kringen en fiches (6) — mooi, niet nodig

Op een **zuiver zwarte achtergrond** (het spel zet ze er met een lichtfilter op, dus zwart wordt doorzichtig). 1:1, 1024 × 1024, voorwerp gecentreerd met ruime marge.

| Bestand | Prompt |
|---|---|
| `kringen/kring-dicht.png` | a circle of white chalk and salt drawn on a pure black floor, seen straight from above, small occult symbols around its edge, unlit and cold, pure black background |
| `kringen/kring-open.png` | a circle of white chalk on a pure black floor seen straight from above, blazing from inside with warm golden-orange light like a furnace door, sparks rising, pure black background |
| `fiches/ether.png` | a single small sphere of cold cyan light floating, wisps of luminous vapour around it, seen straight on, pure black background |
| `fiches/moed.png` | a small round gold medal with a lantern embossed on it, warm glint, seen straight on, pure black background |
| `fiches/londen.png` | a small round brass token embossed with the silhouette of Big Ben and the dome of St Paul's, seen straight on, pure black background |
| `fiches/getij.png` | a small round tin token showing stylised waves of the Thames, a drop of water on it, seen straight on, pure black background |

---

## A10. Speelveld van Morghast (1) — in het spel

1:1, 1024 × 1024. Zelfde gebruik als A2.

| Bestand | Prompt |
|---|---|
| `scheur/morghast.png` | a rift torn open in the floor of a railway tunnel under the City of London, below it a vast pit of bones packed in white lime going down into darkness, something enormous and pale curled asleep at the bottom, workmen's lanterns and abandoned shovels at the edge |

---

# Deel B — verwacht nodig

## B1. Klokslag en uitleg — fase 2 (3)

| Bestand | Formaat | Prompt |
|---|---|---|
| `scherm/klokslag.png` | 3:2, 1536 × 1024 | the inside of the Big Ben clock tower at night, the huge bell swinging, gears and the back of the illuminated clock face, a brass pendulum, motes of dust in amber light |
| `scherm/beurt-god.png` | 3:2, 1536 × 1024 | the shadow of something vast and many-limbed falling across the glowing clock face of Big Ben from behind, fog swirling, the city below dark |
| `scherm/uitleg.png` | 3:2, 1536 × 1024 | an old occultist's hands showing a younger person how to draw a chalk circle on a wooden floor, a book of diagrams open beside them, warm candlelight, a teaching moment, faces out of frame |

## B2. Eigen godkaarten van de 8 andere goden — fase 3 (48)

3:2, 1536 × 1024. Elke god krijgt 6 nieuwe kaarten (2 per laag). Hun monsters bestaan al. **Claude Code: gebruik precies deze kaart-ID's** als je de goden in `data/godkaarten.json` zet. Kleurtoets **Onheil** of **Ritueel**.

### Azh-Ilareth, de ster die te veel is

| Bestand | Laag | Soort | Prompt |
|---|---|---|---|
| `onheil/sterrenval.png` | 1 | Onheil | shards of violet-white starlight falling like hail onto the rooftops of Mayfair, people looking up with shielded eyes, burn marks glowing on the slates |
| `rituelen/tekenen-op-muren.png` | 1 | Ritueel | a sleepwalking woman in a nightgown drawing the same star symbol over and over on the walls of her room with charcoal, hundreds of them, moonlight through the window |
| `onheil/spiegel-toont-de-hemel.png` | 2 | Onheil | a gilt salon mirror in Mayfair showing a sky of alien constellations instead of the room, a lady recoiling, the candles in the room bending toward the glass |
| `rituelen/het-vers-dat-niemand-schreef.png` | 2 | Ritueel | a poet asleep at his desk while his own hand keeps writing pages of verse in violet ink, the pages floating up toward the open window and a bright wrong star |
| `onheil/de-ster-komt-dichterbij.png` | 3 | Onheil | a huge white star with a sickly violet rim hanging low over Hampstead Heath, far too close, the grass silvered, a telescope fallen over, everyone's shadow pointing toward it |
| `rituelen/sterrenwacht.png` | 3 | Ritueel | a domed private observatory at night where robed astronomers chant in a circle around a great brass telescope aimed at a violet star, the dome open to a shattered sky |

### Ommeth, de Herder die zijn kudde telt

| Bestand | Laag | Soort | Prompt |
|---|---|---|---|
| `onheil/de-psalm.png` | 1 | Onheil | a procession of grey-clothed people singing in the fog of an East End street, mouths open in unison, lantern on a shepherd's crook at the front, windows opening as people lean out listening |
| `rituelen/naamloze-kudde.png` | 1 | Ritueel | a crowded mission hall where every person wears the same plain grey smock and holds a name card that has been left blank, candles on long tables, a preacher's empty pulpit |
| `onheil/de-processie-groeit.png` | 2 | Onheil | a seen-from-above endless line of lantern-carrying people winding through the streets of Whitechapel like a river of small lights, joining from every doorway |
| `rituelen/de-telling.png` | 2 | Ritueel | a tall shepherd figure in a black coat touching the heads of kneeling people one by one in a dark chapel, each touched person's eyes turning blank and calm |
| `onheil/de-kudde-zwijgt.png` | 3 | Onheil | a vast silent crowd filling Trafalgar Square in the fog, all turned the same way, motionless, a single child in the middle looking back at us |
| `rituelen/het-lichaam-van-de-menigte.png` | 3 | Ritueel | a crowd of people pressed together so tightly in a dark warehouse that their shapes merge into one huge many-headed figure, candles around it, no gore |

### Karathos, de Verdeelde die heel wil worden

| Bestand | Laag | Soort | Prompt |
|---|---|---|---|
| `onheil/splinters-roepen.png` | 1 | Onheil | four ancient relics in one glass museum case glowing and straining toward each other, the glass cracking, a night guard backing away with his lantern |
| `rituelen/de-vitrine.png` | 1 | Ritueel | a museum conservator kneeling before a velvet-lined case at night arranging seven broken fragments into a shape, his hands trembling, a Templar cross carved on the case |
| `onheil/het-genootschap-jaagt.png` | 2 | Onheil | men in top hats with dark lanterns forcing open a display case in the British Museum at night, a ledger and a knife on the floor, statues watching |
| `rituelen/zeven-stukken.png` | 2 | Ritueel | seven fragments of a black relic floating in a circle above an altar in a crypt, threads of pale light connecting them, hooded Templar figures kneeling |
| `onheil/de-splinter-breekt-los.png` | 3 | Onheil | a shard of black stone tearing itself out of a gentleman's hand and flying through a window, glass exploding outward, papers swirling in the study |
| `rituelen/heel-worden.png` | 3 | Ritueel | the seven fragments of a relic fusing together in a burst of cold white light in the great hall of the British Museum, the floor cracking in a star shape, columns trembling |

### Ulvereth, de Hemel die omslaat

| Bestand | Laag | Soort | Prompt |
|---|---|---|---|
| `onheil/de-theems-bevriest.png` | 1 | Onheil | the Thames frozen solid overnight in November, ships locked in the ice, a frost fair of tents half built, shapes frozen beneath the clear ice under people's feet |
| `rituelen/de-barometer.png` | 1 | Ritueel | a tall brass barometer in a Hampstead study with its needle spinning past the end of the scale, frost spreading across the window, a scientist staring |
| `onheil/onweer-boven-de-city.png` | 2 | Onheil | violet lightning striking the dome of St Paul's again and again, the bolts forming the shape of a hand, people sheltering in doorways in hammering rain |
| `rituelen/weermakers.png` | 2 | Ritueel | figures with copper staffs on a rooftop in a storm, lightning conductors and wires strung between chimneys, a churning cloud spiral directly above them |
| `onheil/de-mooiste-dag.png` | 3 | Onheil | an impossibly perfect golden autumn afternoon in a London park, people lying on the grass smiling with closed eyes, too still, a single cloud shaped like an eye overhead |
| `rituelen/de-hemel-slaat-om.png` | 3 | Ritueel | the sky over London literally turning upside down like a bowl, clouds and stars pouring sideways, buildings casting shadows in all directions at once |

### Sirrhae, de Stem achter de waaier

| Bestand | Laag | Soort | Prompt |
|---|---|---|---|
| `onheil/een-uitnodiging.png` | 1 | Onheil | a black-edged invitation card on a silver salver in a gentleman's hallway, a single dark feather on it, scent like visible violet smoke rising from the card |
| `rituelen/de-salon.png` | 1 | Ritueel | an opulent Mayfair salon at midnight full of entranced guests all turned toward a woman hidden behind a large black lace fan, only her eyes visible, candles in mirrors |
| `onheil/betoverd.png` | 2 | Onheil | a young member of parliament standing in the House of Commons mid-speech with a dreamy smile and empty eyes, a lace fan reflected in his spectacles, colleagues uneasy |
| `rituelen/de-gunst.png` | 2 | Ritueel | a gloved hand offering a single red rose across a candlelit table, the other hand behind the back holding a contract and a quill, a fan resting between them |
| `onheil/de-dichter-zwijgt.png` | 3 | Onheil | a famous poet sitting at his desk surrounded by blank pages, his pen dropped, staring at a fan-shaped shadow on the wall with an adoring smile |
| `rituelen/het-bal-zonder-einde.png` | 3 | Ritueel | a grand ballroom where the dancers have clearly been dancing for days, exhausted, dresses torn, shoes worn through, still smiling, an orchestra of masked musicians |

### Ouroch, de Dertiende Slag

| Bestand | Laag | Soort | Prompt |
|---|---|---|---|
| `onheil/de-dertiende-slag.png` | 1 | Onheil | the face of Big Ben at night with thirteen hour marks instead of twelve, the hands pointing to the extra one, birds frozen in mid-air around the tower |
| `rituelen/tandwielen-in-het-brood.png` | 1 | Ritueel | a baker in Spitalfields breaking open a fresh loaf and finding tiny brass gears and springs inside, more loaves on the shelves ticking softly |
| `onheil/het-verloren-uur.png` | 2 | Onheil | a gentleman checking his pocket watch on a street corner, the watch face empty, his own shadow on the wall an hour behind him, still walking |
| `rituelen/greenwich.png` | 2 | Ritueel | the Royal Observatory at Greenwich at night, the red time ball dropping on the roof, robed figures around the meridian line on the ground winding giant keys |
| `onheil/twintig-jaar-te-laat.png` | 3 | Onheil | a crowd of pale people in clothes twenty years out of fashion walking purposefully through a modern 1888 street, all checking their watches, no one sees them |
| `rituelen/de-klok-van-westminster.png` | 3 | Ritueel | inside an enormous clockwork chamber beneath Westminster, cultists chained to the rotating gears like galley slaves, a thirteenth bell being cast in molten bronze |

### Yth-Nemora, de Leugen die rondgaat

| Bestand | Laag | Soort | Prompt |
|---|---|---|---|
| `onheil/extra-editie.png` | 1 | Onheil | a newsboy on a foggy corner holding up a newspaper whose front page is a smear of shifting ink, a crowd grabbing copies, each reader's face twisting into the same expression |
| `rituelen/de-drukpers.png` | 1 | Ritueel | a printing press in a cellar on Fleet Street running by itself at night, sheets flying out printed in black and violet ink, the typesetter asleep at his case |
| `onheil/valse-getuige.png` | 2 | Onheil | a witness in a police station swearing on a Bible, a second faint transparent version of him behind him saying something else, a detective frowning |
| `rituelen/het-spoor-van-gisteren.png` | 2 | Ritueel | fresh muddy footprints appearing by themselves on the pavement of an empty alley, leading to a door that was bricked up years ago, a police lantern on them |
| `onheil/heel-londen-gelooft-het.png` | 3 | Onheil | an enormous crowd outside a newspaper office reading posted bulletins in the rain, every face lit with the same terrified certainty, posters peeling into dark wings |
| `rituelen/de-redactie.png` | 3 | Ritueel | a newspaper editor's office at midnight with a faceless figure dictating to a dozen clerks writing in unison, the walls papered with headlines that melt into eyes |

### Gul-Marrach, de Onzichtbare Hand

| Bestand | Laag | Soort | Prompt |
|---|---|---|---|
| `onheil/de-koers-stijgt.png` | 1 | Onheil | a price board in a Victorian corn exchange with chalked figures rising on their own, the chalk moving without a hand, merchants staring, bread in a basket turning to stone |
| `rituelen/het-grootboek.png` | 1 | Ritueel | an enormous leather ledger open on a counting-house desk at night, its columns of figures writing themselves in red ink, a clerk asleep with ink-stained fingers |
| `onheil/de-deurwaarder-klopt.png` | 2 | Onheil | the shadow of a bailiff with a tall hat and a cudgel falling across the door of a poor family's room, the family huddled by a cold fireplace, a summons on the floor |
| `rituelen/onder-de-bank.png` | 2 | Ritueel | the vaults beneath the Bank of England, gold bars stacked to the ceiling, a vast dark shape coiled among them, bankers in frock coats bowing before it with lanterns |
| `onheil/de-markt-is-nerveus.png` | 3 | Onheil | panic on Threadneedle Street, a crowd of clerks and brokers running, papers swirling in the air like a storm, a huge transparent hand closing over the street from above |
| `rituelen/alles-heeft-een-prijs.png` | 3 | Ritueel | a long queue of Londoners at a counter in a dark office handing over small precious things, a wedding ring, a child's toy, a lock of hair, a hand behind the grille taking them |

## B3. Markt: nieuwe kristallen en spreuken — fase 3 (16)

3:2, 1536 × 1024. **Kristallen:** altijd een koel cyaan licht in het voorwerp. **Spreuken:** het moment van de spreuk, handen en licht, geen gezichten nodig.

| Bestand | Soort | Prompt |
|---|---|---|
| `kaarten/kolenkristal.png` | Kristal | a lump of coal from a London coal scuttle splitting open to reveal glittering cyan crystals inside, warm firelight from the side |
| `kaarten/gaslichtsteen.png` | Kristal | a gas lamp mantle replaced by a glowing cyan crystal in a brass street lamp, fog all around, the light far too clear for gas |
| `kaarten/spiritistenglas.png` | Kristal | an upturned wine glass on a seance table with a small cyan flame burning inside it, fingertips resting on the glass, letters of a board blurred in darkness |
| `kaarten/smaragd-van-de-maharadja.png` | Kristal | a large cut emerald in an ornate Indian gold setting lying on a dark velvet cushion, cold cyan light burning in its heart |
| `kaarten/ijskristal.png` | Kristal | a perfect hexagonal ice crystal the size of a hand frozen onto a London window pane, glowing cyan from within, a frozen street outside |
| `kaarten/opaal-uit-thebe.png` | Kristal | a fiery opal set in an Egyptian scarab of lapis and gold, its colours shifting toward cold cyan, resting in a bed of desert sand |
| `kaarten/kwartsklok.png` | Kristal | a skeleton clock under a glass dome whose escapement is a glowing cyan crystal, tiny gears catching the light, on a mantelpiece |
| `kaarten/geslepen-diamant.png` | Kristal | a single large brilliant-cut diamond held in a jeweller's tweezers under a loupe, splitting the lamp light into cold cyan rays |
| `kaarten/kettingbliksem.png` | Spreuk | a bolt of white-blue lightning leaping from an outstretched palm and forking between several dark shapes in a foggy alley |
| `kaarten/lantaarn-van-de-wachter.png` | Spreuk | a raised hand lantern blazing with sudden white light that drives back a wall of black fog, shadows of creatures recoiling at the edge of the beam |
| `kaarten/zegel-van-zeven-kaarsen.png` | Spreuk | seven candles in a circle flaring up at once into tall white flames, sigils of light rising between them, a dark shape caught in the middle |
| `kaarten/vuur-van-sint-elmo.png` | Spreuk | pale blue flames dancing along the rigging of a ship moored on the Thames, then streaming in a ribbon toward the fog, sailors staring up |
| `kaarten/ijzeren-woord.png` | Spreuk | an old priest's mouth open mid-word, the sound shown as a ring of iron-grey light rippling outward and cracking the cobblestones, his hand raised |
| `kaarten/spiegelslag.png` | Spreuk | a hand mirror held up in a dark corridor reflecting a blast of light back at a monstrous silhouette, the glass splintering outward |
| `kaarten/bezwering-van-de-rivier.png` | Spreuk | a woman kneeling on the Thames foreshore at night with her hands in the water, the river rising in a spiralling column of silver light before her |
| `kaarten/laatste-gebed.png` | Spreuk | clasped hands around a rosary glowing white-gold in a dark church pew, rays of light streaming upward through a broken stained-glass window, occult symbols burning away |

## B4. Veldtocht — fase 4 (7)

| Bestand | Formaat | Prompt |
|---|---|---|
| `veldtocht/kaart.png` | 16:9, 2560 × 1440 | a hand-drawn Victorian map of London spread on a dark table, the Thames winding through it, five areas stained darker as if by smoke, small brass pins and a burnt-down candle, seen from above, no readable words on the map |
| `veldtocht/eerste-nacht.png` | 3:2, 1536 × 1024 | a group of four lantern-bearers stepping out of a Bloomsbury doorway into the fog for the first time, the street ahead dark and empty, the lantern light trembling |
| `veldtocht/tweede-nacht.png` | 3:2, 1536 × 1024 | the same four lantern-bearers on the Thames embankment at night, one wounded and supported by another, the river glowing faintly green beside them |
| `veldtocht/derde-nacht.png` | 3:2, 1536 × 1024 | four lantern-bearers descending iron stairs into a sewer beneath the city, water below, their lights reflecting, strange markings on the brick walls |
| `veldtocht/vierde-nacht.png` | 3:2, 1536 × 1024 | four lantern-bearers resting in a ruined chapel, bandages and open books on the altar, one keeping watch at a broken window through which the fog glows red |
| `veldtocht/laatste-nacht.png` | 3:2, 1536 × 1024 | four small figures with lanterns standing at the edge of a vast underground chasm beneath London, something immense stirring far below, a single shaft of dawn light from above |
| `veldtocht/rustplaats.png` | 3:2, 1536 × 1024 | a warm soup kitchen in the East End at night where tired heroes sit at a long wooden table, bandaged, bowls of soup, a big kettle steaming, safe for one hour |

---

## Voor Claude Code: wat er gebeurt als de beelden binnen zijn

1. Zet de Drive-ID's in `tools/art-drive.json`, met als sleutel het pad zonder extensie: `{"onheil/klauw-in-de-mist": "<drive-id>", ...}`.
2. `python3 -I tools/haal-art.py tools/art-drive.json` maakt `art/<map>/<naam>.jpg`.
3. Koppel in de data:
   - A3, A4, B3 → `"art"` in `data/kaarten.json` (`kaarten/<naam>.jpg`).
   - A5 → de vier Vloeken in `data/kaarten.json` (`vloeken/<naam>.jpg`).
   - A6, A7, B2 → `"art"` in `data/godkaarten.json` (`onheil/…` of `rituelen/…`). Bij `pestputten` heet het bestand `rituelen/pestputten.jpg`, bij `de-koningin-houdt-hof` heet het `rituelen/koningin-houdt-hof.jpg`.
   - A8 → `doornwicht` en `hof-onder-de-wortels` in `data/godkaarten.json`.
   - A1 → `scherm/titel.jpg` (startscherm), `scherm/opzet.jpg` (opzetscherm), `icoon/mistwacht` → maak de app-iconen (180, 192, 512, maskable 512) en vervang die in `app/icoon/`.
   - A2 → `scheur/ysmara.jpg` als achtergrond van het speelveld bij Ysmara.
   - A9 → in `app/stijl.css` met `mix-blend-mode: screen`.
4. Is er van een beeld een `-b`-variant, vraag dan welke Frédéric wil, of kies zelf en zeg welke.

# Deel C — fase 3, nog nodig (7)

Fase 3 speelt al zonder deze beelden: het weer staat nu als tekstlabel bovenaan het bord en de Leugen leent het beeld van een onheil. Met eigen beelden wordt het duidelijker. Maak in de Drive-map `mistwacht/` eerst de submap **`weer`** aan.

## C1. Weerkaarten van Ulvereth (6)

Formaat **3:2, 1536 × 1024**. Zachte weerkaarten: zet `calm, soft cool silver and pale gold light, sense of brief relief,` vóór de stijlregel. Harde weerkaarten: zet `dominant storm grey and bruised violet, sense of the sky turning against the city,` vóór de stijlregel.

| Bestand | Soort | Prompt |
|---|---|---|
| `weer/heldere-nacht.png` | zacht | a rare clear night above the rooftops of Southwark, stars visible through a thin last veil of fog, chimney pots in silhouette, a single window lit warmly below |
| `weer/zachte-avond.png` | zacht | a mild evening on the Thames embankment, gas lamps being lit one by one, a lamplighter on his ladder, the fog low and gentle over the water |
| `weer/zonnige-middag.png` | zacht | a pale watery sun breaking through the smog over Trafalgar Square, pigeons rising, long soft shadows on wet cobblestones, almost no people |
| `weer/ijzel.png` | hard | freezing rain glazing a narrow Whitechapel street, icicles hanging from a shop sign, the cobbles turned to black glass, a fallen hat lying in the gutter |
| `weer/onweer.png` | hard | a violent thunderstorm over the dome of Saint Paul's, a fork of lightning striking near the cross, rain sheeting across the rooftops, the clouds forming a vague vast face |
| `weer/dichte-mist.png` | hard | a wall of thick yellow-green fog swallowing a street so completely that only the nearest gas lamp is visible, a hand reaching out of the fog towards the light |

## C2. De Leugen van Yth-Nemora (1)

Formaat **3:2, 1536 × 1024**. Zet de kleurtoets voor **Onheil** vóór de stijlregel.

| Bestand | Prompt |
|---|---|
| `kaarten/leugen.png` | a beautiful wrapped parcel on a shop counter, tied with a violet ribbon, but the brown paper is torn at one corner and inside there is only darkness and a crawling shadow, the shopkeeper's smiling face out of focus behind it |

Daarna: zeg in een sessie met Claude Code "de beelden voor fase 3 staan in de Drive". Claude haalt ze op en zet de weerkaart als kaartje naast het weerlabel.
