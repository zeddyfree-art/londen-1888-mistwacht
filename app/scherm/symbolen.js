// De kleine kaart toont de kern. Het kaartdetail houdt de volledige speltekst.
import { VERBAN_PRIJS } from "../motor/regels.js";
const LABEL = {
  ether: "Ether", poort: "Poort", schade: "schade", trek: "kaarten trekken", moed: "Moed",
  lichaam: "Lichaam", geest: "Geest", vernietig: "kaart vernietigen", overslaan: "beurt overslaan",
  terug: "spreuk terug", londen: "Londen", monster: "monster", god: "god",
  voorwaarde: "onder een voorwaarde", verlicht: "Verlicht", held: "held naar keuze",
};

const VAST = {
  ether: "ether", kringEther: "poort", schade: "schade", trek: "trek", moed: "moed",
  londenHerstel: "londen", gruwelZelf: "geest", schadeZelf: "lichaam", londenSchade: "londen",
  etherKwijt: "ether", zieGod: "god", afstemGratis: "poort", spreukTerug: "terug",
  verbanWaanzin: "vernietig", vernietigKaart: "vernietig", vernietigZelf: "vernietig", schadeBonus: "schade",
  afstemAnder: "poort", stil: "overslaan", korting: "ether", versla: "monster", monsterOnderop: "monster", godOnderop: "god",
  gratisKoop: "ether", herhaalKristal: "ether", aflegNaarHand: "terug", bovensteSpreuk: "terug", bekijkBovenste: "trek", rotzooiWeg: "vernietig",
  klokKijk: "voorwaarde", aflegVoorTrek: "trek", vernietigVoorSchade: "vernietig", teken: "poort", bezieling: "moed", herstelPerOpenPoort: "lichaam",
  spreekUit: "schade",
};

function munt(naam, n, titel = LABEL[naam], beeld = `symbolen/${naam}.png`) {
  return `<span class="mt-munt" title="${titel}"><img src="art/${beeld}" alt="" width="22" height="22">${n != null ? `<b>${n}</b>` : ""}</span>`;
}

function effect(e) {
  if (e.soort === "herstel") {
    const of = e.keuze ? '<span class="mt-of">/</span>' : "";
    return (e.lichaam ? munt("lichaam", `+${e.lichaam}`) : "") + of + (e.geest ? munt("geest", `+${e.geest}`) : "");
  }
  if (e.soort === "schadeGod" || e.soort === "schadeMonsters") {
    return munt("schade", e.n) + munt(e.soort === "schadeGod" ? "god" : "monster");
  }
  const teken = VAST[e.soort];
  if (!teken) return "";
  if (e.soort === "vernietigVoorSchade") return munt("vernietig", `≤${e.max}`) + munt("schade", `${e.per}×`);
  if (e.soort === "stil") return munt("overslaan");
  if (["versla", "monsterOnderop", "godOnderop", "rotzooiWeg", "bekijkBovenste", "klokKijk", "teken", "bezieling", "spreekUit", "herhaalKristal", "aflegNaarHand", "bovensteSpreuk", "gratisKoop", "afstemAnder"].includes(e.soort)) return munt(teken, e.n ?? null);
  const negatief = e.soort === "gruwelZelf" || e.soort === "schadeZelf" || e.soort === "londenSchade";
  let uitkomst = munt(teken, negatief ? `−${e.n}` : e.n);
  if (e.naKristal) uitkomst += munt("voorwaarde", `+${e.naKristal}`);
  if (e.monsterExtra) uitkomst += munt("monster", `+${e.monsterExtra}`);
  if (e.stil) uitkomst += munt("overslaan");
  return uitkomst;
}

function effecten(lijst) {
  return lijst.map(effect).join("") + (lijst.some(e => e.wie === "bondgenoot") ? munt("held") : "");
}

export function kaartSymbolen(d, verlicht) {
  // Occulte kaarten: twee rijen. Boven het gewone effect, onder het Verlicht-effect (☾). De rij die nu geldt, licht op.
  if (d.occult && d.verlicht) {
    return `<span class="mt-symbolen mt-twee" aria-hidden="true">
      <span class="mt-rij${verlicht ? " uit" : " aan"}">${effecten(d.effecten || [])}</span>
      <span class="mt-rij mt-verlicht-rij${verlicht ? " aan" : " uit"}"><span class="mt-maan">☾</span>${effecten(d.verlicht)}</span>
    </span>`;
  }
  let uitvoer = d.opties ? d.opties.map(o => effecten(o.effecten)).join('<span class="mt-of">/</span>') : effecten(d.effecten || []);
  if (d.soort === "waanzin") uitvoer = munt("vernietig") + munt("ether", VERBAN_PRIJS);
  if (d.extra || d.zolangVoorbereid) uitvoer += munt("voorwaarde");
  return `<span class="mt-symbolen" aria-hidden="true">${uitvoer}</span>`;
}

