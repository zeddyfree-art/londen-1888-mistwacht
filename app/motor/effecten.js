// Effecten zijn data: { soort: "schade", n: 3 }. Hier staat wat elke soort doet.
// - spelerEffect: kaarten van de helden. Keuzes (doel, bondgenoot, optie) zitten al in ctx.
// - godEffect: kaarten en regels van de god. Moeten de helden iets kiezen, dan zet het
//   effect g.keuze en geeft "wacht" terug; na de keuze wordt hetzelfde effect opnieuw uitgevoerd.

import { B } from "./bibliotheek.js";
import { schud, willekeurig } from "./toeval.js";
import {
  ev, log, naam, trek, levend, isVerlicht, kaartDef, godDef, nieuweKaart, eindig,
  londenSchade, londenHerstel, schadeHeld, gruwelHeld, herstelHeld, geefMoed, doeSchade, openKost, monsterDood, spreukBonus,
} from "./regels.js";

const DOOD = new Set(["waanzin", "vloek"]);
export const isDodeKaart = k => DOOD.has(kaartDef(k).soort);
const monsterVan = (g, uid) => g.inSpel.find(m => m.uid === uid && godDef(m).soort === "monster");

// Stem een poort af (ook gebruikt door vermogens en artefacten).
export function stemAf(g, i, kring) {
  const h = g.helden[i];
  let k = kring != null ? h.kringen[kring] : null;
  if (!k || k.open || k.kapot) k = h.kringen.filter(x => !x.open && !x.kapot).sort((a, b) => openKost(a) - openKost(b))[0];
  if (!k) return;
  k.nodig--; k.afgestemd = true;
  if (k.nodig <= 0) { k.open = true; k.nodig = 0; }
  ev(g, { t: "kring", held: i, kring: h.kringen.indexOf(k) });
  log(g, `${naam(g, i)} stemt poort ${h.kringen.indexOf(k) + 1} af${k.open ? ": hij is open" : ""}.`);
}

// ---------- Effecten van de helden ----------

export function spelerEffecten(g, lijst, ctx) {
  for (const e of lijst || []) { if (g.uitslag) return; spelerEffect(g, e, ctx); }
}

function wie(g, ctx, w) {
  if (w === "zelf") return [ctx.held];
  if (w === "elk") return g.helden.map((_, i) => i);
  if (w === "anderen") return g.helden.map((_, i) => i).filter(i => i !== ctx.held);
  const b = ctx.bondgenoot ?? ctx.held;
  return [b];
}

