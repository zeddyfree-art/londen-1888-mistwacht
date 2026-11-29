// De vermogens van de helden. Een vermogen kan alleen als de Moed vol is; daarna is de Moed 0.
// "hoofd"-vermogens gebruik je met de actie { type: "vermogen", ... } in je eigen hoofdfase.
// "godTrekt" (Odile) en "klokslag" (Aggie) worden aangeboden als keuze in de beurt van de god.

import { B } from "./bibliotheek.js";
import { log, naam, trek, geefMoed, herstelHeld, londenHerstel, doeSchade, kaartDef, ev } from "./regels.js";
import { spelerEffecten, effectenVan } from "./effecten.js";

// Effecten die een keuze van de speler vragen, en welke.
const VRAAG_PER_EFFECT = {
  schade: ["doel"], stil: ["doel"], versla: ["doel"], monsterOnderop: ["doel"], spreekUit: ["kring", "doel"],
  afstemAnder: ["bondgenoot", "kring"], bezieling: ["bondgenoot", "kring"], gratisKoop: ["stapel"],
  vernietigVoorSchade: ["vernietigLijst", "doel"], aflegVoorTrek: ["afleg", "bondgenoot"],
};

export function vraagtVanEffecten(lijst) {
  const v = new Set();
  for (const e of lijst || []) {
    for (const x of VRAAG_PER_EFFECT[e.soort] || []) v.add(x);
    if (e.wie === "bondgenoot" || ["aflegNaarHand", "herstelPerOpenPoort"].includes(e.soort)) v.add("bondgenoot");
    if (e.soort === "spreekUit" && e.vanAnder) v.add("bondgenoot");
    if (e.soort === "spreekUit" && e.oudePoort) v.delete("kring");
  }
  return [...v];
}

export function moedVol(g, i) {
  const h = g.helden[i];
  return h.moed >= B.helden[h.id].vermogen.moed;
}

// Wat het vermogen nodig heeft van de speler: gebruikt door het scherm.
// Wat een vermogen nodig heeft: eigen lijst (oude helden) of afgeleid uit de effecten (nieuwe helden).
export function vraagtVan(id) {
  if (VRAAGT[id]) return VRAAGT[id];
  const v = B.helden[id].vermogen;
  if (v.opties) return ["optie"];
  return vraagtVanEffecten(v.effecten);
}
export const VRAAGT = {
  "ambrose-pell": [],
  "bridie-kavanagh": ["spreuk", "doel"],
  "silas-rook": ["bondgenoot"],
  "hu-yiping": ["doel"],
  "ezra-whitlock": ["ezra"],
  "clementine-ashby": ["bondgenoot"],
};

export function gebruikVermogen(g, i, a) {
  const h = g.helden[i];
  const id = h.id;
  const v = B.helden[id].vermogen;
  if (v.wanneer !== "hoofd") throw new Error("Dit vermogen werkt vanzelf in de beurt van de god.");
  if (!moedVol(g, i)) throw new Error(`Je hebt ${v.moed} Moed nodig.`);
  const andere = a.bondgenoot ?? i;
  switch (id) {
    case "ambrose-pell":
      g.helden.forEach((_, j) => { if (j !== i) geefMoed(g, j, 2); });
      londenHerstel(g, 2);
      g.zicht.klok = 2;
      break;
    case "bridie-kavanagh": {
      const eigenaar = a.held ?? i;
      const k = g.helden[eigenaar]?.kringen[a.kring];
      if (!k?.spreuk) throw new Error("Kies een voorbereide spreuk.");
      const spreuk = k.spreuk;
      const def = kaartDef(spreuk);
      log(g, `${naam(g, i)} laat ${def.naam} twee keer klinken.`);
      const bonus = k.open ? k.bonus : 0;
      const effecten = effectenVan(g, eigenaar, def);
      const ctx = { held: eigenaar, doel: a.doel ?? "god", bondgenoot: a.bondgenoot, herstel: a.herstel, vernietig: a.vernietig, kaart: spreuk, bonus };
      spelerEffecten(g, effecten, ctx);
      if (g.uitslag) break;
      k.spreuk = null;
      g.helden[eigenaar].afleg.push(spreuk);
      ev(g, { t: "kringen", held: eigenaar });
      spelerEffecten(g, effectenVan(g, eigenaar, def), { ...ctx, doel: a.doel2 ?? ctx.doel, bonus, bondgenoot: a.herhaling?.bondgenoot, herstel: a.herhaling?.herstel, vernietig: a.herhaling?.vernietig });
      break;
    }
    case "silas-rook": trek(g, andere, 4); log(g, `${naam(g, andere)} trekt 4 kaarten.`); break;
    case "hu-yiping": log(g, `${naam(g, i)} slaat toe met de IJzeren vuist.`); doeSchade(g, a.doel ?? "god", 6); break;
    case "ezra-whitlock":
      if (a.optie === 1) londenHerstel(g, 4);
      else herstelHeld(g, andere, 4, 2);
      break;
    case "clementine-ashby": {
      const j = g.klok.afleg.findIndex(s => s === andere);
      if (j >= 0) {
        g.klok.afleg.splice(j, 1);
        g.klok.stapel.unshift(andere);
        log(g, `De klok slaat anders: ${naam(g, andere)} is zo weer aan de beurt.`);
      } else log(g, `De klokslag van ${naam(g, andere)} ligt nog in de klok.`);
      g.helden.forEach((_, j2) => herstelHeld(g, j2, 0, 1));
      break;
    }
    default: {
      if (!v.effecten && !v.opties) throw new Error("Onbekend vermogen.");
      const effecten = v.opties ? v.opties[a.optie ?? 0].effecten : v.effecten;
      h.moed = 0;
      log(g, `${naam(g, i)} gebruikt ${v.naam}.`);
      spelerEffecten(g, effecten, { held: i, doel: a.doel ?? "god", bondgenoot: a.bondgenoot, kring: a.kring, stapel: a.stapel,
        vernietigLijst: a.vernietigLijst, afleg: a.afleg, kaart: null, bonus: 0 });
    }
  }
  if (VRAAGT[id]) h.moed = 0;
  ev(g, { t: "vermogen", held: i });
}

export function heldMetVermogen(g, wanneer) {
  return g.helden.findIndex((h, i) => B.helden[h.id].vermogen.wanneer === wanneer && moedVol(g, i));
}
