// Een eenvoudige speler voor de testbot (en later voor hints op het scherm).
// botActie(g) geeft de volgende actie voor de held die aan de beurt is; botKeuze(g) beantwoordt g.keuze.

import { B } from "./bibliotheek.js";
import { kaartDef, godDef, openKost, isVerlicht, MOED_PRIJS, VERBAN_PRIJS } from "./regels.js";
import { kanVoorbereiden, moetUitspreken } from "./spel.js";
import { moedVol, VRAAGT } from "./vermogens.js";

// Hoe gevaarlijk is een monster? (schade per beurt, ruwweg)
function dreiging(m) {
  const d = godDef(m);
  let t = 0;
  for (const e of d.doorlopend || []) {
    if (e.soort === "roert") t += 4;
    else if (e.soort === "londen") t += e.n * 1.2;
    else if (e.soort === "schade") t += e.n * (e.doel === "elk" ? 2 : 1);
    else if (e.soort === "gruwel") t += e.n * 0.7;
    else t += 2;
  }
  return t;
}

function monsters(g) { return g.inSpel.filter(m => godDef(m).soort === "monster"); }

export function kiesDoel(g, n) {
  if (g.god.leven <= n) return "god";
  const ms = monsters(g).filter(m => dreiging(m) > 0).sort((a, b) => dreiging(b) - dreiging(a));
  if (!ms.length) return "god";
  const doodbaar = ms.filter(m => !m.schild && m.leven <= n);
  if (doodbaar.length) return doodbaar[0].uid;
  const geschild = ms.filter(m => m.schild);
  if (geschild.length && n <= 2) return geschild[0].uid;
  // monsters eerst opruimen: het gevaarlijkste per punt Leven
  return ms.sort((a, b) => dreiging(b) / (b.leven + 3 * b.schild) - dreiging(a) / (a.leven + 3 * a.schild))[0].uid;
}

function schadeVan(g, i, def) {
  const lijst = def.occult && def.verlicht && isVerlicht(g.helden[i]) ? def.verlicht : def.effecten || [];
  return lijst.filter(e => e.soort === "schade").reduce((s, e) => s + e.n, 0);
}

function zwaksteHeld(g, wat = "lichaam") {
  const lev = g.helden.map((h, i) => i).filter(i => !g.helden[i].bezweken);
  if (!lev.length) return 0;
  return lev.sort((a, b) => (g.helden[a][wat] / g.helden[a]["max" + wat[0].toUpperCase() + wat.slice(1)]) - (g.helden[b][wat] / g.helden[b]["max" + wat[0].toUpperCase() + wat.slice(1)]))[0];
}

function parametersVoor(g, i, def, uitgesloten = []) {
  const p = {};
  const effecten = [...(def.effecten || []), ...(def.verlicht || []), ...(def.opties || []).flatMap(o => o.effecten)];
  if (effecten.some(e => e.wie === "bondgenoot")) {
    const herstel = effecten.find(e => e.soort === "herstel");
    if (herstel) p.bondgenoot = zwaksteHeld(g, herstel.lichaam ? "lichaam" : "geest");
    else {
      const andere = g.helden.map((h, j) => j).filter(j => j !== i && !moedVol(g, j));
      p.bondgenoot = andere[0] ?? i;
    }
  }
  const herstel = effecten.find(e => e.soort === "herstel" && e.keuze);
  if (herstel) {
    const h = g.helden[p.bondgenoot ?? i];
    p.herstel = h.maxGeest - h.geest > h.maxLichaam - h.lichaam ? "geest" : "lichaam";
  }
  const vernietig = effecten.find(e => e.soort === "vernietigKaart");
  if (vernietig) {
    const h = g.helden[i];
    const stapel = vernietig.alleenHand ? h.hand : [...h.afleg, ...h.hand];
    const kandidaten = stapel.filter(x => !uitgesloten.includes(x.uid));
    p.vernietig = (kandidaten.find(x => kaartDef(x).soort === "waanzin") || kandidaten.find(x => x.id === "kwarts" && (def.soort === "spreuk" || h.ether >= 3)))?.uid;
  }
  if (effecten.some(e => e.soort === "schade")) p.doel = kiesDoel(g, schadeVan(g, i, def) || 2);
  if (def.opties) p.optie = 0;
  return p;
}

const waarde = k => k.kost + (k.soort === "spreuk" ? 0.5 : 0);

