// De spelmotor van Mistwacht. Pure functies zonder DOM.
//
//   const g = maakSpel({ god: "vathrun", helden: ["ambrose-pell", "hu-yiping"], stand: "normaal", seed: 42 });
//   const { g: nieuw, ev } = doe(g, { type: "speel", kaart: 12 });
//
// De god en de klok werken via een rij met stappen (g.rij). verwerk() voert stappen uit tot een
// held aan de beurt is of de helden iets moeten kiezen (g.keuze).

import { B } from "./bibliotheek.js";
import { schud } from "./toeval.js";
import {
  MAX_HAND_TREK, MOED_PRIJS, VERBAN_PRIJS, ev, log, naam, trek, kaartDef, godDef, nieuweKaart,
  isVerlicht, eindig, controleerLegeStapel, spreukBonus, openKost, monsterDood,
} from "./regels.js";
import { spelerEffecten, effectenVan, godEffect } from "./effecten.js";
import { gebruikVermogen, heldMetVermogen, moedVol } from "./vermogens.js";

// ---------- Opzet ----------

// Met meer helden komt elke held minder vaak aan de beurt. Londen houdt het dan wat langer vol.
// Ook heeft de god dan iets minder Leven.
export const LONDEN_EXTRA = [0, 0, 0, 5, 10];
export const GOD_EXTRA = [0, 0, 0, -5, -10];

export const MARKTAANTALLEN = { kristal: 3, artefact: 2, spreuk: 4 };

export function willekeurigeMarkt(g, aantallen = MARKTAANTALLEN) {
  const per = s => B.lijstMarkt.filter(k => k.soort === s);
  const kristallen = per("kristal");
  const drie = schud(g, kristallen.filter(k => k.kost === 3))[0];
  const k = [drie, ...schud(g, kristallen.filter(x => x !== drie)).slice(0, aantallen.kristal - 1)];
  const a = schud(g, per("artefact")).slice(0, aantallen.artefact);
  const s = schud(g, per("spreuk")).slice(0, aantallen.spreuk);
  return [...k, ...a, ...s].sort((x, y) => volgorde(x) - volgorde(y)).map(x => x.id);
}

export function pasMarktAan(g, markt, aantallen) {
  return Object.entries(aantallen).flatMap(([soort, n]) => {
    const gekozen = markt.filter(id => B.kaarten[id].soort === soort).slice(0, n);
    const vrij = B.lijstMarkt.filter(k => k.soort === soort && !gekozen.includes(k.id));
    return [...gekozen, ...schud(g, vrij).slice(0, n - gekozen.length).map(k => k.id)];
  });
}

const volgorde = k => ({ kristal: 0, artefact: 100, spreuk: 200 }[k.soort] + k.kost);

