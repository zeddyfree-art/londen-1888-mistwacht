// Een eenvoudige speler voor de testbot (en later voor hints op het scherm).
// botActie(g) geeft de volgende actie voor de held die aan de beurt is; botKeuze(g) beantwoordt g.keuze.

import { B } from "./bibliotheek.js";
import { kaartDef, godDef, openKost, isVerlicht, MOED_PRIJS, VERBAN_PRIJS } from "./regels.js";
import { kanVoorbereiden, moetUitspreken, marktPrijs } from "./spel.js";
import { moedVol, VRAAGT, vraagtVan } from "./vermogens.js";
import { isDodeKaart } from "./effecten.js";

// Hoe gevaarlijk is een monster? (schade per beurt, ruwweg)
function dreiging(m) {
  const d = godDef(m);
  let t = 0;
  for (const e of d.doorlopend || []) {
    if (e.soort === "roert") t += 4;
    else if (e.soort === "londen") t += e.n * 1.2;
    else if (e.soort === "schade") t += e.n * (e.doel === "elk" ? 2 : 1);
    else if (e.soort === "gruwel") t += e.n * 0.7;
    else if (["splinter", "koers", "leugen", "kudde", "extraSlag"].includes(e.soort)) t += 3;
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
  return lijst.filter(e => e.soort === "schade" || e.soort === "vernietigVoorSchade").reduce((s, e) => s + (e.n ?? e.per), 0);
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
  if (effecten.some(e => e.soort === "schade" || e.soort === "vernietigVoorSchade")) p.doel = kiesDoel(g, schadeVan(g, i, def) || 2);
  if (def.opties) p.optie = 0;
  extraParameters(g, i, effecten, p, uitgesloten);
  return p;
}

const dreigendsteMonster = g => monsters(g).sort((a, b) => dreiging(b) - dreiging(a))[0];

// Keuzes voor de nieuwere effecten (fase 3).
function extraParameters(g, i, effecten, p, uitgesloten = []) {
  const h = g.helden[i];
  const heeft = s => effecten.find(e => e.soort === s);
  if (heeft("stil") && !p.doel) p.doel = dreigendsteMonster(g)?.uid ?? "god";
  if (heeft("stil") && p.doel === "god") p.doel = dreigendsteMonster(g)?.uid ?? "god";
  const versla = heeft("versla");
  if (versla) p.doel = monsters(g).filter(m => m.leven <= versla.max).sort((a, b) => dreiging(b) - dreiging(a))[0]?.uid ?? null;
  if (heeft("monsterOnderop")) p.doel = dreigendsteMonster(g)?.uid ?? null;
  const koop = heeft("gratisKoop");
  if (koop) {
    const opties = g.markt.map((m, j) => ({ j, d: B.kaarten[m.id], m })).filter(x => x.m.over > 0 && !x.m.leugen && x.d.kost <= koop.max && (!koop.alleen || x.d.soort === koop.alleen));
    p.stapel = opties.sort((a, b) => b.d.kost - a.d.kost)[0]?.j ?? null;
  }
  if (heeft("aflegVoorTrek")) p.afleg = h.hand.find(k => !uitgesloten.includes(k.uid) && isDodeKaart(k))?.uid;
  if (heeft("vernietigVoorSchade")) {
    const weg = h.hand.filter(k => !uitgesloten.includes(k.uid)).filter(k => isDodeKaart(k) || k.id === "kwarts" || k.id === "vonk")
      .sort((a, b) => (isDodeKaart(b) ? 1 : 0) - (isDodeKaart(a) ? 1 : 0)).slice(0, 2);
    p.vernietigLijst = weg.map(k => k.uid);
  }
  if (heeft("bekijkBovenste")) p.bovensteAfleggen = !!(h.stapel[0] && (isDodeKaart(h.stapel[0]) || h.stapel[0].id === "kwarts"));
  if (heeft("klokKijk")) p.klokOnderop = String(g.klok.stapel[0]).startsWith("god");
  if (heeft("afstemAnder")) {
    const kand = g.helden.flatMap((x, j) => x.kringen.map((k, kr) => ({ j, kr, k }))).filter(x => !x.k.open && !x.k.kapot)
      .sort((a, b) => a.k.nodig - b.k.nodig);
    if (kand[0]) { p.bondgenoot = kand[0].j; p.kring = kand[0].kr; }
  }
  const bez = heeft("bezieling");
  if (bez && !bez.weg) {
    const kand = g.helden.flatMap((x, j) => x.kringen.map((k, kr) => ({ j, kr, k }))).filter(x => x.k.open && !x.k.bezield && !x.k.kapot);
    if (kand[0]) { p.bondgenoot = kand[0].j; p.kring = kand[0].kr; } else p.ongeldig = true;
  }
  if (bez?.weg) {
    const kand = g.helden.flatMap((x, j) => x.kringen.map((k, kr) => ({ j, kr, k }))).filter(x => x.k.bezield && !x.k.kapot);
    if (kand[0]) { p.bondgenoot = kand[0].j; p.kring = kand[0].kr; } else p.ongeldig = true;
  }
  const uit = heeft("spreekUit");
  if (uit && !uit.oudePoort) {
    const kand = g.helden.flatMap((x, j) => x.kringen.map((k, kr) => ({ j, kr, k })))
      .filter(x => x.k.spreuk && (uit.vanAnder || x.j === i) && (!uit.dezeBeurt || x.k.dezeBeurt))
      .sort((a, b) => schadeVan(g, b.j, kaartDef(b.k.spreuk)) - schadeVan(g, a.j, kaartDef(a.k.spreuk)));
    if (kand[0]) { p.bondgenoot = kand[0].j; p.kring = kand[0].kr; p.doel = kiesDoel(g, schadeVan(g, kand[0].j, kaartDef(kand[0].k.spreuk)) + (uit.bonus || 0)); }
    else p.ongeldig = true;
  }
  if (uit?.oudePoort) {
    const k = h.kringen.find(x => x.oud);
    if (!k?.spreuk) p.ongeldig = true; else p.doel = kiesDoel(g, schadeVan(g, i, kaartDef(k.spreuk)) + k.bonus);
  }
  if (heeft("herhaalKristal") && !h.gespeeld.some(k => kaartDef(k).soort === "kristal")) p.ongeldig = true;
  if ((versla || heeft("monsterOnderop")) && p.doel == null) p.ongeldig = true;
  if (koop && p.stapel == null) p.ongeldig = true;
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
  const speelbaar = h.hand.filter(k => ["kristal", "artefact"].includes(kaartDef(k).soort))
    .map(k => ({ k, p: parametersVoor(g, i, kaartDef(k), [k.uid]) })).filter(x => !x.p.ongeldig);
  if (speelbaar.length) {
    const { k, p } = speelbaar.sort((a, b) => kaartDef(a.k).kost - kaartDef(b.k).kost)[0];
    const def = kaartDef(k);
    if (def.id === "stormlantaarn") p.optie = h.kringen.some(x => !x.open && !x.kapot) && g.londen.leven > g.londen.max - 3 ? 0 : 1;
    if (def.opties && def.opties.some(o => o.effecten.some(e => e.soort === "moed")) && !moedVol(g, i) && def.id !== "gitten-rozenkrans") p.optie = h.moed >= B.helden[h.id].vermogen.moed - 2 ? 1 : 0;
    if (def.id === "mesmeristenpenning") { const z = zwaksteHeld(g, "lichaam"); if (g.helden[z].lichaam <= g.helden[z].maxLichaam - 3) { p.optie = 1; p.bondgenoot = z; } }
    if (def.id === "gitten-rozenkrans" && !moedVol(g, i) && h.moed >= B.helden[h.id].vermogen.moed - 1) p.optie = 1;
    return { type: "speel", kaart: k.uid, ...p };
  }

  // 2. Vermogen als de Moed vol is.
  const v = B.helden[h.id].vermogen;
  if (v.wanneer === "hoofd" && moedVol(g, i)) {
    const a = vermogenActie(g, i);
    if (a) return a;
  }

  // 3. Waanzin en Leugens verbannen; Splinters terugroven.
  if (g.god.roofPrijs && g.god.splinters >= 3 && h.ether >= g.god.roofPrijs) return { type: "roof" };
  const waanzin = h.hand.find(k => kaartDef(k).soort === "waanzin");
  if (waanzin && h.ether >= VERBAN_PRIJS) return { type: "verban", kaart: waanzin.uid };

  // 4. Rituelen verstoren die bijna klaar zijn.
  const kanBetalen = v => (v.ether || 0) <= h.ether && (v.moed || 0) <= h.moed && (v.kaarten || 0) <= h.hand.length && (!v.lichaam || h.lichaam > v.lichaam + 2);
  const ritueel = g.inSpel.filter(m => godDef(m).soort === "ritueel" && godDef(m).verstoren && m.teller <= 1 && kanBetalen(godDef(m).verstoren))
    .sort((a, b) => (godDef(b).verstoren.ether || 0) - (godDef(a).verstoren.ether || 0))[0];
  if (ritueel) {
    const v = godDef(ritueel).verstoren;
    const prio = c => (isDodeKaart(c) ? -10 : kaartDef(c).kost);
    return { type: "verstoren", uid: ritueel.uid, kaarten: v.kaarten ? h.hand.slice().sort((a, b) => prio(a) - prio(b)).slice(0, v.kaarten).map(c => c.uid) : undefined };
  }

  // 5. Spreuken voorbereiden in vrije kringen.
  const spreuken = h.hand.filter(k => kaartDef(k).soort === "spreuk").sort((a, b) => kaartDef(b).kost - kaartDef(a).kost);
  const vrij = h.kringen.map((k, j) => j).filter(j => kanVoorbereiden(h.kringen[j], h, spreuken[0] && kaartDef(spreuken[0])));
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
  const koopbaar = g.markt.map((s, j) => ({ j, d: B.kaarten[s.id], over: s.over, leugen: s.leugen }))
    .filter(x => x.over > 0 && !x.leugen && marktPrijs(g, h, x.d.id) <= h.ether && nut(x.d) >= 4);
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
  const v = B.helden[id].vermogen;
  if (!VRAAGT[id]) {
    // nieuwe helden: data-gedreven vermogen
    let optie;
    if (v.opties) {
      optie = 0;
      if (id === "ang-nima") optie = g.londen.leven <= g.londen.max - 6 && g.helden[i].lichaam >= 6 ? 1 : 0;
      if (id === "benedict-ashcombe") optie = g.helden.filter(x => !x.bezweken && x.lichaam <= x.maxLichaam - 2).length >= 2 ? 1 : 0;
      if (id === "septimus-crane") optie = g.helden[i].kringen.find(k => k.oud)?.spreuk && g.helden[i].kringen.find(k => k.oud).tekens >= 3 ? 1 : 0;
      if (id === "cordelia-vane") optie = g.helden.some(x => x.kringen.some(k => k.bezield && !k.kapot)) && g.helden.some(x => x.lichaam <= x.maxLichaam - 4) ? 1 : 0;
    }
    const effecten = v.opties ? v.opties[optie].effecten : v.effecten;
    const p = parametersVoor(g, i, { effecten }, []);
    if (p.ongeldig) return null;
    if (id === "paddy-flynn" && g.londen.leven > g.londen.max - 5) return null;
    if (id === "benedict-ashcombe" && optie === 0) { const z = zwaksteHeld(g, "lichaam"); if (g.helden[z].lichaam > g.helden[z].maxLichaam - 3) return null; p.bondgenoot = z; }
    if (id === "khalil-nasr" || id === "esme-valentine") p.bondgenoot = g.helden.map((h, j) => j).filter(j => j !== i)[0] ?? i;
    if (id === "hester-quayle" || id === "winnie-lusk") p.bondgenoot = i;
    return { ...a, ...p, optie };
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
