// Meet hoe sterk elke marktkaart is: elke held krijgt 1 exemplaar op een wisselende plek in zijn trekstapel,
// en we vergelijken met precies dezelfde potjes (zelfde zaadjes) zonder die kaart.
// Gebruik: node tools/kaarttest.js [--potjes 400] [--stand expert] [--helden 2] [--schrijf]
import fs from "fs";
import path from "path";
import { laad, root } from "./laad.js";
import { B } from "../app/motor/bibliotheek.js";
import { maakSpel, doe } from "../app/motor/spel.js";
import { speelBotZet } from "../app/motor/bot.js";
import { nieuweKaart } from "../app/motor/regels.js";

laad();
const arg = (n, s) => { const j = process.argv.indexOf("--" + n); return j < 0 ? s : process.argv[j + 1]; };
const potjes = +arg("potjes", 400), stand = arg("stand", "expert"), nHelden = +arg("helden", 2);
const goden = B.lijstGoden.map(g => g.id), helden = B.lijstHelden.map(h => h.id);

function opzet(s) {
  let r = s * 7919 + 17;
  const nr = () => (r = (r * 9301 + 49297) % 233280);
  const pool = [...helden], h = [];
  while (h.length < nHelden) h.push(pool.splice(nr() % pool.length, 1)[0]);
  return { god: goden[nr() % goden.length], helden: h };
}
function speel(s, kaart) {
  const o = opzet(s);
  let g = maakSpel({ ...o, stand, seed: s });
  if (kaart) g.helden.forEach((h, j) => h.stapel.splice((s * 3 + j * 2) % 6, 0, nieuweKaart(g, kaart)));
  let z = 0;
  while (!g.uitslag && ++z < 20000) g = speelBotZet(g, doe).g;
  return { winst: g.uitslag === "winst" ? 1 : 0, godLeven: g.god.leven / g.god.max, londen: g.londen.leven };
}
// Een lege kaart als ijkpunt: elke extra kaart verschuift de stapel (er wordt nooit geschud).
B.kaarten["_leeg"] = { id: "_leeg", naam: "Lege kaart", soort: "artefact", kost: 0, groep: "test", tekst: "Doet niets.", effecten: [] };
const basis = [];
for (let s = 1; s <= potjes; s++) basis.push(speel(s));
const bw = basis.reduce((a, r) => a + r.winst, 0) / potjes;
const bg = basis.reduce((a, r) => a + r.godLeven, 0) / potjes;
console.log(`Basis (${stand}, ${nHelden} helden, ${potjes} potjes): winkans ${(100 * bw).toFixed(1)}%, god houdt gemiddeld ${(100 * bg).toFixed(0)}% Leven over\n`);
let lw = 0, lg = 0;
for (let s = 1; s <= potjes; s++) { const r = speel(s, "_leeg"); lw += r.winst; lg += r.godLeven; }
console.log(`Met een lege kaart: winkans ${(100 * lw / potjes).toFixed(1)}% (dus ${(100 * (lw / potjes - bw)).toFixed(1)} punten door alleen het verschuiven)\n`);
const nulW = lw / potjes, nulG = lg / potjes;
const uit = [];
for (const k of B.lijstMarkt) {
  let w = 0, gl = 0;
  for (let s = 1; s <= potjes; s++) { const r = speel(s, k.id); w += r.winst; gl += r.godLeven; }
  const dw = w / potjes - nulW, dg = nulG - gl / potjes;
  uit.push({ id: k.id, naam: k.naam, soort: k.soort, kost: k.kost, winst: +(100 * dw).toFixed(1), godSchade: +(100 * dg).toFixed(1) });
}
uit.sort((a, b) => a.soort.localeCompare(b.soort) || a.kost - b.kost);
console.log("soort     kost  kaart                       Δwinkans t.o.v. lege kaart  Δschade aan god (% van Leven)  per kostpunt");
for (const r of uit) console.log(`${r.soort.padEnd(9)} ${String(r.kost).padStart(3)}   ${r.naam.padEnd(27)} ${(r.winst > 0 ? "+" : "") + r.winst.toFixed(1).padStart(5)}%   ${(r.godSchade > 0 ? "+" : "") + r.godSchade.toFixed(1).padStart(5)}%      ${(r.winst / r.kost).toFixed(2)}`);
if (process.argv.includes("--schrijf")) fs.writeFileSync(path.join(root, "ontwerp/kaartbalans.json"), JSON.stringify({ datum: new Date().toISOString().slice(0, 10), stand, helden: nHelden, potjes, basis: +(100 * bw).toFixed(1), leeg: +(100 * nulW).toFixed(1), kaarten: uit }, null, 1) + "\n");