export function maakSpel({ god, helden, markt = null, stand = "normaal", seed = Date.now() }) {
  if (!helden?.length || helden.length > 4) throw new Error("Kies 1 tot 4 helden.");
  const st = B.standen[stand];
  const gd = B.goden[god];
  const g = {
    versie: 1, rng: seed | 0 || 1, volg: 1, stand, seed,
    helden: [], londen: { leven: st.londen + LONDEN_EXTRA[helden.length], max: st.londen + LONDEN_EXTRA[helden.length] },
    god: null, godStapel: [], godAfleg: [], inSpel: [],
    markt: [], klok: { stapel: [], afleg: [] },
    beurt: null, rij: [], keuze: null, beschermd: false,
    zicht: { god: false, klok: 0 }, waanzinTeller: 0, ronde: 0,
    uitslag: null, reden: null, log: [], ev: [],
  };

  g.helden = helden.map(id => {
    const d = B.helden[id];
    return {
      id, lichaam: st.lichaam, maxLichaam: st.lichaam, geest: st.geest, maxGeest: st.geest,
      moed: 0, ether: 0, kringEther: 0, kristallenGespeeld: 0, bezweken: false,
      hand: d.hand.map(k => nieuweKaart(g, k)),
      stapel: d.stapel.map(k => nieuweKaart(g, k)),
      afleg: [], gespeeld: [],
      kringen: d.kringen.map(k => ({ open: !!k.open, nodig: k.open ? 0 : k.nodig, kost: k.kost || 0, bonus: k.bonus || 0, spreuk: null, kapot: false, afgestemd: false })),
    };
  });

  const ex = st.expert ? gd.expert : {};
  g.god = {
    id: god, leven: gd.leven + st.godLeven + GOD_EXTRA[helden.length], max: gd.leven + st.godLeven + GOD_EXTRA[helden.length], expert: st.expert,
    getij: ex.getij ?? gd.start.getij ?? 0, vloedBij: ex.vloedBij ?? gd.start.vloedBij ?? 99,
    wichtenVerlies: gd.start.wichtenVerlies ?? 99, wichtExtra: ex.wichtExtra || 0,
    volOpstaan: !!ex.volOpstaan, vloekGruwel: ex.vloekGruwel || 0,
    knekelput: [], vloeken: schud(g, gd.start.vloeken || []),
  };

  // De godstapel: laag 3 onderop, dan laag 2, laag 1 bovenop. Binnen een laag geschud.
  const n = helden.length;
  const lagen = [1, 2, 3].map(l => {
    const gewoon = schud(g, B.gewoon.filter(k => k.laag === l)).slice(0, B.godstapel[`laag${l}`][n - 1]);
    const eigen = (B.eigen[god] || []).filter(k => k.laag === l);
    return schud(g, [...gewoon, ...eigen]);
  });
  g.godStapel = lagen.flat().map(k => nieuweKaart(g, k.id));

  g.markt = (markt || willekeurigeMarkt(g)).map(id => ({ id, over: B.kaarten[id].soort === "kristal" ? 7 : 5 }));
  g.klok.stapel = schud(g, B.klokslagen[String(n)]);

  log(g, `${gd.naam}, ${gd.titel}, ontwaakt. ${g.helden.map((_, i) => naam(g, i)).join(", ")} houden de wacht.`);
  g.rij.push({ soort: "volgendeSlag" });
  verwerk(g);
  return g;
}

// ---------- De rij ----------

export function verwerk(g) {
  let veiligheid = 0;
  while (g.rij.length && !g.keuze && !g.uitslag) {
    if (++veiligheid > 5000) throw new Error("Oneindige lus in de rij.");
    const stap = g.rij[0];
    const r = STAPPEN[stap.soort](g, stap);
    if (r === "wacht") return;
    if (g.rij[0] === stap) g.rij.shift();
    else { const j = g.rij.indexOf(stap); if (j >= 0) g.rij.splice(j, 1); }
  }
}

