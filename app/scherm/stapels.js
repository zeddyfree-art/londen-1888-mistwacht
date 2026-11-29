import { B } from "../motor/bibliotheek.js";
import { art, esc, kaartTegel } from "./kaart.js";

const TITEL = { stapel: "Trekstapel", afleg: "Aflegstapel" };

export function stapelKnop(held, soort) {
  const kaarten = held[soort];
  const beeld = soort === "stapel" ? "achterkanten/spreuken.jpg" : B.kaarten[kaarten.at(-1)?.id]?.art;
  return `<button class="sp-stapel" data-a="stapel-open" data-id="${soort}" aria-label="Bekijk ${TITEL[soort].toLowerCase()}">
    <span class="sp-stapelbeeld${kaarten.length ? "" : " leeg"}"${kaarten.length ? ` style="background-image:url('${art(beeld)}')"` : ""}></span>
    <span>${TITEL[soort]}</span>
  </button>`;
}

export function stapelHTML(held, soort) {
  const kaarten = soort === "stapel" ? held.stapel : [...held.afleg].reverse();
  const uitleg = soort === "stapel" ? "De eerste kaart in deze lijst trek je als volgende."
    : "De laatst afgelegde kaart ligt bovenop. Als je de stapel omdraait, trek je de oudste eerst.";
  return `<div class="laag"><div class="modaal paneel stapelvenster" role="dialog" aria-modal="true" aria-labelledby="venstertitel" data-venster="stapel">
    <header><h2 id="venstertitel">${TITEL[soort]}</h2><button class="knop stil" data-a="stapel-sluit" data-startfocus>Sluiten</button></header>
    <p>${kaarten.length ? uitleg : "Deze stapel is leeg."}</p>
    ${kaarten.length ? `<ol class="stapeloverzicht">${kaarten.map(k => `<li><button class="stapel-item" data-a="stapel-kaart" data-uid="${k.uid}" data-kaart="${k.id}">
      ${kaartTegel(B.kaarten[k.id], { compact: true, hand: true })}<strong>${esc(B.kaarten[k.id].naam)}</strong>
    </button></li>`).join("")}</ol>` : ""}
  </div></div>`;
}

export function aflegvolgordeHTML(held, volgorde) {
  const kaarten = new Map(held.gespeeld.map(k => [k.uid, B.kaarten[k.id]]));
  return `<div class="laag"><div class="modaal paneel aflegvolgorde" role="dialog" aria-modal="true" aria-labelledby="venstertitel" data-venster="aflegvolgorde" data-scroll="aflegvolgorde">
    <h2 id="venstertitel" tabindex="-1" data-startfocus>Afleggen op volgorde</h2>
    <p>Je legt de bovenste kaart in deze lijst eerst af. Die komt eerder terug als je de stapel omdraait.</p>
    <ol>${volgorde.map((uid, j) => {
      const d = kaarten.get(uid);
      return `<li><img src="${art(d.art)}" alt="" decoding="async"><strong>${esc(d.naam)}</strong>
        <button class="knop klein stil" data-a="afleg-verplaats" data-uid="${uid}" data-w="-1" ${j === 0 ? "disabled" : ""} aria-label="${esc(d.naam)} omhoog">↑</button>
        <button class="knop klein stil" data-a="afleg-verplaats" data-uid="${uid}" data-w="1" ${j === volgorde.length - 1 ? "disabled" : ""} aria-label="${esc(d.naam)} omlaag">↓</button></li>`;
    }).join("")}</ol>
    <div class="keuzeknoppen"><button class="knop stil" data-a="afleg-annuleer">Annuleren</button><button class="knop goud" data-a="afleg-bevestig">Afleggen en trekken</button></div>
  </div></div>`;
}