export function botActie(g) {
  const i = g.beurt.held;
  const h = g.helden[i];

  if (g.beurt.fase === "uitspreken") {
    const j = h.kringen.findIndex(k => k.spreuk);
    if (j >= 0) {
      const def = kaartDef(h.kringen[j].spreuk);
      const a = { type: "uitspreken", kring: j, ...parametersVoor(g, i, def) };
      if (def.extra && h.moed >= (def.extra.kost?.moed || 0) && !moedVol(g, i) && h.moed > 0) a.extra = false;
      return a;
    }
    return { type: "verder" };
  }

  // 1. Vloeken eerst kwijt, dan kristallen en artefacten.
  const vloek = h.hand.find(k => kaartDef(k).soort === "vloek");
  if (vloek) return { type: "speel", kaart: vloek.uid };
  const speelbaar = h.hand.filter(k => ["kristal", "artefact"].includes(kaartDef(k).soort));
  if (speelbaar.length) {
    const k = speelbaar.sort((a, b) => kaartDef(a).kost - kaartDef(b).kost)[0];
    const def = kaartDef(k);
    const p = parametersVoor(g, i, def, [k.uid]);
    if (def.id === "gitten-rozenkrans" && !moedVol(g, i) && h.moed >= B.helden[h.id].vermogen.moed - 1) p.optie = 1;
    return { type: "speel", kaart: k.uid, ...p };
  }

  // 2. Vermogen als de Moed vol is.
  const v = B.helden[h.id].vermogen;
  if (v.wanneer === "hoofd" && moedVol(g, i)) {
    const a = vermogenActie(g, i);
    if (a) return a;
  }

  // 3. Waanzin verbannen.
  const waanzin = h.hand.find(k => kaartDef(k).soort === "waanzin");
  if (waanzin && h.ether >= VERBAN_PRIJS) return { type: "verban", kaart: waanzin.uid };

  // 4. Rituelen verstoren die bijna klaar zijn.
  const ritueel = g.inSpel.filter(m => godDef(m).soort === "ritueel" && godDef(m).verstoren && m.teller <= 1 && godDef(m).verstoren.ether <= h.ether)
    .sort((a, b) => godDef(b).verstoren.ether - godDef(a).verstoren.ether)[0];
  if (ritueel) return { type: "verstoren", uid: ritueel.uid };

  // 5. Spreuken voorbereiden in vrije kringen.
  const spreuken = h.hand.filter(k => kaartDef(k).soort === "spreuk").sort((a, b) => kaartDef(b).kost - kaartDef(a).kost);
  const vrij = h.kringen.map((k, j) => j).filter(j => kanVoorbereiden(h.kringen[j]));
  if (spreuken.length && vrij.length) {
    // de sterkste spreuk in een open kring, zodat hij niet geforceerd wordt
    const open = vrij.filter(j => h.kringen[j].open);
    return { type: "voorbereiden", kaart: spreuken[0].uid, kring: (open.length ? open : vrij)[0] };
  }

  // 6. Ether besteden.
  const ether = h.ether + h.kringEther;
  const dicht = h.kringen.map((k, j) => j).filter(j => !h.kringen[j].kapot && !h.kringen[j].open);
  const aantalOpen = h.kringen.filter(k => k.open).length;
  // Een spreuk in de hand zonder plek: stem een kring af om hem kwijt te kunnen.
  if (spreuken.length && dicht.length) {
    const j = dicht.sort((a, b) => h.kringen[a].kost - h.kringen[b].kost)[0];
    if (h.kringen[j].kost <= ether && (h.kringen[j].kost <= 3 || ether - h.kringen[j].kost < 3)) return { type: "afstemmen", kring: j };
  }
  if (dicht.length && aantalOpen < 3) {
    const j = dicht.sort((a, b) => openKost(h.kringen[a]) - openKost(h.kringen[b]))[0];
    if (openKost(h.kringen[j]) <= ether && openKost(h.kringen[j]) <= 5) return { type: "openen", kring: j };
  }
  if (h.kringEther > 0 && dicht.length) {
    const j = dicht.sort((a, b) => h.kringen[a].kost - h.kringen[b].kost)[0];
    if (h.kringen[j].kost <= ether) return { type: "afstemmen", kring: j };
  }
  const kaarten = [...h.hand, ...h.stapel, ...h.afleg, ...h.gespeeld, ...h.kringen.filter(k => k.spreuk).map(k => k.spreuk)].map(kaartDef);
  const gekocht = kaarten.filter(k => k.groep === "markt");
  const nKristal = gekocht.filter(k => k.soort === "kristal").length;
  const nSpreuk = gekocht.filter(k => k.soort === "spreuk").length;
  const laag = g.helden.some(x => !x.bezweken && x.geest <= x.maxGeest / 2) || g.helden.some(x => !x.bezweken && x.lichaam <= 4);
  const nut = d => {
    if (d.soort === "kristal") return d.kost + (nKristal < 3 ? 3 : nKristal < 5 ? 1 : -2);
    if (d.soort === "spreuk") return d.kost + (nSpreuk < nKristal + 1 ? 2.5 : 0.5);
    if (d.id === "laudanum" || d.id === "wijwater") return laag ? d.kost + 2 : 0;
    if (d.id === "stormlantaarn") return aantalOpen < 3 ? 4 : 0;
    return d.kost;
  };
  const koopbaar = g.markt.map((s, j) => ({ j, d: B.kaarten[s.id], over: s.over }))
    .filter(x => x.over > 0 && x.d.kost <= h.ether && nut(x.d) >= 4);
  if (koopbaar.length) {
    const b = koopbaar.sort((a, b) => nut(b.d) - nut(a.d))[0];
    // liever sparen voor een kring als er weinig open zijn
    const j = dicht.sort((a, b) => openKost(h.kringen[a]) - openKost(h.kringen[b]))[0];
    if (!(j != null && aantalOpen < 2 && openKost(h.kringen[j]) <= ether && b.d.kost < 5)) return { type: "koop", stapel: b.j };
  }
  if (dicht.length) {
    const j = dicht.sort((a, b) => h.kringen[a].kost - h.kringen[b].kost)[0];
    if (openKost(h.kringen[j]) <= ether) return { type: "openen", kring: j };
  }
  if (dicht.length && aantalOpen < 3) {
    const j = dicht.sort((a, b) => h.kringen[a].kost - h.kringen[b].kost)[0];
    if (h.kringen[j].kost <= ether) return { type: "afstemmen", kring: j };
  }
  if (h.ether >= MOED_PRIJS && !moedVol(g, i)) return { type: "moed" };
  if (dicht.length) {
    const j = dicht.sort((a, b) => h.kringen[a].kost - h.kringen[b].kost)[0];
    if (h.kringen[j].kost <= ether) return { type: "afstemmen", kring: j };
  }
  return { type: "verder" };
}