const STAPPEN = {
  volgendeSlag(g) {
    if (!g.klok.stapel.length) {
      g.klok.stapel = schud(g, g.klok.afleg);
      g.klok.afleg = [];
      g.ronde++;
      log(g, "Big Ben begint opnieuw te slaan.");
    }
    const slag = g.klok.stapel.shift();
    g.klok.afleg.push(slag);
    if (g.zicht.klok) g.zicht.klok--;
    ev(g, { t: "klokslag", slag });
    if (slag === "god") g.rij.splice(1, 0, { soort: "muur" }, { soort: "godBeurt" });
    else if (slag === "joker") g.rij.splice(1, 0, { soort: "joker" });
    else g.rij.splice(1, 0, { soort: "heldBeurt", held: slag });
  },

  joker(g, stap) {
    if (g.helden.length === 1) stap.antwoord = 0;
    if (stap.antwoord == null) { g.keuze = { soort: "held", opties: g.helden.map((_, i) => i), tekst: "Big Ben slaat een vrije slag. Welke held is aan de beurt?" }; return "wacht"; }
    g.rij.splice(1, 0, { soort: "heldBeurt", held: stap.antwoord });
  },

  heldBeurt(g, stap) {
    const i = stap.held;
    const h = g.helden[i];
    g.beurt = { held: i, fase: "uitspreken", nr: (g.beurt?.nr || 0) + 1 };
    h.ether = 0; h.kringEther = 0; h.kristallenGespeeld = 0;
    if (!h.kringen.some(k => k.spreuk)) g.beurt.fase = "hoofd";
    ev(g, { t: "beurt", held: i });
    log(g, `— ${naam(g, i)} is aan de beurt.`);
    // Daarna wacht de motor op acties van de speler.
  },

  muur(g, stap) {
    const i = heldMetVermogen(g, "klokslag");
    if (i < 0) return;
    if (stap.antwoord == null) { g.keuze = { soort: "ja-nee", held: i, vermogen: true, tekst: `De klok wijst de god aan. Gebruikt ${naam(g, i)} de Muur van Whitechapel? (geen schade en geen Gruwel deze beurt)` }; return "wacht"; }
    if (stap.antwoord) {
      g.beschermd = true;
      g.helden[i].moed = 0;
      ev(g, { t: "vermogen", held: i });
      log(g, `${naam(g, i)} gaat voor de stad staan.`);
    }
  },

  godBeurt(g) {
    g.beurt = { held: null, god: true, nr: (g.beurt?.nr || 0) + 1 };
    for (const m of g.inSpel) m.nieuw = false;
    ev(g, { t: "beurt", god: true });
    log(g, `— ${B.goden[g.god.id].naam} is aan de beurt.`);
    g.rij.splice(1, 0, ...g.inSpel.map(m => ({ soort: "kaartBeurt", uid: m.uid })), { soort: "godTrek" }, { soort: "eindeBeurt" });
  },

  kaartBeurt(g, stap) {
    const m = g.inSpel.find(x => x.uid === stap.uid);
    if (!m) return;
    const d = godDef(m);
    if (d.soort === "monster") {
      if (m.stil) { m.stil = false; log(g, `${d.naam} slaat een beurt over.`); return; }
      ev(g, { t: "doorlopend", uid: m.uid });
      g.rij.splice(1, 0, ...d.doorlopend.map(e => ({ soort: "effect", e, bron: d.naam, uitleg: d.tekst })));
    } else {
      m.teller--;
      ev(g, { t: "teller", uid: m.uid });
      if (m.teller <= 0) {
        g.inSpel = g.inSpel.filter(x => x !== m);
        g.godAfleg.push({ uid: m.uid, id: m.id });
        log(g, `Het ritueel ${d.naam} is voltooid.`);
        ev(g, { t: "ritueel", uid: m.uid, id: m.id });
        g.rij.splice(1, 0, ...d.effecten.map(e => ({ soort: "effect", e, bron: d.naam, uitleg: d.tekst })));
      }
    }
  },

  godTrek(g) {
    if (!g.godStapel.length) {
      log(g, "De godstapel is op.");
      g.rij.splice(1, 0, { soort: "effect", e: { soort: "roert", n: 3 }, bron: "lege stapel" });
      return;
    }
    const k = g.godStapel.shift();
    g.zicht.god = false;
    g.rij.splice(1, 0, { soort: "godKaart", kaart: k });
  },

  godKaart(g, stap) {
    const k = stap.kaart;
    const d = godDef(k);
    if (!stap.getoond) { stap.getoond = true; ev(g, { t: "godkaart", id: k.id }); log(g, `De god trekt ${d.naam}.`); }
    const odile = d.soort !== "monster" ? heldMetVermogen(g, "godTrekt") : -1;
    if (odile >= 0 && stap.antwoord == null) {
      g.keuze = { soort: "ja-nee", held: odile, vermogen: true, kaart: k.id, tekst: `${naam(g, odile)} voelt het aankomen: ${d.naam}. Gebruik Voorgevoel om de kaart af te leggen?` };
      return "wacht";
    }
    if (odile >= 0 && stap.antwoord) {
      g.helden[odile].moed = 0;
      g.godAfleg.push(k);
      ev(g, { t: "vermogen", held: odile });
      log(g, `${naam(g, odile)} wendt ${d.naam} af.`);
      return;
    }
    if (d.soort === "onheil") {
      g.godAfleg.push(k);
      g.rij.splice(1, 0, ...d.effecten.map(e => ({ soort: "effect", e, bron: d.naam, uitleg: d.tekst })));
    } else if (d.soort === "monster") {
      g.inSpel.push({ uid: k.uid, id: k.id, leven: d.leven, max: d.leven, schild: d.schild || 0, nieuw: true });
      if (d.meteen) g.rij.splice(1, 0, ...d.meteen.map(e => ({ soort: "effect", e, bron: d.naam, uitleg: d.tekst })));
    } else {
      g.inSpel.push({ uid: k.uid, id: k.id, teller: d.teller, nieuw: true });
      if (d.meteen) g.rij.splice(1, 0, ...d.meteen.map(e => ({ soort: "effect", e, bron: d.naam, uitleg: d.tekst })));
    }
  },

  effect(g, stap) { return godEffect(g, stap); },

  kringKapot(g, stap) {
    const h = g.helden[stap.held];
    const heel = h.kringen.map((k, j) => j).filter(j => !h.kringen[j].kapot);
    if (!heel.length) return;
    let j = heel.length === 1 ? heel[0] : stap.antwoord;
    if (j == null || !heel.includes(j)) { g.keuze = { soort: "kring", held: stap.held, opties: heel, tekst: `${naam(g, stap.held)} is bezweken en verliest een poort. Welke?` }; return "wacht"; }
    const k = h.kringen[j];
    if (k.spreuk) { h.afleg.push(k.spreuk); k.spreuk = null; }
    k.kapot = true; k.open = false;
    ev(g, { t: "kringen", held: stap.held });
    log(g, `Poort ${j + 1} van ${naam(g, stap.held)} is gebroken.`);
  },

  eindeBeurt(g) {
    const b = g.beurt;
    if (b?.held != null) {
      const h = g.helden[b.held];
      h.afleg.push(...h.gespeeld);
      h.gespeeld = [];
      trek(g, b.held, Math.max(0, MAX_HAND_TREK - h.hand.length));
      h.ether = 0; h.kringEther = 0;
      for (const k of h.kringen) k.afgestemd = false;
    }
    if (b?.god) g.beschermd = false;
    controleerLegeStapel(g);
    g.beurt = { ...b, fase: "klaar" };
    g.rij.splice(1, 0, { soort: "volgendeSlag" });
  },
};