export function spelerEffect(g, e, ctx) {
  const h = g.helden[ctx.held];
  switch (e.soort) {
    case "ether": {
      let n = e.n;
      if (e.naKristal && h.kristallenGespeeld > 1) n += e.naKristal;
      if (e.naZelfde && (h.gespeeldIds || []).filter(x => x === ctx.kaart?.id).length > 1) n += e.naZelfde;
      if (e.alsBezield && h.kringen.some(k => k.bezield)) n += e.alsBezield;
      h.ether += n; ev(g, { t: "ether", held: ctx.held, n });
      break;
    }
    case "kringEther": h.kringEther += e.n; ev(g, { t: "ether", held: ctx.held, n: e.n }); break;
    case "schadeBonus": ctx.bonus = (ctx.bonus || 0) + e.n; break;
    case "schade": {
      const doel = ctx.doel ?? "god";
      const opMonster = doel !== "god" && g.inSpel.some(m => m.uid === doel);
      let n = e.n + (ctx.bonus || 0) + (opMonster ? e.monsterExtra || 0 : 0);
      if (e.perOpenPoort) n += h.kringen.filter(k => k.open).length * e.perOpenPoort;
      if (e.perVoorbereid) n += h.kringen.filter(k => k.spreuk).length * e.perVoorbereid;
      if (e.verlichtExtra && isVerlicht(h)) n += e.verlichtExtra;
      doeSchade(g, doel, n, { stil: e.stil, schildBreker: e.schildBreker });
      break;
    }
    case "schadeGod": doeSchade(g, "god", e.n + (ctx.bonus || 0)); break;
    case "schadeMonsters":
      for (const m of g.inSpel.filter(x => godDef(x).soort === "monster")) { if (g.uitslag) return; doeSchade(g, m.uid, e.n + (ctx.bonus || 0)); }
      break;
    case "trek": for (const i of wie(g, ctx, e.wie)) trek(g, i, e.n); break;
    case "moed": for (const i of wie(g, ctx, e.wie)) geefMoed(g, i, e.n); break;
    case "herstel": {
      const lichaam = e.keuze && ctx.herstel === "geest" ? 0 : e.lichaam || 0;
      const geest = e.keuze && ctx.herstel !== "geest" ? 0 : e.geest || 0;
      for (const i of wie(g, ctx, e.wie)) herstelHeld(g, i, lichaam, geest);
      break;
    }
    case "londenHerstel": londenHerstel(g, e.n); break;
    case "gruwelZelf": gruwelHeld(g, ctx.held, e.n, kaartDef(ctx.kaart)?.naam); break;
    case "schadeZelf": schadeHeld(g, ctx.held, e.n, kaartDef(ctx.kaart)?.naam); break;
    case "londenSchade": londenSchade(g, e.n, kaartDef(ctx.kaart)?.naam); break;
    case "etherKwijt": h.ether = 0; h.kringEther = 0; log(g, `${naam(g, ctx.held)} verliest al zijn Ether.`); break;
    case "zieGod": g.zicht.god = true; break;
    case "afstemGratis": stemAf(g, ctx.held, ctx.kring); break;
    case "afstemAnder": stemAf(g, ctx.bondgenoot ?? ctx.held, ctx.kring); break;
    case "spreukTerug": {
      for (let j = h.afleg.length - 1; j >= 0; j--) {
        if (kaartDef(h.afleg[j]).soort === "spreuk") { const [k] = h.afleg.splice(j, 1); h.hand.push(k); log(g, `${kaartDef(k).naam} gaat terug naar de hand.`); break; }
      }
      break;
    }
    case "vernietigZelf":
    case "vernietigKaart": {
      const zelf = e.soort === "vernietigZelf";
      const uid = zelf ? ctx.kaart.uid : ctx.vernietig;
      if (uid == null) break;
      const stapels = zelf ? [h.gespeeld, h.afleg] : e.alleenHand ? [h.hand] : [h.hand, h.afleg];
      const stapel = stapels.find(kaarten => kaarten.some(k => k.uid === uid));
      if (!stapel || (!zelf && uid === ctx.kaart.uid)) {
        throw new Error(e.alleenHand ? "Kies een kaart uit je hand." : "Kies een andere kaart uit je hand of aflegstapel.");
      }
      const [kaart] = stapel.splice(stapel.findIndex(k => k.uid === uid), 1);
      log(g, `${naam(g, ctx.held)} vernietigt ${kaartDef(kaart).naam}.`);
      ev(g, { t: "vernietigd", held: ctx.held, uid: kaart.uid });
      break;
    }
    case "verbanWaanzin": {
      const j = h.hand.findIndex(k => kaartDef(k).soort === "waanzin");
      if (j >= 0) { const [k] = h.hand.splice(j, 1); log(g, `${kaartDef(k).naam} is verbannen.`); ev(g, { t: "verbannen", held: ctx.held }); }
      break;
    }
    case "stil": { const m = monsterVan(g, ctx.doel); if (m) { m.stil = true; log(g, `${godDef(m).naam} slaat zijn volgende beurt over.`); ev(g, { t: "stil", uid: m.uid }); } break; }
    case "korting": h.korting = (h.korting || 0) + e.n; break;
    case "versla": {
      const m = monsterVan(g, ctx.doel);
      if (!m) throw new Error("Kies een monster.");
      if (m.leven > e.max) throw new Error(`Dit monster heeft meer dan ${e.max} Leven.`);
      monsterDood(g, m);
      break;
    }
    case "monsterOnderop": {
      const m = monsterVan(g, ctx.doel);
      if (!m) throw new Error("Kies een monster.");
      g.inSpel = g.inSpel.filter(x => x !== m);
      if (m.id !== "doornwicht") g.godStapel.push({ uid: m.uid, id: m.id });
      ev(g, { t: "dood", uid: m.uid });
      log(g, `${godDef(m).naam} verdwijnt${m.id !== "doornwicht" ? " onderop de godstapel" : ""}.`);
      break;
    }
    case "godOnderop": {
      if (!g.godStapel.length) break;
      const k = g.godStapel.shift(); g.godStapel.push(k);
      g.zicht.god = false;
      log(g, `${naam(g, ctx.held)} onderschept een kaart van de god: hij gaat onderop de godstapel.`);
      ev(g, { t: "godOnderop" });
      break;
    }
    case "gratisKoop": {
      const s = g.markt[ctx.stapel];
      const d = s && B.kaarten[s.id];
      if (!s || s.over <= 0 || d.kost > e.max || (e.alleen && d.soort !== e.alleen)) throw new Error(`Kies een ${e.alleen || "kaart"} van ${e.max} of minder uit de markt.`);
      s.over--;
      h.hand.push(nieuweKaart(g, s.id));
      ev(g, { t: "koop", held: ctx.held, id: s.id, stapel: ctx.stapel });
      log(g, `${naam(g, ctx.held)} neemt ${d.naam} gratis uit de markt.`);
      break;
    }
    case "herhaalKristal": {
      const kristal = [...h.gespeeld].reverse().find(k => kaartDef(k).soort === "kristal" && k.uid !== ctx.kaart?.uid);
      if (!kristal) throw new Error("Speel eerst een kristal deze beurt.");
      log(g, `${naam(g, ctx.held)} speelt ${kaartDef(kristal).naam} nog een keer.`);
      spelerEffecten(g, effectenVan(g, ctx.held, kaartDef(kristal), 0), { ...ctx, kaart: kristal });
      break;
    }
    case "aflegNaarHand": {
      const j = ctx.bondgenoot ?? ctx.held, x = g.helden[j];
      const genomen = [];
      for (let p = x.afleg.length - 1; p >= 0 && genomen.length < e.n; p--) {
        if (e.alleen && kaartDef(x.afleg[p]).soort !== e.alleen) continue;
        genomen.push(...x.afleg.splice(p, 1));
      }
      x.hand.push(...genomen);
      if (genomen.length) log(g, `${naam(g, j)} neemt ${genomen.map(k => kaartDef(k).naam).join(", ")} terug in de hand.`);
      if (e.vrijVoorbereiden) x.vrijVoorbereiden = true;
      break;
    }
    case "bovensteSpreuk": {
      const top = h.stapel.slice(0, e.n);
      const spreuken = top.filter(k => kaartDef(k).soort === "spreuk").sort((a, b) => kaartDef(b).kost - kaartDef(a).kost);
      if (spreuken.length) { h.stapel.splice(h.stapel.indexOf(spreuken[0]), 1); h.hand.push(spreuken[0]); log(g, `${naam(g, ctx.held)} ziet ${kaartDef(spreuken[0]).naam} aankomen en neemt hem in de hand.`); }
      else log(g, `${naam(g, ctx.held)} ziet geen spreuk in de bovenste ${e.n} kaarten.`);
      break;
    }
    case "bekijkBovenste": {
      if (!h.stapel.length && h.afleg.length) { h.stapel = h.afleg; h.afleg = []; ev(g, { t: "omdraaien", held: ctx.held }); }
      if (h.stapel.length && ctx.bovensteAfleggen) { const k = h.stapel.shift(); h.afleg.push(k); log(g, `${naam(g, ctx.held)} legt ${kaartDef(k).naam} af van de stapel.`); }
      break;
    }
    case "rotzooiWeg": {
      g.helden.forEach((x, j) => {
        if (x.stapel[0] && isDodeKaart(x.stapel[0])) { const k = x.stapel.shift(); log(g, `${kaartDef(k).naam} bovenop de stapel van ${naam(g, j)} wordt verbannen.`); ev(g, { t: "verbannen", held: j }); }
      });
      break;
    }
    case "klokKijk": {
      if (!g.klok.stapel.length) break;
      g.zicht.klok = Math.max(g.zicht.klok, 1);
      if (ctx.klokOnderop) { const s = g.klok.stapel.shift(); g.klok.stapel.push(s); log(g, "De volgende klokslag schuift naar achteren."); ev(g, { t: "klokOnderop" }); g.zicht.klok = 0; }
      break;
    }
    case "aflegVoorTrek": {
      if (ctx.afleg == null) break;
      const p = h.hand.findIndex(k => k.uid === ctx.afleg);
      if (p < 0) throw new Error("Kies een kaart uit je hand.");
      const [k] = h.hand.splice(p, 1); h.afleg.push(k);
      const j = ctx.bondgenoot ?? ctx.held;
      trek(g, j, 1);
      log(g, `${naam(g, ctx.held)} legt ${kaartDef(k).naam} af; ${naam(g, j)} trekt een kaart.`);
      break;
    }
    case "vernietigVoorSchade": {
      const lijst = (ctx.vernietigLijst || []).slice(0, e.max);
      for (const uid of lijst) {
        const p = h.hand.findIndex(k => k.uid === uid);
        if (p < 0) throw new Error("Kies kaarten uit je hand.");
        const [k] = h.hand.splice(p, 1);
        log(g, `${naam(g, ctx.held)} vernietigt ${kaartDef(k).naam}.`);
        ev(g, { t: "vernietigd", held: ctx.held, uid });
        doeSchade(g, ctx.doel ?? "god", e.per + (ctx.bonus || 0));
        if (g.uitslag) return;
      }
      break;
    }
    case "teken": {
      if (e.alleenUitOud && !h.kringen[ctx.kringIndex]?.oud) break;
      const k = h.kringen.find(x => x.oud && !x.kapot);
      if (!k || k.tekens >= 3) break;
      k.tekens++; k.bonus++;
      ev(g, { t: "kring", held: ctx.held, kring: h.kringen.indexOf(k) });
      log(g, `${naam(g, ctx.held)} kerft een Teken in de Oude poort (${k.tekens}).`);
      break;
    }
    case "bezieling": {
      const j = ctx.bondgenoot ?? ctx.held, k = g.helden[j].kringen[ctx.kring];
      if (!k || k.kapot) throw new Error("Kies een poort.");
      if (e.weg) {
        if (!k.bezield) throw new Error("Op die poort ligt geen Bezieling.");
        k.bezield = false; herstelHeld(g, j, e.weg, 0);
        log(g, `De Bezieling op poort ${ctx.kring + 1} van ${naam(g, j)} wordt omgezet in kracht.`);
      } else {
        if (k.bezield) throw new Error("Op die poort ligt al een Bezieling.");
        k.bezield = true;
        log(g, `${naam(g, ctx.held)} bezielt poort ${ctx.kring + 1} van ${naam(g, j)}.`);
      }
      ev(g, { t: "kring", held: j, kring: ctx.kring });
      break;
    }
    case "herstelPerOpenPoort": herstelHeld(g, ctx.bondgenoot ?? ctx.held, h.kringen.filter(k => k.open).length * (e.n || 1), 0); break;
    case "spreekUit": {
      // Spreek een voorbereide spreuk nu uit (artefacten en vermogens).
      const j = e.vanAnder ? ctx.bondgenoot ?? ctx.held : ctx.held;
      const x = g.helden[j];
      const kr = e.oudePoort ? x.kringen.findIndex(k => k.oud) : ctx.kring;
      const k = x.kringen[kr];
      if (!k?.spreuk) throw new Error("Kies een poort met een voorbereide spreuk.");
      if (e.dezeBeurt && !k.dezeBeurt) throw new Error("Alleen een spreuk die je deze beurt voorbereidde.");
      spreekSpreukUit(g, j, kr, { doel: ctx.doel, bonus: e.bonus || 0, blijft: e.blijft });
      break;
    }
    default: throw new Error(`Onbekend speler-effect: ${e.soort}`);
  }
}

