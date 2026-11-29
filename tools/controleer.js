// Controleert de kaartdata: bestaan alle verwijzingen, kloppen de effecten, staat de art er?
// Gebruik: node tools/controleer.js
import fs from "fs";
import path from "path";
import { laad, root } from "./laad.js";
import { B } from "../app/motor/bibliotheek.js";
import { leesWiki, meldWikiWijzigingen } from "./wiki-regels.js";

const d = laad();
const fouten = [];
const f = t => fouten.push(t);
const SPELER = ["ether", "kringEther", "schadeBonus", "schade", "schadeGod", "schadeMonsters", "trek", "moed", "herstel", "londenHerstel", "gruwelZelf", "schadeZelf", "londenSchade", "etherKwijt", "zieGod", "afstemGratis", "spreukTerug", "verbanWaanzin", "vernietigKaart", "vernietigZelf",
  "afstemAnder", "stil", "korting", "versla", "monsterOnderop", "godOnderop", "gratisKoop", "herhaalKristal",
  "aflegNaarHand", "bovensteSpreuk", "bekijkBovenste", "rotzooiWeg", "klokKijk", "aflegVoorTrek", "vernietigVoorSchade", "teken", "bezieling",
  "herstelPerOpenPoort", "spreekUit"];
const GOD = ["londen", "schade", "gruwel", "roert", "afleggen", "spreukenWeg", "moedWeg", "getij", "vloed", "wicht", "schadePerWicht", "londenPerWicht", "opstaan", "vloek", "godHerstel",
  "kudde", "splinter", "weer", "betover", "extraSlag", "leugen", "koers", "herstelElk", "moedMin", "londenPerKudde", "londenHerstel"];
const DOEL = ["minste", "meeste", "keuze", "elk", "meesteSpreuken", "meesteGeest", "meesteMoed"];
const art = (wat, p) => { if (!p) f(`${wat}: geen art`); else if (!fs.existsSync(path.join(root, "art", p))) f(`${wat}: art ontbreekt (${p})`); };
const effecten = (wat, lijst, soorten) => (lijst || []).forEach(e => {
  if (!soorten.includes(e.soort)) f(`${wat}: onbekend effect ${e.soort}`);
  if (e.doel && !DOEL.includes(e.doel)) f(`${wat}: onbekend doel ${e.doel}`);
});

for (const k of Object.values(B.kaarten)) {
  art(k.naam, k.art);
  if (!k.tekst) f(`${k.naam}: geen tekst`);
  effecten(k.naam, k.effecten, SPELER); effecten(k.naam, k.verlicht, SPELER);
  (k.opties || []).forEach(o => effecten(k.naam, o.effecten, SPELER));
  if (k.extra) effecten(k.naam, k.extra.effecten, SPELER);
  if (k.occult && k.verlicht && !k.verlichtTekst) f(`${k.naam}: occult zonder verlichtTekst`);
  if (!["kristal", "artefact", "spreuk", "waanzin", "vloek"].includes(k.soort)) f(`${k.naam}: onbekende soort`);
  if (k.soort !== "waanzin" && !k.effecten && !k.opties) f(`${k.naam}: geen effecten`);
}
const markt = B.lijstMarkt;
for (const [s, min] of [["kristal", 3], ["artefact", 2], ["spreuk", 4]]) if (markt.filter(k => k.soort === s).length < min) f(`markt: te weinig ${s}`);
if (!markt.some(k => k.soort === "kristal" && k.kost === 3)) f("markt: geen kristal van 3");

for (const h of B.lijstHelden) {
  art(h.naam, h.art);
  for (const id of [...h.hand, ...h.stapel]) if (!B.kaarten[id]) f(`${h.naam}: onbekende kaart ${id}`);
  if (h.hand.length !== 5) f(`${h.naam}: beginhand moet 5 kaarten hebben`);
  if (h.kringen.length !== 4) f(`${h.naam}: moet 4 kringen hebben`);
  if (!h.vermogen?.tekst || !h.vermogen.moed) f(`${h.naam}: vermogen onvolledig`);
  effecten(h.naam + " (vermogen)", h.vermogen.effecten, SPELER);
  (h.vermogen.opties || []).forEach(o => effecten(h.naam + " (vermogen)", o.effecten, SPELER));
  if (!h.hand.concat(h.stapel).some(id => B.kaarten[id]?.held === h.id)) f(`${h.naam}: geen eigen beginkaart`);
}
for (const k of Object.values(B.godkaarten)) {
  art(k.naam, k.art);
  if (!k.tekst) f(`${k.naam}: geen tekst`);
  effecten(k.naam, k.effecten, GOD); effecten(k.naam, k.doorlopend, GOD); effecten(k.naam, k.meteen, GOD);
  if (k.soort === "monster" && !(k.leven > 0)) f(`${k.naam}: monster zonder Leven`);
  if (k.soort === "monster" && !k.doorlopend) f(`${k.naam}: monster zonder doorlopend effect`);
  if (k.soort === "ritueel" && !(k.teller > 0)) f(`${k.naam}: ritueel zonder teller`);
  effecten(k.naam + " (bij sterven)", k.bijSterven, GOD);
  for (const sleutel of Object.keys(k.verstoren || {})) if (!["ether", "kaarten", "moed", "lichaam"].includes(sleutel)) f(`${k.naam}: onbekende verstoorprijs ${sleutel}`);
}
for (const l of [1, 2, 3]) {
  const n = B.gewoon.filter(k => k.laag === l).length;
  const max = Math.max(...B.godstapel[`laag${l}`]);
  if (n < max) f(`gewone godkaarten laag ${l}: ${n}, nodig ${max}`);
}
for (const g of B.lijstGoden) {
  art(g.naam, g.art);
  if (g.veld) art(g.naam + " (veld)", g.veld);
  const eigen = B.eigen[g.id] || [];
  for (const l of [1, 2, 3]) if (eigen.filter(k => k.laag === l).length !== 3) f(`${g.naam}: laag ${l} moet 3 eigen kaarten hebben`);
  effecten(g.naam, g.roert, GOD);
  effecten(g.naam + " (beurtStart)", g.beurtStart, GOD);
  if (!g.regel || !g.roertTekst) f(`${g.naam}: regel of roertTekst ontbreekt`);
  for (const v of g.start.vloeken || []) if (!B.kaarten[v]) f(`${g.naam}: onbekende vloek ${v}`);
  if (g.sfeer && !fs.existsSync(path.join(root, "art/geluid", g.sfeer + ".mp3"))) f(`${g.naam}: sfeermuziek ontbreekt`);
}
for (const w of d.goden.weer || []) {
  art("weer " + w.naam, w.art);
  effecten("weer " + w.naam, w.effecten, GOD);
}
// teksten in de data: geen Engelse woorden uit Aeon's End
const verboden = /\b(breach|aether|nemesis|gravehold|unleash|charge)\b/i;
const zoekTekst = (o, w) => { if (typeof o === "string") { if (verboden.test(o)) f(`Engels woord in ${w}: ${o.slice(0, 60)}`); } else if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) if (!k.startsWith("_")) zoekTekst(v, w + "." + k); };
zoekTekst(d, "data");
try { meldWikiWijzigingen(root, leesWiki(root).hoofdstukken); }
catch (err) { f(err.message); }

if (fouten.length) { console.log(fouten.map(x => "✗ " + x).join("\n")); process.exit(1); }
console.log(`✓ Data in orde: ${Object.keys(B.kaarten).length} heldenkaarten, ${Object.keys(B.godkaarten).length} godkaarten, ${B.lijstHelden.length} helden, ${B.lijstGoden.length} goden.`);
