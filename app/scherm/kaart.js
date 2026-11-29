// Kaarten tekenen als HTML. Alleen opmaak; geen spelregels.

import { B } from "../motor/bibliotheek.js";
import { kaartSymbolen, monsterSymbolen } from "./symbolen.js";

export const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const art = p => `art/${p}`;

export function verstoorPrijs(v) {
  return [v.ether && `${v.ether} Ether`, v.kaarten && `${v.kaarten} kaarten afleggen`, v.moed && `${v.moed} Moed`, v.lichaam && `${v.lichaam} Lichaam`].filter(Boolean).join(", ");
}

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
    ${d.occult && d.verlichtTekst && !opts.klein
      ? `<span class="k-tekst k-tweeregels"><span class="k-regel${verlicht ? " uit" : " aan"}">${esc(d.tekst)}</span><span class="k-regel k-verlicht${verlicht ? " aan" : " uit"}"><b>☾ Verlicht:</b> ${esc(d.verlichtTekst)}</span></span>`
      : `<span class="k-tekst">${esc(tekst)}</span>`}
    ${opts.over != null ? `<span class="k-over">${opts.over}×</span>` : ""}
  </span>`;
}

// Hand en markt delen dezelfde tegel. Een kaartdetail toont de volledige tekst.
export function kaartTegel(d, { over, effect = false, compact = false, hand = false, verlicht = false, prijs = d.kost } = {}) {
  const verlichtActief = d.occult && verlicht && d.verlicht;
  return `<span class="markt-tegel k-${d.soort}${compact ? " met-symbolen" : ""}${verlichtActief ? " is-verlicht" : ""}">
    <span class="mt-beeld"><img src="${art(d.art)}" alt="" decoding="async" draggable="false">
      ${hand ? "" : `<span class="mt-kost${prijs > d.kost ? " duurder" : prijs < d.kost ? " goedkoper" : ""}" aria-label="${prijs} Ether">${prijs}</span>`}
      ${d.occult ? `<span class="mt-occult${verlichtActief ? " aan" : ""}" title="Occult: sterker als je Verlicht bent">☾</span>` : ""}${over != null ? `<span class="mt-over" aria-label="${over} kaarten over">${over}×</span>` : ""}
    </span>
    ${compact ? kaartSymbolen(d, verlichtActief) : `<span class="mt-tekst"><span class="mt-soort">${SOORT[d.soort]}</span><strong>${esc(d.naam)}</strong>
      ${effect ? `<span class="mt-effect">${esc(d.tekst)}</span>` : ""}
    </span>`}
  </span>`;
}

// Kaart van de god (in spel of als detail). m = { id, leven, schild, teller } of alleen id.
export function godKaart(m, opts = {}) {
  const d = B.godkaarten[m.id];
  const zelf = m.leven != null || m.teller != null;
  const tag = opts.data ? "button" : "div";
  if (opts.bordMonster) {
    const label = `${d.naam}, ${m.leven} Leven${m.schild ? `, Schild ${m.schild}` : ""}${m.stil ? ", slaat de volgende beurt over" : ""}`;
    return `<button class="kaart g-monster monster-bord ${opts.extraKlasse || ""}" ${opts.data} aria-label="${esc(label)}">
      <span class="k-art" style="background-image:url('${art(d.art)}')"></span>
      <span class="k-leven" title="Leven">${m.leven}</span>
      ${m.schild ? `<span class="k-schild" title="Schild">${m.schild}</span>` : ""}
      ${monsterSymbolen(d, m.stil)}
    </button>`;
  }
  return `<${tag} class="kaart g-${d.soort}${opts.klein ? " klein" : ""}${m.stil ? " stil" : ""} ${opts.extraKlasse || ""}" ${opts.data || ""}>
    <span class="k-art" style="background-image:url('${art(d.art)}')"></span>
    <span class="k-naam">${esc(d.naam)}</span>
    <span class="k-soort">${GODSOORT[d.soort]}${d.laag ? ` · laag ${d.laag}` : ""}</span>
    ${opts.compact ? "" : `<span class="k-tekst">${esc(d.tekst)}${d.verstoren ? `<span class="k-verstoren">Verstoren: ${verstoorPrijs(d.verstoren)}</span>` : ""}</span>`}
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