// Een voorbereide spreuk uitspreken: naar de aflegstapel (tenzij hij blijft), dan het effect.
// Poorten: bonus, Bezieling (+1 Moed), Wachtpoort (Londen +1).
export function spreekSpreukUit(g, i, kr, a = {}) {
  const h = g.helden[i];
  const k = h.kringen[kr];
  const spreuk = k.spreuk;
  const def = kaartDef(spreuk);
  if (!a.blijft) { k.spreuk = null; k.dezeBeurt = false; h.afleg.push(spreuk); }
  ev(g, { t: "uitspreken", held: i, kring: kr, id: spreuk.id });
  log(g, `${naam(g, i)} spreekt ${def.naam} uit.`);
  const ctx = { held: i, doel: a.doel ?? "god", bondgenoot: a.bondgenoot, herstel: a.herstel, vernietig: a.vernietig, vernietigLijst: a.vernietigLijst,
    kaart: spreuk, kringIndex: kr, bonus: spreukBonus(g, i) + (k.open ? k.bonus : 0) + (a.bonus || 0) };
  if (a.extra && def.extra) {
    if ((def.extra.kost?.moed || 0) > h.moed) throw new Error("Je hebt niet genoeg Moed.");
    h.moed -= def.extra.kost?.moed || 0;
    spelerEffecten(g, def.extra.effecten, ctx);
  }
  spelerEffecten(g, effectenVan(g, i, def), ctx);
  if (k.bezield) { geefMoed(g, i, 1); log(g, `De Bezieling geeft ${naam(g, i)} 1 Moed.`); }
  if (k.wacht) londenHerstel(g, k.wacht);
}



