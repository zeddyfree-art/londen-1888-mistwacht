// Bouwt de site: site/ met index.html, de scripts, data, art en offline-ondersteuning.
// Gebruik: node tools/bouw.js
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { leesWiki } from "./wiki-regels.js";
const root = path.join(path.dirname(new URL(import.meta.url).pathname), "..");
const site = path.join(root, "site");
fs.rmSync(site, { recursive: true, force: true });
const lijst = dir => fs.existsSync(path.join(root, dir)) ? fs.readdirSync(path.join(root, dir), { recursive: true }).map(f => path.join(dir, f)).filter(f => fs.statSync(path.join(root, f)).isFile()) : [];
const kopieer = (van, naar) => { fs.mkdirSync(path.dirname(path.join(site, naar)), { recursive: true }); fs.copyFileSync(path.join(root, van), path.join(site, naar)); };
const bestanden = [];
for (const f of lijst("app")) { if (f.endsWith("sw.js")) continue; const doel = f.replace(/^app[\/\\]/, ""); kopieer(f, doel); bestanden.push(doel); }
for (const f of lijst("data")) { kopieer(f, f); bestanden.push(f); }
const wiki = "scherm/wiki-regels.js";
fs.writeFileSync(path.join(site, wiki), `export const WIKI_DATA = ${JSON.stringify(leesWiki(root))};\n`);
bestanden.push(wiki);
for (const f of lijst("art")) if (/\.(jpg|png|webp|mp3)$/i.test(f)) { kopieer(f, f); bestanden.push(f); }
const h = crypto.createHash("sha1");
for (const f of bestanden.filter(f => !f.startsWith("art/"))) h.update(f).update(fs.readFileSync(path.join(site, f)));
const versie = h.digest("hex").slice(0, 10);
const vooraf = ["./", ...bestanden.filter(f => !f.startsWith("art/"))];
fs.writeFileSync(path.join(site, "sw.js"), fs.readFileSync(path.join(root, "app/sw.js"), "utf8").replace("__VERSIE__", versie).replace("__BESTANDEN__", JSON.stringify(vooraf)));
fs.writeFileSync(path.join(site, ".nojekyll"), "");
console.log(`Gebouwd: site/ (${bestanden.length + 1} bestanden, versie ${versie})`);
