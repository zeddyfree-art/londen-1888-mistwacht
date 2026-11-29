// Bouw de handleiding uit het Markdown-document en controleer de links naar de motor.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const REGELS = "ontwerp/regels.md";
const REPO = "https://github.com/zeddyfree-art/londen-1888-mistwacht/blob/main/";
const escape = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const tekens = s => escape(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
const slug = s => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");

export function leesWiki(root) {
  const lees = f => fs.readFileSync(path.join(root, f), "utf8");
  const hoofdstukken = lees(REGELS).split(/^## /m).slice(1).map(deel => {
    const [titel, bronregel, ...inhoud] = deel.trim().split(/\r?\n/);
    const id = slug(titel);
    const verwijzingen = bronregel.match(/^<!-- bronnen: (.+) -->$/)?.[1];
    if (!verwijzingen) throw new Error(`Wikihoofdstuk "${titel}" mist broncodeverwijzingen.`);
    const bronnen = verwijzingen.split(", ").map(bron => {
      const [bestand, symbool] = bron.split("#");
      const regel = lees(bestand).split(/\r?\n/).findIndex(tekst => tekst.includes(symbool));
      if (!symbool || regel < 0) throw new Error(`Wikihoofdstuk "${titel}": bron ${bron} ontbreekt.`);
      return { bestand, symbool, url: `${REPO}${bestand}#L${regel + 1}` };
    });
    const html = inhoud.join("\n").trim().split(/\n\s*\n/).map(blok => blok.startsWith("- ")
      ? `<ul>${blok.split("\n").map(regel => `<li>${tekens(regel.slice(2))}</li>`).join("")}</ul>`
      : `<p>${tekens(blok)}</p>`).join("");
    return { id, titel, html, bronnen, document: `${REPO}${REGELS}#${id}` };
  });
  if (!hoofdstukken.length) throw new Error("De spelhandleiding heeft geen hoofdstukken.");
  const woorden = lees("ontwerp/woordenlijst.md").split(/\r?\n/).flatMap(regel => {
    const kolommen = regel.match(/^\| \*\*(.+?) \| (.+) \|$/);
    if (!kolommen) return [];
    const woord = kolommen[1].replace(/\s+\([^()]+\)$/, "").replace(/\*\*/g, "");
    return [{ woord, tekst: tekens(kolommen[2]) }];
  });
  return { hoofdstukken, woorden };
}

export function meldWikiWijzigingen(root, hoofdstukken) {
  const basis = process.env.WIKI_VERGELIJK_MET || "HEAD";
  const diff = spawnSync("git", ["diff", "--name-only", basis, "--"], { cwd: root, encoding: "utf8" });
  if (diff.status !== 0) return;
  const gewijzigd = new Set(diff.stdout.trim().split("\n"));
  if (gewijzigd.has(REGELS)) return;
  for (const h of hoofdstukken) {
    if (!h.bronnen.some(b => gewijzigd.has(b.bestand))) continue;
    const bericht = `Controleer de wiki: ${REGELS}#${h.id}`;
    console.log(process.env.GITHUB_ACTIONS ? `::notice file=${REGELS}::${bericht}` : `› ${bericht}`);
  }
}
