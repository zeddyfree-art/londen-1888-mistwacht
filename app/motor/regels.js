// Kleine regels die overal nodig zijn: schade, Gruwel, trekken, kaarten maken, einde van het spel.
// Alles werkt op de spelstaat g (een gewoon object) en voegt gebeurtenissen toe aan g.ev.

import { B } from "./bibliotheek.js";

export const MAX_HAND_TREK = 5;
export const MOED_PRIJS = 2;
export const VERBAN_PRIJS = 2;

export function ev(g, e) { g.ev.push(e); }
export function log(g, tekst) {
  g.log.push(tekst);
  if (g.log.length > 3000) g.log.splice(0, g.log.length - 3000);
  ev(g, { t: "log", tekst });
}

export function nieuweKaart(g, id) { return { uid: g.volg++, id }; }
export function kaartDef(k) { return k ? B.kaarten[k.id] : undefined; }
export function godDef(k) { return B.godkaarten[k.id]; }

// Verlicht: Geest op de helft of lager (sommige helden eerder, zie verlichtDrempel in helden.json).
export function verlichtGrens(h) { return Math.floor(h.maxGeest * (h.verlichtDrempel || 0.5)); }
export function isVerlicht(h) { return h.geest <= verlichtGrens(h); }
export function levend(g) { return g.helden.map((h, i) => i).filter(i => !g.helden[i].bezweken); }

export function naam(g, i) { return B.helden[g.helden[i].id].naam; }

// Kaarten trekken. De stapel wordt nooit geschud: is hij op, dan wordt de aflegstapel
// omgedraaid. De kaart die het eerst werd afgelegd, komt dan het eerst terug.
export function trek(g, i, n) {
  const h = g.helden[i];
  let getrokken = 0;
  for (let k = 0; k < n; k++) {
    if (!h.stapel.length) {
      if (!h.afleg.length) break;
      h.stapel = h.afleg;
      h.afleg = [];
      ev(g, { t: "omdraaien", held: i });
    }
    h.hand.push(h.stapel.shift());
    getrokken++;
  }
  return getrokken;
}

export function londenSchade(g, n, bron) {
  if (n <= 0) return;
  if (g.beschermd) { log(g, `De Muur van Whitechapel houdt ${n} schade aan Londen tegen.`); return; }
  g.londen.leven = Math.max(0, g.londen.leven - n);
  ev(g, { t: "londen", n: -n });
  log(g, `Londen krijgt ${n} schade${bron ? ` (${bron})` : ""}.`);
  if (g.londen.leven <= 0) eindig(g, "verlies", "Londen is gevallen.");
}

export function londenHerstel(g, n) {
  const voor = g.londen.leven;
  g.londen.leven = Math.min(g.londen.max, g.londen.leven + n);
  if (g.londen.leven > voor) { ev(g, { t: "londen", n: g.londen.leven - voor }); log(g, `Londen herstelt ${g.londen.leven - voor}.`); }
}

export function schadeHeld(g, i, n, bron) {
  if (n <= 0) return;
  const h = g.helden[i];
  if (g.beschermd) { log(g, `De Muur van Whitechapel beschermt ${naam(g, i)}.`); return; }
  if (h.bezweken) { londenSchade(g, n * 2, `${naam(g, i)} is bezweken: dubbel naar Londen`); return; }
  h.lichaam = Math.max(0, h.lichaam - n);
  ev(g, { t: "held", held: i, lichaam: -n });
  log(g, `${naam(g, i)} krijgt ${n} schade${bron ? ` (${bron})` : ""}.`);
  if (h.lichaam <= 0) bezwijk(g, i);
}

export function gruwelHeld(g, i, n, bron) {
  if (n <= 0) return;
  const h = g.helden[i];
  if (g.beschermd) { log(g, `De Muur van Whitechapel houdt de Gruwel tegen.`); return; }
  if (h.bezweken) { londenSchade(g, n * 2, `${naam(g, i)} is bezweken: dubbel naar Londen`); return; }
  const wasVerlicht = isVerlicht(h);
  h.geest = Math.max(0, h.geest - n);
  ev(g, { t: "held", held: i, geest: -n });
  log(g, `${naam(g, i)} krijgt ${n} Gruwel${bron ? ` (${bron})` : ""}.`);
  if (!wasVerlicht && isVerlicht(h)) { ev(g, { t: "verlicht", held: i }); log(g, `${naam(g, i)} is Verlicht.`); }
  if (h.geest <= 0) {
    const soorten = Object.values(B.kaarten).filter(k => k.groep === "waanzin");
    const w = nieuweKaart(g, soorten[g.waanzinTeller++ % soorten.length].id);
    h.afleg.push(w);
    h.geest = Math.floor(h.maxGeest / 2);
    ev(g, { t: "waanzin", held: i });
    log(g, `${naam(g, i)} verliest het verstand even: een Waanzin-kaart gaat op de aflegstapel. Geest terug naar ${h.geest}.`);
  }
}