// De effecten van een kaart van een held, met Verlichting en de gekozen optie.
export function effectenVan(g, i, def, optie) {
  if (def.opties) return def.opties[optie ?? 0].effecten;
  if (def.occult && def.verlicht && isVerlicht(g.helden[i])) return def.verlicht;
  return def.effecten || [];
}

// ---------- Effecten van de god ----------

function tekstDoel(doel) {
  return { keuze: "Welke held", minste: "Gelijk minste Lichaam: welke held", meeste: "Gelijk meeste Lichaam: welke held",
    meesteGeest: "Gelijk meeste Geest: welke held", meesteMoed: "Gelijk meeste Moed: welke held", meesteSpreuken: "Gelijk aantal spreuken: welke held" }[doel] || "Welke held";
}

// Kiest de held(en) voor een effect. Geeft null als de spelers eerst moeten kiezen.
function doelHelden(g, stap, doel, wat) {
  const lev = levend(g);
  if (doel === "elk") return g.helden.map((_, i) => i);
  if (!lev.length) return [];
  let opties = lev;
  const top = (f, max = true) => {
    const w = lev.map(f); const b = max ? Math.max(...w) : Math.min(...w);
    return lev.filter((_, j) => w[j] === b);
  };
  if (doel === "minste") opties = top(i => g.helden[i].lichaam, false);
  else if (doel === "meeste") opties = top(i => g.helden[i].lichaam);
  else if (doel === "meesteGeest") opties = top(i => g.helden[i].geest);
  else if (doel === "meesteMoed") {
    const vatbaar = lev.filter(i => B.helden[g.helden[i].id].klasse !== "charisma");
    if (!vatbaar.length) return [];
    const max = Math.max(...vatbaar.map(i => g.helden[i].moed));
    opties = vatbaar.filter(i => g.helden[i].moed === max);
  }
  else if (doel === "meesteSpreuken") {
    const tel = i => g.helden[i].kringen.filter(k => k.spreuk).length;
    opties = top(tel);
    if (tel(opties[0]) === 0) return [];
  }
  if (opties.length === 1) return opties;
  if (stap.antwoord != null && opties.includes(stap.antwoord)) return [stap.antwoord];
  g.keuze = { soort: "held", opties, tekst: `${stap.bron ? stap.bron + ": " : ""}${tekstDoel(doel)} ${wat}?`, uitleg: stap.uitleg };
  return null;
}