// ---------- Acties ----------

function fout(t) { throw new Error(t); }

export function doe(g0, a) {
  const g = structuredClone(g0);
  g.ev = [];
  if (g.uitslag) fout("Het spel is voorbij.");
  if (a.type === "kies") {
    if (!g.keuze) fout("Er is niets te kiezen.");
    g.rij[0].antwoord = a.waarde;
    g.keuze = null;
    verwerk(g);
    return { g, ev: g.ev };
  }
  if (g.keuze) fout("Maak eerst een keuze.");
  const i = g.beurt?.held;
  if (i == null || g.rij.length) fout("Er is nu geen held aan de beurt.");
  const h = g.helden[i];

  if (a.type === "uitspreken") {
    if (g.beurt.fase !== "uitspreken") fout("Spreuken spreek je uit aan het begin van je beurt.");
    spreekUit(g, i, a.kring, a);
  } else if (a.type === "verder") {
    if (g.beurt.fase === "uitspreken") naarHoofdfase(g, i);
    else {
      kiesAflegvolgorde(h, a.aflegvolgorde);
      g.rij.push({ soort: "eindeBeurt" });
    }
  } else {
    if (g.beurt.fase === "uitspreken") naarHoofdfase(g, i);
    hoofdActie(g, i, h, a);
  }
  verwerk(g);
  return { g, ev: g.ev };
}

