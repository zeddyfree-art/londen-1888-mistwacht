// Kaarten tekenen als HTML. Alleen opmaak; geen spelregels.

import { B } from "../motor/bibliotheek.js";

export const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const art = p => `art/${p}`;

const SOORT = { kristal: "Kristal", artefact: "Artefact", spreuk: "Spreuk", waanzin: "Waanzin", vloek: "Vloek" };
const GODSOORT = { onheil: "Onheil", monster: "Monster", ritueel: "Ritueel" };

// Kaart van een held. opts: { verlicht, klein, uid, extraKlasse, data }
export function heldKaart(id, opts = {}) {
  const d = B.kaarten[id];
  const verlicht = d.occult && opts.verlicht;
  const tekst = verlicht && d.verlichtTekst ? d.verlichtTekst : d.tekst;
  return `<div class="kaart k-${d.soort}${d.occult ? " occult" : ""}${verlicht ? " is-verlicht" : ""}${opts.klein ? " klein" : ""} ${opts.extraKlasse || ""}" ${opts.data || ""}>
    <div class="k-art" style="background-image:url('${art(d.art)}')"></div>
    ${d.kost || d.groep === "markt" ? `<div class="k-kost">${d.kost}</div>` : ""}
    <div class="k-naam">${esc(d.naam)}</div>
    <div class="k-soort">${SOORT[d.soort]}${d.occult ? " · occult" : ""}</div>
    <div class="k-tekst">${esc(tekst)}${d.occult && d.verlichtTekst && !verlicht && !opts.klein ? `<span class="k-verlicht">Verlicht: ${esc(d.verlichtTekst)}</span>` : ""}</div>
    ${opts.over != null ? `<div class="k-over">${opts.over}×</div>` : ""}
  </div>`;
}

// Kaart van de god (in spel of als detail). m = { id, leven, schild, teller } of alleen id.
export function godKaart(m, opts = {}) {
  const d = B.godkaarten[m.id];
  const zelf = m.leven != null || m.teller != null;
  return `<div class="kaart g-${d.soort}${opts.klein ? " klein" : ""}${m.stil ? " stil" : ""} ${opts.extraKlasse || ""}" ${opts.data || ""}>
    <div class="k-art" style="background-image:url('${art(d.art)}')"></div>
    <div class="k-naam">${esc(d.naam)}</div>
    <div class="k-soort">${GODSOORT[d.soort]}${d.laag ? ` · laag ${d.laag}` : ""}</div>
    <div class="k-tekst">${esc(d.tekst)}${d.verstoren ? `<span class="k-verstoren">Verstoren: ${d.verstoren.ether} Ether</span>` : ""}</div>
    ${d.soort === "monster" ? `<div class="k-leven">${zelf ? m.leven : d.leven}</div>` : ""}
    ${d.soort === "monster" && (zelf ? m.schild : d.schild) ? `<div class="k-schild">${zelf ? m.schild : d.schild}</div>` : ""}
    ${d.soort === "ritueel" ? `<div class="k-teller">${zelf ? m.teller : d.teller}</div>` : ""}
    ${m.stil ? `<div class="k-stil">stil</div>` : ""}
  </div>`;
}

export function heldPortret(id, klasse = "") {
  const h = B.helden[id];
  return `<div class="portret ${klasse} kl-${h.klasse}" style="background-image:url('${art(h.art)}')"></div>`;
}

export function pips(n, max, klasse) {
  let s = "";
  for (let i = 0; i < max; i++) s += `<i class="${klasse}${i < n ? " vol" : ""}"></i>`;
  return `<span class="pips">${s}</span>`;
}

export const ROMEINS = ["I", "II", "III", "IV"];
