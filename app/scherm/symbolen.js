// De kleine kaart toont de kern. Het kaartdetail houdt de volledige speltekst.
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

function munt(naam, n) {
  return `<span class="mt-munt" title="${LABEL[naam]}"><img src="art/symbolen/${naam}.png" alt="" width="22" height="22">${n != null ? `<b>${n}</b>` : ""}</span>`;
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

export function kaartSymbolen(d) {
  let uitvoer = d.opties ? d.opties.map(o => effecten(o.effecten)).join('<span class="mt-of">/</span>') : effecten(d.effecten || []);
  if (d.extra || d.zolangVoorbereid) uitvoer += munt("voorwaarde");
  if (d.occult && d.verlicht) uitvoer += munt("verlicht");
  return `<span class="mt-symbolen" aria-hidden="true">${uitvoer}</span>`;
}