function monsterEffect(e) {
  switch (e.soort) {
    case "londen": return munt("londen", `−${e.n}`, "Schade aan Londen");
    case "roert": return munt("god", e.n > 1 ? e.n : null, "De god roert zich");
    case "schade": return munt("lichaam", `−${e.n}`, "Schade aan Lichaam");
    case "gruwel": return munt("geest", `−${e.n}`, "Gruwel");
    case "getij": return munt("getij", `+${e.n}`, "Het getij stijgt", "fiches/getij.jpg");
    case "wicht": return munt("monster", `+${e.n}`, "Er komen doornwichten bij");
    case "vloek": return munt("vloek", null, "Geeft een Vloek", "vloeken/vloek-scarabee.jpg");
    case "kudde": return munt("god", `+${e.n}`, "De Kudde groeit");
    case "splinter": return munt("god", `+${e.n}`, "Er komt een Splinter bij");
    case "koers": return munt("ether", `+${e.n}`, "De koers stijgt");
    case "leugen": return munt("vernietig", null, "Er komt een Leugen in de markt");
    case "weer": return munt("voorwaarde", null, "Er valt een harde weerkaart");
    case "betover": return munt("moed", `−${e.n}`, "Betovering: de held met de meeste Moed verliest Moed");
    default: return munt("voorwaarde", null, "Lees het effect in de kaartdetails");
  }
}

function monsterDoel(doel) {
  switch (doel) {
    case "minste": return munt("held", "↓", "Held met het minste Lichaam");
    case "meeste": return munt("held", "↑", "Held met het meeste Lichaam");
    case "meesteGeest": return munt("geest", "↑", "Held met de meeste Geest");
    case "keuze": return munt("held", "?", "Held naar keuze");
    default: return "";
  }
}

export function monsterSymbolen(d, stil) {
  const uitvoer = d.doorlopend.map((e, j, lijst) =>
    monsterEffect(e) + (e.doel === lijst[j + 1]?.doel ? "" : monsterDoel(e.doel))
  ).join("");
  return `<span class="mt-symbolen monster-symbolen" aria-hidden="true">${uitvoer}${stil ? munt("overslaan", null, "Slaat de volgende beurt over") : ""}</span>`;
}

export function wikiPictogrammen() {
  const uitleg = [
    ["ether", "Ether", "Betaal kaarten, Moed en andere acties. Op een marktkaart staat de prijs apart bovenaan."],
    ["poort", "Poort", "Een effect op een Poort of Ether die je alleen aan Poorten kunt uitgeven."],
    ["schade", "Schade", "Het getal geeft aan hoeveel schade de kaart doet."],
    ["trek", "Trekken", "Neem het getoonde aantal kaarten van je trekstapel."],
    ["moed", "Moed", "Vul het vermogen van een held. Het getal geeft de verandering aan."],
    ["lichaam", "Lichaam", "Een plus herstelt Lichaam. Een min is schade."],
    ["geest", "Geest", "Een plus herstelt Geest. Een min is Gruwel. Een pijl omhoog wijst de held met de meeste Geest aan."],
    ["held", "Doelheld", "Een vraagteken betekent held naar keuze. Een pijl omlaag of omhoog wijst het minste of meeste Lichaam aan."],
    ["londen", "Londen", "Het effect verandert het Leven van de stad."],
    ["god", "God", "Het effect raakt de god of laat de god zich roeren. Tik voor de volledige tekst."],
    ["monster", "Monster", "Het effect raakt een monster. Bij Wisselkind geeft de plus aan hoeveel doornwichten erbij komen."],
    ["vernietig", "Kaart weg", "Vernietig of verban een kaart. De kaarttekst vertelt waar je kiest."],
    ["overslaan", "Stil", "Het monster slaat zijn volgende doorlopende effect over."],
    ["terug", "Spreuk terug", "Neem een spreuk terug zoals de kaart aangeeft."],
    ["verlicht", "Verlicht", "De occulte kaart heeft een ander effect als je Verlicht bent."],
    ["voorwaarde", "Onder een voorwaarde", "Een deel van het effect heeft een voorwaarde. Lees die op de kaart."],
  ];
  const extra = [
    [munt("getij", null, "Getij", "fiches/getij.jpg"), "Getij", "Het water stijgt. Bij een vol Getij komt de Vloed."],
    [munt("vloek", null, "Vloek", "vloeken/vloek-scarabee.jpg"), "Vloek", "De held krijgt een Vloek in zijn aflegstapel."],
    ['<span class="wiki-badge leven">5</span>', "Leven", "Ronde rode teller op een monster. Bij 0 is het verslagen."],
    ['<span class="wiki-badge schild">1</span>', "Schild", "Blauwe schildteller. Elk Schild vangt één hele aanval op."],
    ['<span class="wiki-badge teller">2</span>', "Ritueelteller", "Lichte teller. Het ritueel gaat af wanneer deze teller 0 wordt."],
    ['<span class="wiki-badge">i</span>', "Info", "Open de volledige kaarttekst en de kaartsoort."],
  ];
  return `<dl class="wiki-pictos">${[...uitleg.map(([id, naam, tekst]) => [munt(id), naam, tekst]), ...extra]
    .map(([beeld, naam, tekst]) => `<div><dt><span aria-hidden="true">${beeld}</span> ${naam}</dt><dd>${tekst}</dd></div>`).join("")}</dl>`;
}
