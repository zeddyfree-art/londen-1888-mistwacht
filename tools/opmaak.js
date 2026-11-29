// Zet de data-bestanden in de compacte opmaak: één kaart, held of god per blok, korte regels.
// Gebruik: node tools/opmaak.js [bestand ...]   (zonder namen: kaarten, helden, goden, godkaarten). Verandert niets aan de inhoud.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const BREEK = new Set(["tekst", "verlichtTekst", "kort", "kringen", "hand", "stapel", "vermogen", "regel", "regelNaam", "roertTekst", "roert",
  "expertTekst", "expert", "start", "beurtStart", "effecten", "verlicht", "opties", "doorlopend", "verstoren", "zolangVoorbereid", "bijSterven"]);

const inline = v => {
  if (Array.isArray(v)) return v.length ? `[${v.map(inline).join(", ")}]` : "[]";
  if (v && typeof v === "object") { const k = Object.keys(v); return k.length ? `{ ${k.map(x => `${JSON.stringify(x)}: ${inline(v[x])}`).join(", ")} }` : "{}"; }
  return JSON.stringify(v);
};

function blok(o, inspring) {
  const kort = inline(o);
  if (kort.length + inspring.length <= 150) return inspring + kort;
  const regels = []; let regel = [];
  for (const k of Object.keys(o)) {
    if (BREEK.has(k) && regel.length) { regels.push(regel); regel = []; }
    regel.push(`${JSON.stringify(k)}: ${inline(o[k])}`);
  }
  regels.push(regel);
  return inspring + "{ " + regels.map(r => r.join(", ")).join(",\n" + inspring + "  ") + " }";
}

function lijst(a, inspring) {
  if (!a.length || a.some(x => !x || typeof x !== "object" || Array.isArray(x))) return inline(a);
  return "[\n" + a.map(x => blok(x, inspring + "  ")).join(",\n") + "\n" + inspring + "]";
}

function waarde(v, inspring) {
  if (Array.isArray(v)) return lijst(v, inspring);
  if (v && typeof v === "object") {
    const k = Object.keys(v);
    if (k.every(x => Array.isArray(v[x]) && v[x].length && typeof v[x][0] === "object") || k.some(x => Array.isArray(v[x]) && v[x].some(y => y && typeof y === "object")))
      return "{\n" + k.map(x => `${inspring}  ${JSON.stringify(x)}: ${waarde(v[x], inspring + "  ")}`).join(",\n") + "\n" + inspring + "}";
    return inline(v);
  }
  return JSON.stringify(v);
}

const namen = process.argv.slice(2).length ? process.argv.slice(2) : ["kaarten.json", "helden.json", "goden.json", "godkaarten.json"];
for (const naam of namen) {
  const p = path.join(root, "data", naam);
  const oud = fs.readFileSync(p, "utf8");
  const data = JSON.parse(oud);
  const nieuw = waarde(data, "") + "\n";
  if (JSON.stringify(JSON.parse(nieuw)) !== JSON.stringify(data)) throw new Error(`Opmaak veranderde de inhoud van ${naam}`);
  if (nieuw !== oud) { fs.writeFileSync(p, nieuw); console.log("Opgemaakt:", naam); }
}
