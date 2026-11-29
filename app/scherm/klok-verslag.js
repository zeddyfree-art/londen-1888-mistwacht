import { B } from "../motor/bibliotheek.js";
import { ROMEINS } from "./kaart.js";

const HELD_EFFECTEN = new Set(["held", "waanzin", "vloek", "afgelegd", "bezweken", "verlicht", "vermogen"]);
const getal = n => n < 0 ? `−${-n}` : `+${n}`;
const kaartnaam = id => B.kaarten[id].naam;

export function verzamelKlok(verslag, voor, ev) {
  const godBeurt = ev.some(e => (e.t === "klokslag" && e.slag === "god") || (e.t === "beurt" && e.god));
  if (!verslag && !voor.beurt?.god && !godBeurt) return null;
  const begin = verslag || {
    londen: voor.londen.leven,
    laatsteHeld: voor.beurt?.held,
    helden: voor.helden.map(h => ({
      moed: h.moed,
      kringen: h.kringen.map(k => ({ kapot: k.kapot, spreuk: k.spreuk?.id })),
    })),
    slagen: [],
    kaarten: [],
    effecten: [],
  };
  return {
    ...begin,
    slagen: [...begin.slagen, ...ev.filter(e => e.t === "klokslag").map(e => e.slag)],
    kaarten: [...begin.kaarten, ...ev.filter(e => e.t === "godkaart").map(e => e.id)],
    effecten: [...begin.effecten, ...ev.filter(e => HELD_EFFECTEN.has(e.t))],
  };
}

export function gevolgenPerHeld(verslag, g) {
  return g.helden.map((h, j) => {
    const voor = verslag.helden[j];
    const effecten = verslag.effecten.filter(e => e.held === j);
    const regels = [];
    for (const [soort, titel] of [["lichaam", "Lichaam"], ["geest", "Geest"]]) {
      const verschil = effecten.filter(e => e.t === "held").reduce((som, e) => som + (e[soort] || 0), 0);
      if (verschil) regels.push(`${getal(verschil)} ${titel}`);
    }
    if (h.moed !== voor.moed) regels.push(`${getal(h.moed - voor.moed)} Moed`);
    for (const e of effecten) {
      if (e.t === "waanzin") regels.push("Waanzin gekregen");
      if (e.t === "vloek") regels.push(e.id ? `Vloek gekregen: ${kaartnaam(e.id)}` : "Vloek gekregen");
      if (e.t === "afgelegd") regels.push(`Afgelegd: ${e.kaarten.map(kaartnaam).join(", ")}`);
      if (e.t === "bezweken") regels.push("Bezweken");
      if (e.t === "verlicht") regels.push("Verlicht geraakt");
      if (e.t === "vermogen") regels.push(`${B.helden[h.id].vermogen.naam} gebruikt`);
    }
    h.kringen.forEach((k, p) => {
      const oudePoort = voor.kringen[p];
      if (k.kapot && !oudePoort.kapot) regels.push(`Poort ${ROMEINS[p]} gebroken`);
      if (oudePoort.spreuk && !k.spreuk) regels.push(`${kaartnaam(oudePoort.spreuk)} afgelegd`);
    });
    return regels;
  });
}