function kiesAflegvolgorde(h, volgorde) {
  if (volgorde == null) return;
  const kaarten = new Map(h.gespeeld.map(k => [k.uid, k]));
  if (!Array.isArray(volgorde) || volgorde.length !== kaarten.size || new Set(volgorde).size !== kaarten.size || volgorde.some(uid => !kaarten.has(uid))) {
    fout("Kies elke gespeelde kaart één keer.");
  }
  h.gespeeld = volgorde.map(uid => kaarten.get(uid));
}

function moetNog(h) { return h.kringen.filter(k => k.spreuk && !k.open); }

function naarHoofdfase(g, i) {
  const h = g.helden[i];
  if (moetNog(h).length) fout("Spreuken in een poort die nog niet open is, moet je eerst uitspreken.");
  g.beurt.fase = "hoofd";
}

export function spreekUit(g, i, kr, a = {}) {
  const h = g.helden[i];
  const k = h.kringen[kr];
  if (!k?.spreuk) fout("Daar ligt geen spreuk.");
  const spreuk = k.spreuk;
  const def = kaartDef(spreuk);
  k.spreuk = null;
  h.afleg.push(spreuk);
  ev(g, { t: "uitspreken", held: i, kring: kr, id: spreuk.id });
  log(g, `${naam(g, i)} spreekt ${def.naam} uit.`);
  const ctx = { held: i, doel: a.doel ?? "god", bondgenoot: a.bondgenoot, herstel: a.herstel, vernietig: a.vernietig, kaart: spreuk, bonus: spreukBonus(g, i) + (k.open ? k.bonus : 0) };
  if (a.extra && def.extra) {
    if ((def.extra.kost?.moed || 0) > h.moed) fout("Je hebt niet genoeg Moed.");
    h.moed -= def.extra.kost?.moed || 0;
    spelerEffecten(g, def.extra.effecten, ctx);
  }
  spelerEffecten(g, effectenVan(g, i, def), ctx);
}

function betaal(h, n, kring = false) {
  let rest = n;
  if (kring) { const k = Math.min(h.kringEther, rest); h.kringEther -= k; rest -= k; }
  if (rest > h.ether) fout("Je hebt niet genoeg Ether.");
  h.ether -= rest;
}

