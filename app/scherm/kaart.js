// Kaarten tekenen als HTML. Alleen opmaak; geen spelregels.

import { B } from "../motor/bibliotheek.js";
import { kaartSymbolen } from "./symbolen.js";

export const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const art = p => `art/${p}`;

const SOORT = { kristal: "Kristal", artefact: "Artefact", spreuk: "Spreuk", waanzin: "Waanzin", vloek: "Vloek" };
const GODSOORT = { onheil: "Onheil", monster: "Monster", ritueel: "Ritueel" };

// Kaart van een held. opts: { verlicht, klein, uid, extraKlasse, data }
export function heldKaart(id, opts = {}) {
  const d = B.kaarten[id];
  const verlicht = d.occult && opts.verlicht;
  const tekst = verlicht && d.verlichtTekst ? d.verlichtTekst : d.tekst;
  return `<span class="kaart k-${d.soort}${d.occult ? " occult" : ""}${verlicht ? " is-verlicht" : ""}${opts.klein ? " klein" : ""} ${opts.extraKlasse || ""}" ${opts.data || ""}>
    <span class="k-art" style="background-image:url('${art(d.art)}')"></span>
    ${d.kost || d.groep === "markt" ? `<span class="k-kost">${d.kost}</span>` : ""}
    <span class="k-naam">${esc(d.naam)}</span>
    <span class="k-soort">${SOORT[d.soort]}${d.occult ? " · occult" : ""}</span>
    <span class="k-tekst">${esc(tekst)}${d.occult && d.verlichtTekst && !verlicht && !opts.klein ? `<span class="k-verlicht">Verlicht: ${esc(d.verlichtTekst)}</span>` : ""}</span>
    ${opts.over != null ? `<span class="k-over">${opts.over}×</span>` : ""}
  </span>`;
}

// Een marktstapel herken je aan het schilderij, de naam en de prijs.
export function marktTegel(d, { over, effect = false, compact = false } = {}) {
  return `<span class="markt-tegel k-${d.soort}${compact ? " met-symbolen" : ""}">
    <span class="mt-beeld"><img src="${art(d.art)}" alt="" decoding="async">
      <span class="mt-kost" aria-label="${d.kost} Ether">${d.kost}</span>${over != null ? `<span class="mt-over" aria-label="${over} kaarten over">${over}×</span>` : ""}
    </span>
    ${compact ? kaartSymbolen(d) : `<span class="mt-tekst"><span class="mt-soort">${SOORT[d.soort]}</span><strong>${esc(d.naam)}</strong>
      ${effect ? `<span class="mt-effect">${esc(d.tekst)}</span>` : ""}
    </span>`}
  </span>`;
}

// Kaart van de god (in spel of als detail). m = { id, leven, schild, teller } of alleen id.
export function godKaart(m, opts = {}) {
  const d = B.godkaarten[m.id];
  const zelf = m.leven != null || m.teller != null;
  const tag = opts.data ? "button" : "div";
  return `<${tag} class="kaart g-${d.soort}${opts.klein ? " klein" : ""}${m.stil ? " stil" : ""} ${opts.extraKlasse || ""}" ${opts.data || ""}>
    <span class="k-art" style="background-image:url('${art(d.art)}')"></span>
    <span class="k-naam">${esc(d.naam)}</span>
    <span class="k-soort">${GODSOORT[d.soort]}${d.laag ? ` · laag ${d.laag}` : ""}</span>
    ${opts.compact ? "" : `<span class="k-tekst">${esc(d.tekst)}${d.verstoren ? `<span class="k-verstoren">Verstoren: ${d.verstoren.ether} Ether</span>` : ""}</span>`}
    ${d.soort === "monster" ? `<span class="k-leven">${zelf ? m.leven : d.leven}</span>` : ""}
    ${d.soort === "monster" && (zelf ? m.schild : d.schild) ? `<span class="k-schild">${zelf ? m.schild : d.schild}</span>` : ""}
    ${d.soort === "ritueel" ? `<span class="k-teller">${zelf ? m.teller : d.teller}</span>` : ""}
    ${m.stil ? `<span class="k-stil">stil</span>` : ""}
  </${tag}>`;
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
