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
  verbanWaanzin: "vernietig", vernietigKaart: "vernietig", schadeBonus: "schade",
};

function munt(naam, n, titel = LABEL[naam], beeld = `symbolen/${naam}.png`) {
  return `<span class="mt-munt" title="${titel}"><img src="art/${beeld}" alt="" width="22" height="22">${n != null ? `<b>${n}</b>` : ""}</span>`;
}

function effect(e) {
  if (e.soort === "herstel") {
    return (e.lichaam ? munt("lichaam", `+${e.lichaam}`) : "") + (e.geest ? munt("geest", `+${e.geest}`) : "");
  }
  if (e.soort === "schadeGod" || e.soort === "schadeMonsters") {
    return munt("schade", e.n) + munt(e.soort === "schadeGod" ? "god" : "monster");
  }
  const teken = VAST[e.soort];
  if (!teken) return "";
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
  let uitvoer = d.opties ? d.opties.map(o => effecten(o.effecten)).join('<span class="mt-of">/</span>') : effecten((verlicht ? d.verlicht : d.effecten) || []);
  if (d.soort === "waanzin") uitvoer = munt("vernietig") + munt("ether", VERBAN_PRIJS);
  if (d.extra || d.zolangVoorbereid) uitvoer += munt("voorwaarde");
  if (d.occult && d.verlicht) uitvoer += munt("verlicht");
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