function hoofdActie(g, i, h, a) {
  switch (a.type) {
    case "speel": {
      const j = h.hand.findIndex(k => k.uid === a.kaart);
      if (j < 0) fout("Die kaart heb je niet in je hand.");
      const k = h.hand[j];
      const def = kaartDef(k);
      if (def.soort === "spreuk") fout("Een spreuk bereid je voor in een poort.");
      if (def.soort === "waanzin") fout("Waanzin doet niets. Je kunt hem verbannen voor 2 Ether.");
      h.hand.splice(j, 1);
      if (def.soort === "vloek") { ev(g, { t: "verbannen", held: i }); log(g, `${naam(g, i)} speelt de Vloek ${def.naam} en is er vanaf.`); }
      else { h.gespeeld.push(k); if (def.soort === "kristal") h.kristallenGespeeld++; log(g, `${naam(g, i)} speelt ${def.naam}.`); }
      ev(g, { t: "speel", held: i, id: k.id });
      spelerEffecten(g, effectenVan(g, i, def, a.optie), { held: i, doel: a.doel ?? "god", bondgenoot: a.bondgenoot, herstel: a.herstel, kring: a.kring, vernietig: a.vernietig, kaart: k, bonus: 0 });
      break;
    }
    case "koop": {
      const s = g.markt[a.stapel];
      if (!s || s.over <= 0) fout("Die stapel is leeg.");
      const def = B.kaarten[s.id];
      betaal(h, def.kost);
      s.over--;
      const k = nieuweKaart(g, s.id);
      h.afleg.push(k);
      ev(g, { t: "koop", held: i, id: s.id, stapel: a.stapel });
      log(g, `${naam(g, i)} koopt ${def.naam}.`);
      break;
    }
    case "moed": {
      if (moedVol(g, i)) fout("Je Moed is al vol.");
      betaal(h, MOED_PRIJS);
      h.moed++;
      ev(g, { t: "moed", held: i, n: 1 });
      break;
    }
    case "afstemmen": {
      const k = h.kringen[a.kring];
      if (!k || k.kapot || k.open) fout("Deze poort kun je niet afstemmen.");
      betaal(h, k.kost, true);
      k.nodig--; k.afgestemd = true;
      if (k.nodig <= 0) { k.open = true; k.nodig = 0; }
      ev(g, { t: "kring", held: i, kring: a.kring });
      log(g, `${naam(g, i)} stemt poort ${a.kring + 1} af${k.open ? ": hij is nu open" : ""}.`);
      break;
    }
    case "openen": {
      const k = h.kringen[a.kring];
      if (!k || k.kapot || k.open) fout("Deze poort kun je niet openen.");
      betaal(h, openKost(k), true);
      k.open = true; k.nodig = 0; k.afgestemd = true;
      ev(g, { t: "kring", held: i, kring: a.kring });
      log(g, `${naam(g, i)} opent poort ${a.kring + 1}.`);
      break;
    }
    case "voorbereiden": {
      const j = h.hand.findIndex(k => k.uid === a.kaart);
      if (j < 0 || kaartDef(h.hand[j]).soort !== "spreuk") fout("Kies een spreuk uit je hand.");
      const k = h.kringen[a.kring];
      if (!k || k.kapot) fout("Deze poort is gebroken.");
      if (k.spreuk) fout("In deze poort ligt al een spreuk.");
      if (!k.open && !k.afgestemd) fout("Een spreuk kan alleen in een open poort, of in een poort die je deze beurt hebt afgestemd.");
      k.spreuk = h.hand.splice(j, 1)[0];
      ev(g, { t: "voorbereiden", held: i, kring: a.kring, id: k.spreuk.id });
      log(g, `${naam(g, i)} bereidt ${kaartDef(k.spreuk).naam} voor in poort ${a.kring + 1}.`);
      break;
    }
    case "verstoren": {
      const m = g.inSpel.find(x => x.uid === a.uid);
      const d = m && godDef(m);
      if (!d?.verstoren) fout("Dit ritueel kun je niet verstoren.");
      betaal(h, d.verstoren.ether);
      g.inSpel = g.inSpel.filter(x => x !== m);
      g.godAfleg.push({ uid: m.uid, id: m.id });
      ev(g, { t: "verstoord", uid: m.uid });
      log(g, `${naam(g, i)} verstoort het ritueel ${d.naam}.`);
      break;
    }
    case "verban": {
      const j = h.hand.findIndex(k => k.uid === a.kaart);
      if (j < 0 || kaartDef(h.hand[j]).soort !== "waanzin") fout("Kies een Waanzin-kaart uit je hand.");
      betaal(h, VERBAN_PRIJS);
      const [k] = h.hand.splice(j, 1);
      ev(g, { t: "verbannen", held: i });
      log(g, `${naam(g, i)} verbant ${kaartDef(k).naam}.`);
      break;
    }
    case "vermogen": gebruikVermogen(g, i, a); break;
    default: fout(`Onbekende actie: ${a.type}`);
  }
}

// ---------- Hulp voor scherm en bot ----------

export function aanDeBeurt(g) { return g.keuze || g.rij.length || g.uitslag ? null : g.beurt?.held ?? null; }
export function moetUitspreken(g, i) { return moetNog(g.helden[i]).length > 0; }
export function kanVoorbereiden(k) { return !k.kapot && !k.spreuk && (k.open || k.afgestemd); }
export { isVerlicht, openKost, moedVol, monsterDood };
