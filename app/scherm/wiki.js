import { B } from "../motor/bibliotheek.js";
import { MAX_HAND_TREK, MOED_PRIJS, VERBAN_PRIJS } from "../motor/regels.js";
import { GOD_EXTRA, LONDEN_EXTRA, MARKTAANTALLEN } from "../motor/spel.js";
import { art, esc, godKaart, heldKaart, heldPortret, ROMEINS } from "./kaart.js";
import { wikiPictogrammen } from "./symbolen.js";
import { WIKI_DATA } from "./wiki-regels.js";

const SOORT = {
  kristal: "Kristallen", artefact: "Artefacten", spreuk: "Spreuken", waanzin: "Waanzin",
  vloek: "Vloeken", monster: "Monsters", ritueel: "Rituelen", onheil: "Onheil",
};

const bron = (naam, url) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(naam)}</a>`;
const repo = "https://github.com/zeddyfree-art/londen-1888-mistwacht/blob/main/";
const kaartnaam = id => B.kaarten[id].naam;

function tabel(koppen, rijen, label) {
  return `<div class="wiki-tabel"><table aria-label="${esc(label)}"><thead><tr>${koppen.map(k => `<th scope="col">${esc(k)}</th>`).join("")}</tr></thead>
    <tbody>${rijen.map(([naam, ...kolommen]) => `<tr><th scope="row">${esc(naam)}</th>${kolommen.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}

function kerncijfers() {
  const koppen = ["Stand", "Lichaam", "Geest", "Londen", "Aanpassing god", "Extra regels"];
  const rijen = B.lijstStanden.map(s => [s.naam, s.lichaam, s.geest, s.londen, s.godLeven, s.expert ? "Ja" : "Nee"]);
  const [k, a, s] = [MARKTAANTALLEN.kristal, MARKTAANTALLEN.artefact, MARKTAANTALLEN.spreuk];
  return `<p>De standaardmarkt heeft ${k} kristallen, ${a} artefacten en ${s} spreuken.</p>
    ${tabel(koppen, rijen, "Moeilijkheden")}
    <p>Met drie helden krijgt Londen ${LONDEN_EXTRA[3]} extra Leven en de god ${Math.abs(GOD_EXTRA[3])} minder.
    Met vier helden is dat ${LONDEN_EXTRA[4]} extra voor Londen en ${Math.abs(GOD_EXTRA[4])} minder voor de god.</p>`;
}

function klokslagen() {
  const rijen = Object.entries(B.klokslagen).filter(([, slagen]) => Array.isArray(slagen)).map(([aantal, slagen]) => {
    const helden = Array.from({ length: Number(aantal) }, (_, i) => slagen.filter(slag => slag === i).length);
    return [aantal, helden.join(" / "), slagen.filter(slag => slag === "joker").length, slagen.filter(slag => slag === "god").length];
  });
  return tabel(["Helden", "Slagen per held", "Vrije slagen", "Slagen voor de god"], rijen, "Verdeling van de klokslagen");
}

function lagen() {
  const rijen = Object.entries(B.godstapel).filter(([, aantallen]) => Array.isArray(aantallen))
    .map(([laag, aantallen]) => [laag.replace("laag", "Laag "), ...aantallen]);
  return `<h3>Gewone kaarten per laag</h3>${tabel(["Laag", "1 held", "2 helden", "3 helden", "4 helden"], rijen, "Aantal gewone godkaarten per laag")}`;
}

const aanvullingen = {
  beginnen: kerncijfers,
  "big-ben": klokslagen,
  "je-beurt": () => `<p>Vul je hand aan tot ${MAX_HAND_TREK} kaarten. Eén Moed kost ${MOED_PRIJS} Ether. Eén Waanzin verbannen kost ${VERBAN_PRIJS} Ether.</p>`,
  "de-godenbeurt": lagen,
};

function regels(h) {
  return `${h.html}${aanvullingen[h.id]?.() || ""}
    <details class="wiki-bronnen"><summary>Spelregel en broncode</summary><ul>
    <li>${bron("Dit hoofdstuk in het document", h.document)}</li>
    ${h.bronnen.map(b => `<li>${bron(`${b.bestand} · ${b.symbool}`, b.url)}</li>`).join("")}</ul></details>`;
}

function zoekvak(waar) {
  return `<label class="wiki-zoek">${waar}<input type="search" data-wiki-zoek placeholder="Zoek op naam of begrip"></label>
    <p class="wiki-geen muted" role="status" hidden>Geen resultaten.</p>`;
}

function naslagKaarten() {
  const held = Object.values(B.kaarten).map(d => ({ ...d, spelkaart: heldKaart(d.id) }));
  const eigenaar = new Map(Object.entries(B.eigen).flatMap(([god, kaarten]) => kaarten.map(k => [k.id, B.goden[god].naam])));
  const god = Object.values(B.godkaarten).map(d => ({ ...d, eigenaar: eigenaar.get(d.id), spelkaart: godKaart({ id: d.id }) }));
  return `${zoekvak("Zoek een kaart")}${Object.entries(SOORT).map(([soort, naam]) => {
    const kaarten = [...held, ...god].filter(d => d.soort === soort).sort((a, b) => a.naam.localeCompare(b.naam, "nl"));
    return `<section class="wiki-kaartgroep"><h3>${naam}</h3><div class="wiki-kaarten">${kaarten.map(d => {
      const kort = d.eigenaar || (d.groep === "markt" ? `${d.kost} Ether` : d.laag ? `Laag ${d.laag}` : "");
      return `<details class="wiki-item" data-zoektekst="${esc([d.naam, naam, d.groep, d.tekst, d.verlichtTekst, d.eigenaar, d.laag && `laag ${d.laag}`].join(" "))}">
        <summary>${esc(d.naam)}${kort ? `<small>${esc(kort)}</small>` : ""}</summary><div class="detail-kaart">${d.spelkaart}</div>
      </details>`;
    }).join("")}</div></section>`;
  }).join("")}<p>Spelgegevens ${bron("heldenkaarten", repo + "data/kaarten.json")} en ${bron("godkaarten", repo + "data/godkaarten.json")}.</p>`;
}

function naslagHelden() {
  return `<div class="wiki-profielen">${B.lijstHelden.map(h => `<details class="wiki-item"><summary>${heldPortret(h.id)}${esc(h.naam)}<small>${esc(h.klasse)}</small></summary>
    <p>${esc(h.kort)}</p><p><strong>${esc(h.vermogen.naam)}</strong> · ${h.vermogen.moed} Moed<br>${esc(h.vermogen.tekst)}</p>
    <p><strong>Beginhand</strong> · ${esc(h.hand.map(kaartnaam).join(", "))}</p>
    <p><strong>Trekstapel</strong> · ${esc(h.stapel.map(kaartnaam).join(", "))}</p>
    <dl class="wiki-poorten">${h.kringen.map((k, j) => `<dt>Poort ${ROMEINS[j]}</dt><dd>${k.open ? "Open" : `${k.nodig}× afstemmen voor ${k.kost} Ether`}${k.bonus ? ` · +${k.bonus} schade als de Poort open is` : ""}</dd>`).join("")}</dl>
  </details>`).join("")}</div><p>Spelgegevens ${bron("helden", repo + "data/helden.json")}.</p>`;
}

function naslagGoden() {
  return `<div class="wiki-profielen">${B.lijstGoden.map(g => `<details class="wiki-item"><summary><span class="portret" style="background-image:url('${art(g.art)}')"></span>${esc(g.naam)}<small>${g.leven} Leven</small></summary>
    <p><i>${esc(g.titel)}</i> · zwaarte ${g.moeilijkheid}/10</p><p>${esc(g.verhaal)}</p>
    <p><strong>Regel</strong> · ${esc(g.regel)}</p><p><strong>Roert zich</strong> · ${esc(g.roertTekst)}</p>
    <p><strong>Expert</strong> · ${esc(g.expertTekst)}</p>
    <p><strong>Eigen godkaarten</strong> · ${esc(B.eigen[g.id].map(k => k.naam).join(", "))}</p>
  </details>`).join("")}</div><p>Spelgegevens ${bron("goden", repo + "data/goden.json")}.</p>`;
}

function naslagWoorden() {
  return `${zoekvak("Zoek een woord")}<dl class="wiki-woorden">${WIKI_DATA.woorden.map(w =>
    `<div data-zoektekst="${esc(w.woord)}"><dt>${esc(w.woord)}</dt><dd>${w.tekst}</dd></div>`
  ).join("")}</dl><p>${bron("Woordenlijst als document", repo + "ontwerp/woordenlijst.md")}</p>`;
}

export function wikiHTML(terug, terugTekst) {
  const hoofdstukken = [...WIKI_DATA.hoofdstukken.map(h => ({ ...h, inhoud: () => regels(h) })),
    { id: "kaarten", titel: "Kaarten", inhoud: naslagKaarten },
    { id: "helden", titel: "Helden", inhoud: naslagHelden },
    { id: "goden", titel: "Goden", inhoud: naslagGoden },
    { id: "pictogrammen", titel: "Pictogrammen", inhoud: wikiPictogrammen },
    { id: "woordenlijst", titel: "Woordenlijst", inhoud: naslagWoorden },
  ];
  return `<div class="wiki">
    <header class="wiki-kop" style="--wiki-kunst:url('${art("scherm/uitleg.jpg")}')">
      <div><p>Londen 1888 · Mistwacht</p><h1 id="wiki-titel">Handleiding</h1></div>
      <button class="knop stil" data-a="${terug}" data-startfocus>${esc(terugTekst)}</button>
    </header>
    <div class="wiki-raster">
      <nav aria-label="Hoofdstukken">${hoofdstukken.map((h, j) => `<button data-wiki-tab="${h.id}" aria-controls="wiki-${h.id}"${j === 0 ? ' aria-current="true"' : ""}>${esc(h.titel)}</button>`).join("")}</nav>
      <div class="wiki-leesvak" data-scroll="wiki">
        ${hoofdstukken.map((h, j) => `<article id="wiki-${h.id}"${j === 0 ? "" : " hidden"}><h2>${esc(h.titel)}</h2>${h.inhoud()}</article>`).join("")}
      </div>
    </div>
  </div>`;
}

export function koppelWiki(root) {
  const wiki = root.querySelector(".wiki");
  const vak = wiki.querySelector(".wiki-leesvak");
  const tekstsleutel = t => t.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("nl");
  wiki.querySelector("nav").addEventListener("click", e => {
    const tab = e.target.closest("[data-wiki-tab]");
    if (!tab) return;
    wiki.querySelector("[aria-current]").removeAttribute("aria-current");
    tab.setAttribute("aria-current", "true");
    for (const h of vak.children) h.hidden = h.id !== tab.getAttribute("aria-controls");
    vak.scrollTop = 0;
  });
  wiki.addEventListener("input", e => {
    if (!e.target.matches("[data-wiki-zoek]")) return;
    const artikel = e.target.closest("article");
    const query = tekstsleutel(e.target.value.trim());
    const items = [...artikel.querySelectorAll("[data-zoektekst]")];
    for (const item of items) item.hidden = !tekstsleutel(item.dataset.zoektekst).includes(query);
    for (const groep of artikel.querySelectorAll(".wiki-kaartgroep")) groep.hidden = !groep.querySelector("details:not([hidden])");
    artikel.querySelector(".wiki-geen").hidden = items.some(el => !el.hidden);
  });
}