function vermogenActie(g, i) {
  const id = g.helden[i].id;
  const vraagt = VRAAGT[id] || [];
  const a = { type: "vermogen" };
  if (id === "bridie-kavanagh") {
    let beste = null;
    g.helden.forEach((h, j) => h.kringen.forEach((k, kr) => {
      if (!k.spreuk) return;
      const s = schadeVan(g, j, kaartDef(k.spreuk));
      if (!beste || s > beste.s) beste = { s, held: j, kring: kr };
    }));
    if (!beste || beste.s < 3) return null;
    const spreuk = g.helden[beste.held].kringen[beste.kring].spreuk;
    const def = kaartDef(spreuk);
    const eerste = parametersVoor(g, beste.held, def, [spreuk.uid]);
    return { ...a, ...eerste, held: beste.held, kring: beste.kring, doel2: "god",
      herhaling: parametersVoor(g, beste.held, def, [spreuk.uid, eerste.vernietig]) };
  }
  if (id === "ezra-whitlock") {
    const z = zwaksteHeld(g, "lichaam");
    const h = g.helden[z];
    if (g.londen.leven <= g.londen.max - 6 && h.lichaam >= h.maxLichaam - 3) return { ...a, optie: 1 };
    if (h.lichaam <= h.maxLichaam - 3 || h.geest <= h.maxGeest - 3) return { ...a, optie: 0, bondgenoot: z };
    if (g.londen.leven <= g.londen.max - 4) return { ...a, optie: 1 };
    return null;
  }
  if (vraagt.includes("doel")) a.doel = kiesDoel(g, 6);
  if (vraagt.includes("bondgenoot")) {
    if (id === "clementine-ashby") a.bondgenoot = g.helden.map((h, j) => j).sort((x, y) => g.helden[y].hand.length - g.helden[x].hand.length)[0];
    else a.bondgenoot = g.helden.map((h, j) => j).filter(j => j !== i)[0] ?? i;
  }
  return a;
}

export function botKeuze(g) {
  const k = g.keuze;
  if (k.soort === "ja-nee") return true;
  if (k.soort === "held") {
    // schade naar wie het het best kan hebben
    return k.opties.slice().sort((a, b) => (g.helden[b].lichaam + g.helden[b].geest / 2) - (g.helden[a].lichaam + g.helden[a].geest / 2))[0];
  }
  if (k.soort === "kring") {
    const h = g.helden[k.held];
    return k.opties.slice().sort((a, b) => score(h.kringen[a]) - score(h.kringen[b]))[0];
  }
  if (k.soort === "afleggen") {
    const h = g.helden[k.held];
    const prio = c => { const d = kaartDef(c); return d.soort === "waanzin" ? -10 : d.soort === "vloek" ? -5 : d.kost; };
    return h.hand.slice().sort((a, b) => prio(a) - prio(b)).slice(0, k.n).map(c => c.uid);
  }
  throw new Error(`Onbekende keuze: ${k.soort}`);
}
const score = k => (k.open ? 100 : 0) + (k.spreuk ? 50 : 0) - k.nodig * k.kost;

export function speelBotZet(g, doe) {
  if (g.keuze) return doe(g, { type: "kies", waarde: botKeuze(g) });
  return doe(g, botActie(g));
}

export { moetUitspreken };
