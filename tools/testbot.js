// Speelt potjes zonder scherm en meet de winkans.
// Gebruik: node tools/testbot.js --potjes 200 [--god vathrun] [--helden 2] [--stand normaal] [--schrijf] [--toon]
import fs from "fs";
import path from "path";
import { laad, root } from "./laad.js";
import { B } from "../app/motor/bibliotheek.js";
import { maakSpel, doe } from "../app/motor/spel.js";
import { speelBotZet } from "../app/motor/bot.js";

laad();
const arg = n => { const j = process.argv.indexOf("--" + n); return j < 0 ? null : process.argv[j + 1]; };
const vlag = n => process.argv.includes("--" + n);
const potjes = +(arg("potjes") || 100);
const goden = arg("god") ? [arg("god")] : B.lijstGoden.map(x => x.id);
const aantallen = arg("helden") ? [+arg("helden")] : [1, 2, 3, 4];
const standen = arg("stand") ? [arg("stand")] : ["beginner", "normaal", "expert", "uitsterven"];
const alleHelden = B.lijstHelden.map(h => h.id);

let seed = 1;
function speel(god, n, stand) {
  const s = seed++;
  const helden = [];
  const pool = [...alleHelden];
  let r = s * 9301 + 49297;
  while (helden.length < n) { r = (r * 9301 + 49297) % 233280; helden.push(pool.splice(r % pool.length, 1)[0]); }
  let g = maakSpel({ god, helden, stand, seed: s });
  let zetten = 0;
  while (!g.uitslag) {
    if (++zetten > 20000) throw new Error(`Te veel zetten (seed ${s})`);
    try { g = speelBotZet(g, doe).g; }
    catch (e) { e.message += ` (god ${god}, helden ${helden}, seed ${s}, zet ${zetten})`; throw e; }
  }
  if (vlag("toon")) console.log(g.log.join("\n"));
  return { winst: g.uitslag === "winst", reden: g.reden, beurten: g.beurt?.nr || 0, helden, godLeven: g.god.leven, londen: g.londen.leven };
}

const uit = { datum: new Date().toISOString().slice(0, 10), potjes, standen: {}, goden: {}, helden: {} };
const perHeld = {};
for (const stand of standen) {
  let w = 0, t = 0;
  for (const god of goden) for (const n of aantallen) {
    let gw = 0; const redenen = {}; let beurten = 0;
    for (let p = 0; p < potjes; p++) {
      const r = speel(god, n, stand);
      gw += r.winst; beurten += r.beurten;
      const kort = r.winst ? "winst" : r.reden.replace(/\d+/g, "#");
      redenen[kort] = (redenen[kort] || 0) + 1;
      for (const h of r.helden) { perHeld[h] ??= [0, 0]; perHeld[h][0] += r.winst; perHeld[h][1]++; }
    }
    w += gw; t += potjes;
    const sleutel = `${stand}/${god}/${n}`;
    uit.goden[sleutel] = { winkans: +(gw / potjes).toFixed(2), beurten: Math.round(beurten / potjes), redenen };
    console.log(`${sleutel.padEnd(28)} winkans ${(100 * gw / potjes).toFixed(0).padStart(3)}%  ~${Math.round(beurten / potjes)} beurten  ${JSON.stringify(redenen)}`);
  }
  uit.standen[stand] = { winkans: +(w / t).toFixed(2) };
  console.log(`== ${stand}: ${(100 * w / t).toFixed(0)}%\n`);
}
for (const [h, [w, t]] of Object.entries(perHeld)) uit.helden[h] = +(w / t).toFixed(2);
console.log("Per held:", uit.helden);
if (vlag("schrijf")) { fs.writeFileSync(path.join(root, "ontwerp/balans.json"), JSON.stringify(uit, null, 1) + "\n"); console.log("Geschreven: ontwerp/balans.json"); }