export function herstelHeld(g, i, lichaam = 0, geest = 0) {
  const h = g.helden[i];
  if (h.bezweken) return;
  const l = Math.min(h.maxLichaam, h.lichaam + lichaam) - h.lichaam;
  const s = Math.min(h.maxGeest, h.geest + geest) - h.geest;
  h.lichaam += l; h.geest += s;
  if (l || s) {
    ev(g, { t: "held", held: i, lichaam: l, geest: s });
    log(g, `${naam(g, i)} herstelt${l ? ` ${l} Lichaam` : ""}${l && s ? " en" : ""}${s ? ` ${s} Geest` : ""}.`);
  }
}

export function geefMoed(g, i, n) {
  const h = g.helden[i];
  const max = B.helden[h.id].vermogen.moed;
  const voor = h.moed;
  h.moed = Math.min(max, h.moed + n);
  if (h.moed > voor) ev(g, { t: "moed", held: i, n: h.moed - voor });
}

// Bezwijken: zoals uitgeput raken in Aeon's End.
export function bezwijk(g, i) {
  const h = g.helden[i];
  if (h.bezweken) return;
  h.bezweken = true;
  h.moed = 0;
  ev(g, { t: "bezweken", held: i });
  log(g, `${naam(g, i)} is bezweken. De god roert zich twee keer.`);
  if (g.helden.every(x => x.bezweken)) { eindig(g, "verlies", "Alle helden zijn bezweken."); return; }
  g.rij.unshift(
    { soort: "effect", e: { soort: "roert", n: 2 }, bron: "bezwijken" },
    { soort: "kringKapot", held: i },
  );
}

// Schade van een held aan de god of een monster.
export function doeSchade(g, doel, n, { stil = false, schildBreker = false } = {}) {
  if (doel !== "god") {
    const m = g.inSpel.find(x => x.uid === doel && godDef(x).soort === "monster");
    if (!m) doel = "god";
    else {
      if (m.schild > 0 && !schildBreker) {
        m.schild--;
        ev(g, { t: "schild", uid: m.uid });
        log(g, `Het schild van ${godDef(m).naam} vangt de klap op.`);
      } else if (n > 0) {
        if (m.schild > 0) { m.schild--; ev(g, { t: "schild", uid: m.uid }); log(g, `Het schild van ${godDef(m).naam} breekt.`); }
        m.leven = Math.max(0, m.leven - n);
        ev(g, { t: "monster", uid: m.uid, n: -n });
        log(g, `${godDef(m).naam} krijgt ${n} schade.`);
        if (m.leven <= 0) { monsterDood(g, m); return; }
      }
      if (stil) { m.stil = true; log(g, `${godDef(m).naam} slaat zijn volgende beurt over.`); }
      return;
    }
  }
  if (n <= 0) return;
  if (g.god.kudde > 0) {
    const weg = Math.min(g.god.kudde, n);
    g.god.kudde -= weg; n -= weg;
    ev(g, { t: "kudde", n: -weg });
    log(g, `De Kudde vangt ${weg} schade op (${g.god.kudde} over).`);
    if (n <= 0) return;
  }
  g.god.leven = Math.max(0, g.god.leven - n);
  ev(g, { t: "god", n: -n });
  log(g, `${B.goden[g.god.id].naam} krijgt ${n} schade.`);
  if (g.god.leven <= 0) eindig(g, "winst", `${B.goden[g.god.id].naam} is teruggedreven in de slaap.`);
}

export function monsterDood(g, m) {
  g.inSpel = g.inSpel.filter(x => x.uid !== m.uid);
  ev(g, { t: "dood", uid: m.uid });
  log(g, `${godDef(m).naam} is verslagen.`);
  const bijSterven = godDef(m).bijSterven;
  if (bijSterven) g.rij.push(...bijSterven.map(e => ({ soort: "effect", e, bron: `${godDef(m).naam} sterft`, uitleg: godDef(m).tekst })));
  if (m.id === "doornwicht") return;
  if (g.god.id === "morghast") { g.god.knekelput.push({ id: m.id }); log(g, `${godDef(m).naam} valt in de knekelput.`); }
  else g.godAfleg.push({ uid: m.uid, id: m.id });
}

export function eindig(g, uitslag, reden) {
  if (g.uitslag) return;
  g.uitslag = uitslag;
  g.reden = reden;
  g.rij = [];
  g.keuze = null;
  ev(g, { t: "einde", uitslag, reden });
  log(g, reden);
}

export function controleerLegeStapel(g) {
  if (!g.uitslag && !g.godStapel.length && !g.inSpel.length)
    eindig(g, "winst", `${B.goden[g.god.id].naam} heeft niets meer om mee te dreigen en zakt terug in de slaap.`);
}

// Extra schade voor een spreuk door "zolang voorbereid"-kaarten in andere kringen van dezelfde held.
export function spreukBonus(g, i) {
  let b = 0;
  for (const k of g.helden[i].kringen) if (k.spreuk && !k.kapot) b += kaartDef(k.spreuk).zolangVoorbereid?.spreukBonus || 0;
  return b;
}

export function openKost(k) { return k.nodig * k.kost; }
