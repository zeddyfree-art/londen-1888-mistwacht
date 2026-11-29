// Haalt alle beelden en geluiden die de data noemt uit de zusterrepo's.
// Gebruik: node tools/kopieer-art.js ../londen-1888-kaartspel ../londen-1888
import fs from "fs";
import path from "path";
import { laad, root } from "./laad.js";
import { GELUIDEN, EXTRA_ART } from "./art-lijst.js";

const bronnen = process.argv.slice(2);
if (!bronnen.length) { console.log("Gebruik: node tools/kopieer-art.js <pad naar londen-1888-kaartspel> [<pad naar londen-1888>]"); process.exit(1); }
const d = laad();
const nodig = new Set(EXTRA_ART);
const zoek = o => { if (Array.isArray(o)) o.forEach(zoek); else if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) { if ((k === "art" || k === "veld") && typeof v === "string") nodig.add(v); else zoek(v); } };
zoek(d);
for (const s of GELUIDEN) nodig.add(`geluid/${s}.mp3`);
let n = 0, mist = [];
for (const f of nodig) {
  const doel = path.join(root, "art", f);
  if (fs.existsSync(doel)) continue;
  const bron = bronnen.map(b => path.join(b, "art", f)).find(p => fs.existsSync(p));
  if (!bron) { mist.push(f); continue; }
  fs.mkdirSync(path.dirname(doel), { recursive: true });
  fs.copyFileSync(bron, doel); n++;
}
console.log(`${n} bestanden gekopieerd.`);
if (mist.length) console.log("Niet gevonden:", mist.join(", "));
