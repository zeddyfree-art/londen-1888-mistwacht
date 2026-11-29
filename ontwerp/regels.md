# Handleiding Londen 1888: Mistwacht

Deze handleiding verschijnt in het spel. De hoofdstukken hieronder koppelen uitleg aan de functies die de regels uitvoeren. De kaarten, helden, goden, standen en aantallen per laag komen in het spel rechtstreeks uit de spelgegevens.

[Beginnen](#beginnen) · [Big Ben](#big-ben) · [Je beurt](#je-beurt) · [Je stapels](#je-stapels) · [Bijzondere poorten](#bijzondere-poorten) · [De godenbeurt](#de-godenbeurt) · [De regels van de goden](#de-regels-van-de-goden) · [Lichaam, Geest en Moed](#lichaam-geest-en-moed) · [Woordenlijst](woordenlijst.md)

De basis ligt in de [spelmotor](../app/motor/spel.js), met de [algemene regels](../app/motor/regels.js), [kaarteffecten](../app/motor/effecten.js) en [heldenvermogens](../app/motor/vermogens.js). In de [speelbare handleiding](https://zeddyfree-art.github.io/londen-1888-mistwacht/?scherm=handleiding) wijst elk hoofdstuk naar de precieze code.

## Beginnen
<!-- bronnen: app/motor/spel.js#export function maakSpel, app/motor/spel.js#export function willekeurigeMarkt, app/motor/regels.js#export function controleerLegeStapel -->

Kies een god, één tot vier helden en een moeilijkheid. In je eentje bestuur je de hele ploeg. Kies je voor doorgeven, dan vertelt Big Ben wanneer de volgende speler de iPad krijgt.

- **Winnen.** Breng de god op 0 Leven. Je wint ook als aan het eind van een beurt de godstapel leeg is en er geen monsters of rituelen meer liggen.
- **Verliezen.** Londen valt op 0 Leven. Jullie verliezen ook als alle helden zijn bezweken, of als de eigen verliesregel van de god afgaat.
- **Markt.** Kies minstens één stapel per soort. Tik bij de opzet op een kaart om die te vervangen.

## Big Ben
<!-- bronnen: app/motor/spel.js#volgendeSlag(g), app/motor/spel.js#joker(g, app/scherm/spel-scherm.js#function klokMoment -->

Een klokslag wijst een held of de god aan. Bij een vrije slag kiezen jullie de held. In een potje met één held kiest het spel die held automatisch.

Na elke beurt trekt Big Ben de volgende slag. Na de laatste slag worden de gebruikte klokslagen opnieuw geschud. Na de godenbeurt zie je wat er met Londen en elke held gebeurde.

## Je beurt
<!-- bronnen: app/motor/spel.js#function naarHoofdfase, app/motor/spel.js#export function spreekUit, app/motor/spel.js#function hoofdActie, app/scherm/spel-scherm.js#function herstelActie -->

**Uitspreken.** Laat een spreuk uit een Poort werken. Een spreuk in een Poort die nog dicht is moet je uitspreken. Bij een open Poort mag de spreuk blijven liggen. Kies een monster of de god als de spreuk een doel nodig heeft. Tik op de voorbereide spreuk en kies **Spreek uit**, of sleep haar rechtstreeks naar een doel.

**Hoofdfase.** Je kiest de volgorde. Speel kristallen voor Ether, gebruik artefacten voor directe effecten en koop kaarten uit de markt. Gekochte kaarten gaan meteen op je aflegstapel. Je kunt ook Moed kopen, een vermogen gebruiken, een ritueel verstoren of Waanzin verbannen als je genoeg Ether hebt.

**Vernietigen.** Kies alleen uit de plekken die de kaart noemt. Een vernietigde kaart is weg voor de rest van het potje. Een kaart die zichzelf vernietigt, komt ook niet terug in je aflegstapel. Zegt de tekst dat je een kaart mág vernietigen, dan kun je die keuze overslaan.

**Poorten.** Betaal om een dichte Poort één stap af te stemmen. Wil je haar meteen openen, betaal dan de afstemprijs maal het aantal stappen dat nog nodig is. Een open Poort blijft open. Tik of sleep een spreuk uit je hand naar een vrije Poort die open is of deze beurt is afgestemd. Een Poort houdt één spreuk. Sommige open Poorten geven extra schade bij het uitspreken.

**Einde beurt.** Leg gespeelde kaarten af, vul je hand aan en laat je ongebruikte Ether achter. Kaarten die je eerder kocht of uitsprak, liggen al op je aflegstapel.

**Herstel actie.** Draai binnen je huidige beurt per tik één actie terug. Met **Speel kristallen** zet je bij herstel één gespeeld kristal per tik terug.

## Je stapels
<!-- bronnen: app/motor/regels.js#export function trek, app/motor/spel.js#function kiesAflegvolgorde, app/scherm/stapels.js#export function stapelHTML -->

Tik links naast je hand op de **trekstapel** om de komende kaarten te zien. De eerste in de lijst trek je als volgende. Tik rechts op de **aflegstapel**. Daar staat de laatst afgelegde kaart bovenaan. Tik op een kaart in het overzicht om de volledige tekst te lezen.

Speelde je meerdere kaarten? Bij **Einde beurt** kies je hun aflegvolgorde met de pijlen en bevestig je met **Afleggen en trekken**. De bovenste kaart in die lijst leg je als eerste af.

Als de trekstapel op is, draai je de aflegstapel om. Je schudt je kaarten nooit, ook niet bij het omdraaien. De oudste afgelegde kaart komt het eerst terug. De volgorde waarin je kaarten aflegt is dus ook de volgorde waarin je ze later trekt.

## Bijzondere poorten
<!-- bronnen: app/motor/effecten.js#export function spreekSpreukUit, app/motor/effecten.js#case "teken", app/motor/spel.js#export function kanVoorbereiden -->

Sommige helden hebben een Poort die anders werkt. Op het bord staat er een label boven.

- **Bezieling.** Lady Cordelia Vane legt een Bezieling op de Poort van een held. Spreekt die held daar een spreuk uit, dan krijgt hij 1 Moed. Haalt ze de Bezieling weg, dan herstelt die held 4 Lichaam.
- **Oude poort.** Dr. Septimus Crane kerft **Tekens** in zijn Oude poort. Elk Teken geeft +1 schade aan spreuken uit die Poort, het hele potje. Er passen hoogstens 3 Tekens in.
- **Wachtpoort.** Sergeant Tobias Hale houdt de wacht. Spreekt hij een spreuk uit zijn Wachtpoort uit, dan herstelt Londen 1.
- **Hemelpoort.** Pema Lhamo's laatste Poort geeft +2 schade als hij open is.

Sommige kaarten laten je een spreuk voorbereiden in een Poort die nog dicht is en niet is afgestemd. Dat staat dan op de kaart.

## De godenbeurt
<!-- bronnen: app/motor/spel.js#godBeurt(g), app/motor/spel.js#kaartBeurt(g, app/motor/spel.js#godKaart(g, app/motor/spel.js#godTrek(g), app/motor/effecten.js#export function godEffect -->

Eerst werken de monsters en rituelen op tafel in de volgorde waarin ze zijn binnengekomen. Daarna trekt de god één kaart. Is de godstapel leeg, dan roert de god zich drie keer in plaats van te trekken.

- **Monster.** Blijft op tafel. Elke godenbeurt doet het zijn doorlopende effect. Een stil monster slaat zijn volgende beurt over. Breng het op 0 Leven om het te verslaan. Elk Schild vangt één hele aanval op en verdwijnt daarna.
- **Ritueel.** Blijft op tafel en telt elke godenbeurt één stap af. Op 0 werkt het effect en wordt de kaart afgelegd. Tik in je hoofdfase op een ritueel en betaal de prijs bij **Verstoren** om het voortijdig weg te halen. Die prijs is Ether, maar kan ook kaarten afleggen, Moed of Lichaam zijn.
- **Onheil.** Werkt één keer, meteen nadat de god het trekt. Daarna gaat het naar de aflegstapel van de god. Het laatste Onheil staat nog op het bord om na te lezen. Odile kan met **Voorgevoel** een getrokken Onheil of ritueel tegenhouden voordat het werkt.
- **Roert zich.** De god voert zijn eigen effect uit. Kijk bij de god wat dat is. Vathrûn verhoogt bijvoorbeeld het Getij, terwijl Ysmara doornwichten oproept.

De godstapel telt drie afzonderlijk geschudde **lagen**. Laag 1 ligt bovenop, daaronder liggen laag 2 en 3. Elke laag bevat eigen kaarten van de gekozen god plus gewone kaarten. De latere lagen bevatten zwaardere dreigingen.

## De regels van de goden
<!-- bronnen: app/motor/effecten.js#case "kudde", app/motor/effecten.js#case "splinter", app/motor/effecten.js#case "weer", app/motor/effecten.js#case "betover", app/motor/effecten.js#case "extraSlag", app/motor/effecten.js#case "leugen", app/motor/effecten.js#case "koers", app/motor/spel.js#case "roof" -->

Elke god heeft een eigen regel. Je ziet die bovenaan het bord en bij de god zelf. Op **Expert** en **Uitsterven** maakt elke god zijn regel zwaarder.

- **Azh-Ilareth: Sterrenlicht.** Aan het begin van elke godenbeurt krijgt de held met de meeste Geest 1 Gruwel.
- **Ommeth: Kudde.** Schade aan Ommeth haalt eerst Kudde weg. Aan het begin van elke godenbeurt krijgt Londen 1 schade per 6 Kudde.
- **Karathos: Splinters.** Bij 7 Splinters is Karathos heel en verliezen jullie. Met **Splinter roven** betaal je Ether om er één terug te nemen.
- **Ulvereth: Weer.** Aan het begin van elke godenbeurt valt een weerkaart. Drie zijn zacht, drie zijn hard.
- **Sirrhae: Betovering.** Wie Betoverd raakt, verliest Moed. Wat hij niet met Moed kan betalen, betaalt hij met Lichaam. Charisma-helden zijn immuun.
- **Ouroch: Dertiende slag.** Sommige kaarten zetten een extra slag voor de god achteraan in de klok. Die slaat één keer en verdwijnt dan.
- **Yth-Nemora: Leugens.** Een marktstapel kan een Leugen bovenop hebben. Koop je daar, dan betaal je en krijg je een Leugen: een dode kaart. Daarna is de Leugen weg.
- **Gul-Marrach: Koers.** Alles in de markt kost de koers extra, van +0 tot +3.

## Lichaam, Geest en Moed
<!-- bronnen: app/motor/regels.js#export function schadeHeld, app/motor/regels.js#export function gruwelHeld, app/motor/regels.js#export function bezwijk, app/motor/vermogens.js#export function gebruikVermogen -->

**Lichaam** daalt door schade. **Geest** daalt door Gruwel. Een held met de helft van zijn Geest of minder is **Verlicht**. Bij sommige helden ligt die grens anders; je ziet hem bij de held. Een occulte kaart heeft het teken ☾. Er staan twee regels op: boven het gewone effect, onder het Verlichte effect. De regel die nu geldt, licht op. Zodra een held Verlicht raakt, meldt het spel dat.

Bij 0 Geest gaat een **Waanzin** naar je aflegstapel en herstelt je Geest tot de helft. Waanzin neemt ruimte in je hand in. Je kunt die uit je hand verbannen met Ether. Een **Vloek** van Nebet-Ankhu heeft bij het spelen een negatief effect en wordt daarna verbannen.

Bij 0 Lichaam **bezwijk** je. Je verliest al je Moed en kiest een Poort die breekt, inclusief de spreuk erin. De god roert zich twee keer. Je blijft spelen, maar kunt niet herstellen. Verdere schade en Gruwel voor jou gaan dubbel naar Londen.

**Moed** vult het vermogen van een held. Bij volle Moed kun je het vermogen gebruiken op het moment dat op je held staat. Daarna begint het vullen opnieuw.
