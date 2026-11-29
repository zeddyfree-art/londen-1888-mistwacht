// Effecten zijn data: { soort: "schade", n: 3 }. Hier staat wat elke soort doet.
// - spelerEffect: kaarten van de helden. Keuzes (doel, bondgenoot, optie) zitten al in ctx.
// - godEffect: kaarten en regels van de god. Moeten de helden iets kiezen, dan zet het
//   effect g.keuze en geeft "wacht" terug; na de keuze wordt hetzelfde effect opnieuw uitgevoerd.

import { B } from "./bibliotheek.js";
import {
  ev, log, naam, trek, levend, isVerlicht, kaartDef, godDef, nieuweKaart, eindig,
  londenSchade, londenHerstel, schadeHeld, gruwelHeld, herstelHeld, geefMoed, doeSchade, openKost,
} from "./regels.js";

// ---------- Effecten van de helden ----------

export function spelerEffecten(g, lijst, ctx) {
  for (const e of lijst || []) { if (g.uitslag) return; spelerEffect(g, e, ctx); }
}

function wie(g, ctx, w) {
  if (w === "zelf") return [ctx.held];
  if (w === "elk") return g.helden.map((_, i) => i);
  const b = ctx.bondgenoot ?? ctx.held;
  return [b];
}

export function spelerEffect(g, e, ctx) {
  const h = g.helden[ctx.held];
  switch (e.soort) {
    case "ether": {
      let n = e.n;
      if (e.naKristal && h.kristallenGespeeld > 1) n += e.naKristal;
      h.ether += n; ev(g, { t: "ether", held: ctx.held, n });
      break;
    }
    case "kringEther": h.kringEther += e.n; ev(g, { t: "ether", held: ctx.held, n: e.n }); break;
    case "schadeBonus": ctx.bonus = (ctx.bonus || 0) + e.n; break;
    case "schade": {
      const doel = ctx.doel ?? "god";
      const opMonster = doel !== "god" && g.inSpel.some(m => m.uid === doel);
      const n = e.n + (ctx.bonus || 0) + (opMonster ? e.monsterExtra || 0 : 0);
      doeSchade(g, doel, n, { stil: e.stil });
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
    case "afstemGratis": {
      let k = ctx.kring != null ? h.kringen[ctx.kring] : null;
      if (!k || k.open || k.kapot) k = h.kringen.filter(x => !x.open && !x.kapot).sort((a, b) => openKost(a) - openKost(b))[0];
      if (k) {
        k.nodig--; k.afgestemd = true;
        if (k.nodig <= 0) { k.open = true; k.nodig = 0; }
        ev(g, { t: "kring", held: ctx.held, kring: h.kringen.indexOf(k) });
        log(g, `${naam(g, ctx.held)} stemt poort ${h.kringen.indexOf(k) + 1} af${k.open ? ": hij is open" : ""}.`);
      }
      break;
    }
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
    default: throw new Error(`Onbekend speler-effect: ${e.soort}`);
  }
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
    meesteGeest: "Gelijk meeste Geest: welke held", meesteSpreuken: "Gelijk aantal spreuken: welke held" }[doel] || "Welke held";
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
        for (const r of def.roert) {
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
    case "londenPerWicht": londenSchade(g, g.inSpel.filter(m => m.id === "doornwicht").length * e.n, bron); return;
    case "opstaan": {
      const put = god.knekelput;
      if (!put.length) { if (!e.alle) londenSchade(g, 2, "de knekelput is leeg"); return; }
      const weg = e.alle ? put.splice(0) : [put.pop()];
      for (const x of weg) {
        const d = B.godkaarten[x.id];
        const leven = god.volOpstaan ? d.leven : Math.ceil(d.leven / 2);
        g.inSpel.push({ uid: g.volg++, id: d.id, leven, max: d.leven, schild: d.schild || 0, nieuw: true });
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
    case "godHerstel": {
      g.god.leven = Math.min(g.god.max, g.god.leven + e.n);
      ev(g, { t: "god", n: e.n });
      return;
    }
    default: throw new Error(`Onbekend god-effect: ${e.soort}`);
  }
}

export { godDef };
