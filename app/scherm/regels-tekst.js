// De spelregels zoals ze in het spel staan. Houd dit gelijk met ontwerp/regels.md.

export const REGELS = `
<h1>Spelregels</h1>
<p class="inleiding">Een oude god ontwaakt onder Londen. Jullie, 1 tot 4 helden, houden samen de wacht. Jullie winnen samen of verliezen samen.</p>

<h2>Winnen en verliezen</h2>
<ul>
  <li><b>Winnen:</b> het Leven van de god is 0, <i>of</i> de godstapel is op en er liggen geen monsters en rituelen meer.</li>
  <li><b>Verliezen:</b> Londen heeft 0 Leven, <i>of</i> alle helden zijn bezweken. Sommige goden hebben een eigen manier om te winnen.</li>
</ul>

<h2>De klok</h2>
<p>Big Ben bepaalt wie er aan de beurt is. In de klok zitten 6 slagen: 4 voor de helden en 2 voor de god. Na elke beurt slaat de klok opnieuw. Zijn alle slagen geweest, dan worden ze opnieuw geschud. Bij 1 of 3 helden zit er een <b>vrije slag</b> in: dan kiezen jullie zelf welke held speelt.</p>

<h2>Je stapel wordt nooit geschud</h2>
<p>Is je trekstapel op, dan draai je je aflegstapel om. De kaart die je het eerst aflegde, komt dan het eerst terug. Denk dus na over de volgorde waarin je kaarten speelt.</p>

<p>Bij de opzet kies je per soort hoeveel stapels er in de markt liggen. Minstens één per soort. De standaard is drie kristallen, twee artefacten en vier spreuken.</p>

<h2>De beurt van een held</h2>
<ol>
  <li><b>Uitspreken.</b> Spreuken in je poorten mag je nu uitspreken. Een spreuk in een poort die nog <i>niet open</i> is, <b>moet</b> je uitspreken. Kies een doel: de god of een monster.</li>
  <li><b>Hoofdfase.</b> In elke volgorde, zo vaak als je wilt:
    <ul>
      <li><b>Kristal spelen:</b> je krijgt Ether.</li>
      <li><b>Artefact spelen:</b> het effect werkt meteen.</li>
      <li><b>Kopen:</b> betaal de prijs in Ether. De kaart gaat op je aflegstapel.</li>
      <li><b>Moed:</b> betaal 2 Ether voor 1 Moed. Is je Moed vol, dan kun je je <b>vermogen</b> gebruiken.</li>
      <li><b>Poort afstemmen:</b> betaal de afstemprijs. De poort komt een stap dichter bij open, en deze beurt mag er een spreuk in.</li>
      <li><b>Poort openen:</b> betaal in één keer. Een open poort blijft open.</li>
      <li><b>Spreuk voorbereiden:</b> leg een spreuk uit je hand in een open poort of in een poort die je deze beurt hebt afgestemd. In elke poort past één spreuk. Je spreekt hem uit in een volgende beurt.</li>
      <li><b>Ritueel verstoren:</b> betaal de Ether die op het ritueel staat. Het ritueel is weg.</li>
      <li><b>Waanzin verbannen:</b> betaal 2 Ether. De kaart is weg.</li>
    </ul>
  </li>
  <li><b>Trekken.</b> Gespeelde kaarten gaan naar je aflegstapel. Trek tot je 5 kaarten in je hand hebt. Ether die je niet gebruikte, is weg.</li>
</ol>

<p>Sleep de afbeelding van een spreuk uit je hand naar een vrije Poort die open of afgestemd is. Als je aan het begin van je beurt een spreuk met een doel mag uitspreken, kun je die uit de Poort naar een monster of de god slepen. Tikken werkt ook. <b>Herstel beurt</b> zet alle zetten van de huidige held terug naar het begin van diens beurt.</p>

<h2>De beurt van de god</h2>
<ol>
  <li>Elk monster doet zijn <b>doorlopende</b> effect, van oud naar nieuw. Elk ritueel telt 1 af. Staat een ritueel op 0, dan werkt het en gaat het weg.</li>
  <li>De god trekt een kaart: een <b>Onheil</b> werkt één keer, een <b>Monster</b> en een <b>Ritueel</b> blijven liggen. Nieuwe kaarten doen pas iets in de volgende beurt van de god.</li>
  <li>Is de godstapel op, dan <b>roert de god zich</b> drie keer in plaats van te trekken.</li>
</ol>
<p>De godstapel heeft drie lagen. Bovenop liggen de zwakste kaarten, onderop de zwaarste.</p>

<h2>Lichaam, Geest en Verlichting</h2>
<ul>
  <li><b>Schade</b> gaat van je Lichaam af. <b>Gruwel</b> gaat van je Geest af.</li>
  <li>Staat je Geest op de helft of lager, dan ben je <b>Verlicht</b>. Occulte kaarten werken dan sterker (zie "Verlicht" op de kaart).</li>
  <li>Valt je Geest op 0, dan krijg je een <b>Waanzin</b>-kaart op je aflegstapel en gaat je Geest terug naar de helft.</li>
</ul>

<h2>Bezwijken</h2>
<p>Valt het Lichaam van een held op 0, dan is hij <b>bezweken</b>: de god roert zich twee keer, de held verliest een poort (met de spreuk erin) en al zijn Moed. Hij speelt gewoon door, maar kan geen Lichaam of Geest meer herstellen. Schade en Gruwel voor een bezweken held gaan dubbel naar Londen.</p>

<h2>Monsters</h2>
<p>Een monster heeft Leven. Op 0 is het verslagen. Een <b>Schild</b> vangt een hele aanval op, hoe groot ook; daarna is er één schild minder.</p>

<h2>Moeilijkheid</h2>
<table>
  <tr><th></th><th>Lichaam</th><th>Geest</th><th>Londen</th><th>God</th></tr>
  <tr><td>Beginner</td><td>12</td><td>10</td><td>35</td><td>−10 Leven</td></tr>
  <tr><td>Normaal</td><td>10</td><td>8</td><td>30</td><td>±0</td></tr>
  <tr><td>Expert</td><td>10</td><td>8</td><td>30</td><td>±0, extra regels</td></tr>
  <tr><td>Uitsterven</td><td>8</td><td>6</td><td>25</td><td>+10 Leven, extra regels</td></tr>
</table>
<p>Met 3 helden heeft Londen 5 Leven meer en de god 5 minder; met 4 helden 10.</p>
`;