export function godEffect(g, stap) {
  const e = stap.e;
  const bron = stap.bron;
  const god = g.god;
  switch (e.soort) {
    case "londen": londenSchade(g, e.n, bron); return;
    case "schade":
    case "gruwel": {
      const lijst = doelHelden(g, stap, e.doel, `krijgt ${e.n} ${e.soort === "schade" ? "schade" : "Gruwel"}`);
      if (!lijst) return "wacht";
      for (const i of lijst) { if (g.uitslag) return; (e.soort === "schade" ? schadeHeld : gruwelHeld)(g, i, e.n, bron); }
      return;
    }
    case "roert": {
      const def = B.goden[god.id];
      const stappen = [];
      for (let k = 0; k < (e.n || 1); k++) {
        for (const r of [...def.roert, ...(god.roertExtra || [])]) {
          const x = { ...r };
          if (x.soort === "wicht" && god.wichtExtra) x.n += god.wichtExtra;
          stappen.push({ soort: "effect", e: x, bron: `${def.naam} roert zich`, uitleg: def.roertTekst });
        }
      }
      ev(g, { t: "roert", n: e.n || 1 });
      log(g, `${def.naam} roert zich${(e.n || 1) > 1 ? ` (${e.n} keer)` : ""}: ${def.roertTekst}`);
      g.rij.unshift(...stappen);
      return;
    }
    case "afleggen": {
      if (stap.held == null) {
        const l = doelHelden(g, stap, e.doel, `legt ${e.n} kaarten af`);
        if (!l) return "wacht";
        if (!l.length) return;
        stap.held = l[0]; stap.antwoord = null;
      }
      const h = g.helden[stap.held];
      let weg;
      if (h.hand.length <= e.n) weg = [...h.hand];
      else if (Array.isArray(stap.antwoord) && stap.antwoord.length === e.n) weg = h.hand.filter(k => stap.antwoord.includes(k.uid));
      else { g.keuze = { soort: "afleggen", held: stap.held, n: e.n, tekst: `${bron}: ${naam(g, stap.held)} legt ${e.n} kaarten uit de hand af. Welke?`, uitleg: stap.uitleg }; return "wacht"; }
      h.hand = h.hand.filter(k => !weg.includes(k));
      h.afleg.push(...weg);
      if (weg.length) {
        ev(g, { t: "afgelegd", held: stap.held, kaarten: weg.map(k => k.id) });
        log(g, `${naam(g, stap.held)} legt ${weg.map(k => kaartDef(k).naam).join(", ")} af.`);
      }
      return;
    }
    case "spreukenWeg": {
      const l = doelHelden(g, stap, "meesteSpreuken", "verliest zijn voorbereide spreuken");
      if (!l) return "wacht";
      for (const i of l) {
        const h = g.helden[i];
        let n = 0;
        for (const k of h.kringen) if (k.spreuk) { h.afleg.push(k.spreuk); k.spreuk = null; n++; }
        log(g, `${naam(g, i)} verliest ${n} voorbereide spreuk${n === 1 ? "" : "en"}.`);
        ev(g, { t: "kringen", held: i });
        schadeHeld(g, i, n, bron);
      }
      return;
    }
    case "moedWeg": for (const h of g.helden) h.moed = 0; log(g, "Alle helden verliezen hun Moed."); ev(g, { t: "moed" }); return;
    case "getij": {
      god.getij += e.n;
      ev(g, { t: "getij", n: e.n });
      log(g, `Het getij stijgt naar ${god.getij}.`);
      if (god.getij >= god.vloedBij) g.rij.unshift({ soort: "effect", e: { soort: "vloed" }, bron: "Vloed" });
      return;
    }
    case "vloed": {
      god.getij = 0;
      ev(g, { t: "vloed" });
      log(g, "De Vloed komt! Het water stroomt de straten in.");
      g.rij.unshift(
        { soort: "effect", e: { soort: "londen", n: 4 }, bron: "Vloed" },
        { soort: "effect", e: { soort: "schade", n: 2, doel: "minste" }, bron: "Vloed" },
      );
      return;
    }
    case "wicht": {
      for (let k = 0; k < e.n; k++) {
        const d = B.doornwicht;
        g.inSpel.push({ uid: g.volg++, id: d.id, leven: d.leven, max: d.leven, schild: 0, nieuw: true });
      }
      const n = g.inSpel.filter(m => m.id === "doornwicht").length;
      ev(g, { t: "wicht", n: e.n });
      log(g, `Er ${e.n === 1 ? "kruipt 1 doornwicht" : `kruipen ${e.n} doornwichten`} uit de grond (${n} in totaal).`);
      if (n >= god.wichtenVerlies) eindig(g, "verlies", `${n} doornwichten: Ysmara heeft de kinderen van Londen teruggeroepen.`);
      return;
    }
    case "schadePerWicht": {
      const n = g.inSpel.filter(m => m.id === "doornwicht").length * e.n;
      if (!n) return;
      const l = doelHelden(g, stap, e.doel, `krijgt ${n} schade`);
      if (!l) return "wacht";
      for (const i of l) schadeHeld(g, i, n, bron);
      return;
    }
    case "londenHerstel": londenHerstel(g, e.n); return;
    case "herstelElk": g.helden.forEach((_, i) => herstelHeld(g, i, e.lichaam || 0, e.geest || 0)); return;
    case "moedMin": for (const [i, h] of g.helden.entries()) { const w = Math.min(h.moed, e.n); if (w) { h.moed -= w; ev(g, { t: "moed", held: i, n: -w }); } } log(g, `Elke held verliest ${e.n} Moed.`); return;
    case "londenPerKudde": londenSchade(g, Math.floor(god.kudde / (e.deel || 2)), bron); return;
    case "londenPerWicht": londenSchade(g, g.inSpel.filter(m => m.id === "doornwicht").length * e.n, bron); return;
    case "opstaan": {
      const put = god.knekelput;
      if (!put.length) { if (!e.alle) londenSchade(g, 2, "de knekelput is leeg"); return; }
      const weg = e.alle ? put.splice(-(e.max || put.length)) : [put.pop()];
      for (const x of weg) {
        const d = B.godkaarten[x.id];
        const leven = god.volOpstaan ? Math.ceil(d.leven / 2) : Math.ceil(d.leven / 3);
        g.inSpel.push({ uid: g.volg++, id: d.id, leven, max: d.leven, schild: 0, nieuw: true });
        ev(g, { t: "opstaan", id: d.id });
        log(g, `${d.naam} kruipt uit de knekelput (${leven} Leven).`);
      }
      return;
    }
    case "vloek": {
      const l = doelHelden(g, stap, e.doel, "krijgt een Vloek");
      if (!l) return "wacht";
      for (const i of l) {
        if (!god.vloeken.length) { londenSchade(g, 2, "geen Vloeken meer"); continue; }
        const k = nieuweKaart(g, god.vloeken.shift());
        g.helden[i].afleg.push(k);
        ev(g, { t: "vloek", held: i, id: k.id });
        log(g, `${naam(g, i)} krijgt de Vloek ${kaartDef(k).naam}.`);
        if (god.vloekGruwel) gruwelHeld(g, i, god.vloekGruwel, "Vloek");
      }
      return;
    }
    case "kudde": {
      god.kudde += e.n;
      ev(g, { t: "kudde", n: e.n });
      log(g, `De Kudde groeit met ${e.n} (${god.kudde}).`);
      return;
    }
    case "splinter": {
      god.splinters = Math.max(0, god.splinters + e.n);
      ev(g, { t: "splinter", n: e.n });
      log(g, e.n > 0 ? `Er komt een Splinter bij (${god.splinters} van 7).` : `Er gaat een Splinter weg (${god.splinters} van 7).`);
      if (god.splinters >= 7) eindig(g, "verlies", "Zeven Splinters vinden elkaar: Karathos is heel.");
      return;
    }
    case "weer": {
      if (!god.weerStapel.length) god.weerStapel = schudWeer(g);
      let id = god.weerStapel.shift();
      if (e.hard) { const p = god.weerStapel.findIndex(x => B.weer[x].hard); id = B.weer[id].hard || p < 0 ? id : god.weerStapel.splice(p, 1)[0]; }
      const w = B.weer[id];
      god.weer = id;
      ev(g, { t: "weer", id });
      log(g, `Het weer: ${w.naam}. ${w.tekst}`);
      g.rij.splice(1, 0, ...w.effecten.map(x => ({ soort: "effect", e: x, bron: w.naam, uitleg: w.tekst })));
      return;
    }
    case "betover": {
      const l = doelHelden(g, stap, "meesteMoed", "raakt Betoverd");
      if (!l) return "wacht";
      for (const i of l) {
        const h = g.helden[i];
        const weg = god.betoverAlles ? h.moed : Math.min(h.moed, e.n);
        const tekort = e.n - weg; // wat hij niet met Moed kan betalen, betaalt hij met Lichaam
        if (weg) { h.moed -= weg; ev(g, { t: "moed", held: i, n: -weg }); }
        log(g, `${naam(g, i)} raakt Betoverd en verliest ${weg} Moed${tekort > 0 ? ` en ${tekort} Lichaam` : ""}.`);
        if (tekort > 0) schadeHeld(g, i, tekort, "Betovering");
        if (e.gruwel && !g.uitslag) gruwelHeld(g, i, e.gruwel, "Betovering");
      }
      return;
    }
    case "extraSlag": {
      if (god.extraSlagen >= god.maxSlagen) { londenSchade(g, 2, "de klok slaat dertien"); return; }
      god.extraSlagen++;
      g.klok.stapel.push("god+"); // achteraan: hoogstens één extra slag per ronde van de klok
      ev(g, { t: "extraSlag" });
      log(g, `De klok slaat dertien: er komt een extra slag voor de god achteraan in de klok (${god.extraSlagen}).`);
      return;
    }
    case "leugen": {
      const vrij = g.markt.map((m, j) => j).filter(j => g.markt[j].over > 0 && !g.markt[j].leugen);
      if (!vrij.length) { londenSchade(g, 2, "elke stapel liegt al"); return; }
      const j = vrij.sort((a, b) => B.kaarten[g.markt[b].id].kost - B.kaarten[g.markt[a].id].kost)[0];
      g.markt[j].leugen = true;
      ev(g, { t: "leugen", stapel: j });
      log(g, `Er ligt een Leugen op de stapel ${B.kaarten[g.markt[j].id].naam}.`);
      return;
    }
    case "koers": {
      if (god.koers >= 3 && e.n > 0) { londenSchade(g, 2, "de markt is in paniek"); return; }
      god.koers = Math.max(0, Math.min(3, god.koers + e.n));
      ev(g, { t: "koers", n: e.n });
      log(g, `De koers ${e.n > 0 ? "stijgt" : "daalt"} naar +${god.koers}.`);
      return;
    }
    case "godHerstel": {
      g.god.leven = Math.min(g.god.max, g.god.leven + e.n);
      ev(g, { t: "god", n: e.n });
      return;
    }
    default: throw new Error(`Onbekend god-effect: ${e.soort}`);
  }
}

export { godDef };

function schudWeer(g) {
  const ids = Object.keys(B.weer).filter(id => !g.god.alleenHardWeer || B.weer[id].hard);
  return schud(g, ids);
}
