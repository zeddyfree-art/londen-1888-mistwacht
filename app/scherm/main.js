// Startscherm, opzet en het laden van een bewaard potje.

import { B, laadInBrowser } from "../motor/bibliotheek.js";
import { maakSpel, willekeurigeMarkt, pasMarktAan, MARKTAANTALLEN, LONDEN_EXTRA, GOD_EXTRA } from "../motor/spel.js";
import { esc, art, heldKaart, heldPortret, kaartTegel, ROMEINS } from "./kaart.js";
import { speel, muziekVoor, instellingen, zet } from "./geluid.js";
import { toonSpel, bewaard } from "./spel-scherm.js";
import { vervangScherm, vensterToets } from "./bediening.js";
import { wikiHTML, koppelWiki } from "./wiki.js";

const app = document.getElementById("app");
const KLASSE = { kennis: "Kennis", waarneming: "Waarneming", kracht: "Kracht", charisma: "Charisma" };
const SOORT = { kristal: "kristal", artefact: "artefact", spreuk: "spreuk" };
const MARKTLABEL = { kristal: "Kristallen", artefact: "Artefacten", spreuk: "Spreuken" };
const opzet = { god: null, helden: [], markt: null, aantallen: { ...MARKTAANTALLEN }, stand: "normaal", doorgeven: false };
let nieuws = [];
let nieuwsOpen = false;
let eersteKeer = true;
let venster = null;

async function start() {
  try { await laadInBrowser(); nieuws = (await (await fetch("data/nieuws.json")).json()).berichten || []; }
  catch (e) { app.innerHTML = `<div class="fout">De gegevens konden niet worden geladen.<br>${esc(e.message)}</div>`; return; }
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
  if (new URLSearchParams(location.search).get("scherm") === "handleiding") regelsScherm(() => startScherm('[data-a="regels"]'));
  else startScherm();
}

export function startScherm(focus) {
  const b = bewaard();
  const uitgelicht = nieuws[0];
  vervangScherm(app, `<main class="scherm start${eersteKeer ? " start-binnen" : ""}">
    <div class="achtergrond" style="background-image:url('${art("scherm/titel.jpg")}')"></div>
    <div class="inhoud">
      <div class="titel"><div class="boven">Londen 1888</div><h1>Mistwacht</h1><div class="onder">Samen houden jullie de wacht tot de dageraad.</div></div>
      <div class="startknoppen">
        ${b ? `<button class="knop" data-a="verder">Verder spelen<small>${esc(B.goden[b.god.id]?.naam || "")} · beurt ${b.beurt?.nr || 1}</small></button>` : ""}
        <button class="knop${b ? " stil" : ""}" data-a="nieuw">Nieuw potje</button>
        <button class="knop stil" data-a="regels">Handleiding</button>
      </div>
      <div class="start-hulp">
        <button class="knop klein stil" data-a="geluid" aria-label="Geluidseffecten" aria-pressed="${!!instellingen.geluid}">Geluid ${instellingen.geluid ? "aan" : "uit"}</button>
        <button class="knop klein stil" data-a="muziek" aria-label="Muziek" aria-pressed="${!!instellingen.muziek}">Muziek ${instellingen.muziek ? "aan" : "uit"}</button>
        ${uitgelicht ? `<button class="knop klein stil" data-a="nieuws" aria-expanded="${nieuwsOpen}" aria-controls="start-nieuws">Wat is er nieuw?</button>` : ""}
      </div>
      ${uitgelicht ? `<div id="start-nieuws" class="nieuws paneel" ${nieuwsOpen ? "" : "hidden"}><b>${esc(uitgelicht.titel)}</b><br>${esc(uitgelicht.tekst)}</div>` : ""}
      <p class="voet muted">Een coöperatief kaartspel voor 1 tot 4 helden op één scherm, naar de regels van Aeon's End.</p>
    </div></main>`, { focus });
  eersteKeer = false;
  app.onkeydown = null;
  app.onchange = null;
  app.onclick = e => {
    const a = e.target.closest("[data-a]")?.dataset.a;
    if (!a) return;
    speel("klik", 0.4);
    if (a === "verder") toonSpel(app, b, terugNaarStart);
    if (a === "nieuw") { muziekVoor("sfeer-start"); venster = null; opzetScherm('.godkeuze', false); }
    if (a === "regels") regelsScherm(() => startScherm('[data-a="regels"]'));
    if (a === "nieuws") { nieuwsOpen = !nieuwsOpen; startScherm(); }
    if (a === "geluid" || a === "muziek") {
      zet(a, !instellingen[a]);
      if (a === "muziek" && instellingen.muziek) muziekVoor("sfeer-start");
      startScherm();
    }
  };
}

export function regelsScherm(terug) {
  vervangScherm(app, `<main class="scherm wiki-scherm"><div class="achtergrond" style="background-image:url('${art("scherm/groene-mist.jpg")}')"></div>
    ${wikiHTML("terug", "Terug naar start")}</main>`, { focus: '[data-a="terug"]' });
  koppelWiki(app);
  app.onclick = e => { if (e.target.closest("[data-a=terug]")) terug(); };
  app.onkeydown = e => { if (e.key === "Escape") terug(); };
}

function zaadje() { return (Math.random() * 2 ** 31) | 0; }

function opzetScherm(focus, herstelScroll = true) {
  const goden = [...B.lijstGoden].sort((a, b) => a.moeilijkheid - b.moeilijkheid);
  if (!opzet.markt) opzet.markt = willekeurigeMarkt({ rng: zaadje() }, opzet.aantallen);
  const stand = B.standen[opzet.stand];
  const aantal = opzet.helden.length;
  const ontbreekt = [!opzet.god && "een god", !aantal && "minstens één held"].filter(Boolean);
  const god = opzet.god && opzet.god !== "willekeurig" ? B.goden[opzet.god] : null;
  const aanpassing = stand.godLeven + GOD_EXTRA[aantal];
  vervangScherm(app, `<main class="scherm opzet">
    <div class="achtergrond" style="background-image:url('${art("scherm/opzet.jpg")}')"></div>
    <div class="inhoud opzet-grid">
      <div class="opzet-inhoud" data-scroll="opzet">
        <section class="o-god paneel" aria-labelledby="kies-god">
          <header><h2 id="kies-god">Kies een god</h2><button class="knop klein" data-a="god" data-id="willekeurig" aria-pressed="${opzet.god === "willekeurig"}">Loot een god</button></header>
          <div class="godrij">${goden.map(x => `
            <button class="godkeuze${opzet.god === x.id ? " aan" : ""}" data-a="god" data-id="${x.id}" aria-pressed="${opzet.god === x.id}" aria-label="${esc(x.naam)}, zwaarte ${x.moeilijkheid} uit 10">
              <img class="g-art" src="${art(x.art)}" alt="" decoding="async">
              <span class="g-moeite">${x.moeilijkheid}</span>
              <span class="g-naam">${esc(x.naam)}</span>
            </button>`).join("")}</div>
          <div class="o-uitleg">${god ? `<p><b>${esc(god.naam)}</b> · ${esc(god.titel)} · Zwaarte ${god.moeilijkheid}/10</p><p><b>Regel:</b> ${esc(god.regel)} <b>Roert zich:</b> ${esc(god.roertTekst)}</p>
            ${stand.expert ? `<p><b>Expert:</b> ${esc(god.expertTekst)}</p>` : ""}`
            : `<p>${opzet.god === "willekeurig" ? "De gelote god wordt aan het begin van het potje onthuld." : "Hoe hoger de zwaarte, hoe sterker de god."}</p>`}</div>
        </section>
        <section class="o-helden paneel" aria-labelledby="kies-helden">
          <header><h2 id="kies-helden">Kies 1–4 helden</h2><span class="o-aantal muted" role="status">${aantal}/4 gekozen</span>
            <button class="knop klein" data-a="heldenwillekeurig">Loot ${aantal || 2} helden</button></header>
          <div class="heldenrij">${B.lijstHelden.map(h => {
            const j = opzet.helden.indexOf(h.id);
            return `<div class="held-optie kl-${h.klasse}">
              <button class="heldkeuze${j >= 0 ? " aan" : ""}" data-a="held" data-id="${h.id}" aria-pressed="${j >= 0}" ${j < 0 && aantal === 4 ? "disabled" : ""}>
                <img class="h-art" src="${art(h.art)}" alt="" decoding="async">
                ${j >= 0 ? `<span class="h-nr" aria-label="Plek ${j + 1}">${j + 1}</span>` : ""}
                <span class="h-naam">${esc(h.naam)}</span><span class="h-klasse">${KLASSE[h.klasse]}</span>
              </button>
              <button class="held-bekijk" data-a="heldinfo" data-id="${h.id}" aria-label="Bekijk ${esc(h.naam)}">Bekijk</button>
            </div>`;
          }).join("")}</div>
          <div class="o-uitleg held-samenvatting">${aantal
            ? `<p><b>${esc(B.helden[opzet.helden.at(-1)].naam)}</b> · ${esc(B.helden[opzet.helden.at(-1)].kort)}</p>`
            : "<p>De nummers tonen je gekozen volgorde.</p>"}</div>
        </section>
        <section class="o-markt paneel" aria-labelledby="kies-markt">
          <header><h2 id="kies-markt">De markt</h2><button class="knop klein" data-a="markt">Loot een nieuwe markt</button></header>
          <div class="marktkeuze">${opzet.markt.map((id, j) => `
            <button class="mk" data-a="marktslot" data-j="${j}" aria-label="Vervang ${esc(B.kaarten[id].naam)}">
              ${kaartTegel(B.kaarten[id], { compact: true })}
            </button>`).join("")}</div>
          <div class="marktaantallen">${Object.entries(opzet.aantallen).map(([soort, n]) => {
            const max = B.lijstMarkt.filter(k => k.soort === soort).length;
            return `<label class="opzet-veld">${MARKTLABEL[soort]}
              <select id="aantal-${soort}" data-marktaantal="${soort}">
                ${Array.from({ length: max }, (_, j) => `<option value="${j + 1}" ${n === j + 1 ? "selected" : ""}>${j + 1}</option>`).join("")}
              </select></label>`;
          }).join("")}</div>
          <div class="o-uitleg"><p>Tik op een kaart om die te vervangen.</p></div>
        </section>
      </div>
      <footer class="o-voet">
        <button class="knop stil" data-a="terug">Terug</button>
        <label class="opzet-veld">Moeilijkheid
          <select id="moeilijkheid">${B.lijstStanden.map(s => `<option value="${s.id}" ${stand.id === s.id ? "selected" : ""}>${esc(s.naam)}</option>`).join("")}</select>
        </label>
        <label class="opzet-veld">Bediening
          <select id="bediening"><option value="solo">Solo</option><option value="doorgeven" ${opzet.doorgeven ? "selected" : ""}>iPad doorgeven</option></select>
        </label>
        <span class="o-stand muted">Helden ${stand.lichaam} Lichaam · ${stand.geest} Geest<br>Londen ${stand.londen + LONDEN_EXTRA[aantal]}${aanpassing ? ` · God ${aanpassing > 0 ? "+" : "−"}${Math.abs(aanpassing)} Leven` : ""}${stand.expert ? " · Extra regels" : ""}</span>
        <div class="o-start"><span id="startklaar" aria-live="polite">${ontbreekt.length ? `Kies nog ${ontbreekt.join(" en ")}.` : ""}</span>
          <button class="knop groot" data-a="begin" aria-describedby="startklaar" ${ontbreekt.length ? "disabled" : ""}>Ten strijde!</button></div>
      </footer>
    </div>${opzetVenster()}
  </main>`, { focus, herstelScroll });
  app.onclick = klikOpzet;
  app.onchange = e => {
    if (e.target.id === "moeilijkheid") opzet.stand = e.target.value;
    if (e.target.id === "bediening") opzet.doorgeven = e.target.value === "doorgeven";
    const soort = e.target.dataset.marktaantal;
    if (soort) {
      opzet.aantallen[soort] = Number(e.target.value);
      opzet.markt = pasMarktAan({ rng: zaadje() }, opzet.markt, opzet.aantallen);
    }
    opzetScherm();
  };
  app.onkeydown = e => vensterToets(e, app, sluitOpzetVenster);
}

function opzetVenster() {
  if (!venster) return "";
  if (venster.soort === "markt") {
    const j = venster.j;
    const nu = B.kaarten[opzet.markt[j]];
    const kaarten = B.lijstMarkt.filter(k => k.soort === nu.soort && (k.id === nu.id || !opzet.markt.includes(k.id)))
      .sort((a, b) => a.kost - b.kost || a.naam.localeCompare(b.naam, "nl"));
    return `<div class="laag"><div class="modaal paneel markt-venster" role="dialog" aria-modal="true" aria-labelledby="opzet-venstertitel" data-venster="markt">
      <header><h2 id="opzet-venstertitel">Kies een ${SOORT[nu.soort]}</h2><button class="knop stil" data-a="sluit" data-startfocus>Sluiten</button></header>
      <div class="markt-opties">${kaarten.map(d => `<button class="markt-optie${d.id === nu.id ? " aan" : ""}" data-a="marktkaart" data-id="${d.id}" aria-pressed="${d.id === nu.id}">
        ${kaartTegel(d, { effect: true })}
      </button>`).join("")}</div>
    </div></div>`;
  }
  if (venster.soort === "held") {
    const h = B.helden[venster.id];
    const eigen = h.hand.map(k => B.kaarten[k]).find(k => k.groep === "eigen");
    const gekozen = opzet.helden.includes(h.id);
    return `<div class="laag"><div class="modaal paneel" role="dialog" aria-modal="true" aria-labelledby="opzet-venstertitel" data-venster="held">
      <div class="held-detail">${heldPortret(h.id, "groot")}<div><h2 id="opzet-venstertitel">${esc(h.naam)}</h2><p>${KLASSE[h.klasse]} · ${esc(h.kort)}</p>
        <p><b>${esc(h.vermogen.naam)}</b> (${h.vermogen.moed} Moed): ${esc(h.vermogen.tekst)}</p>
        <p>Poorten: ${h.kringen.map((k, j) => `${ROMEINS[j]} ${k.open ? "open" : `${k.nodig}× ${k.kost}`}`).join(" · ")}</p>
      </div></div>
      ${eigen ? `<div class="held-startkaart">${heldKaart(eigen.id)}</div>` : ""}
      <div class="keuzeknoppen"><button class="knop" data-a="held" data-id="${h.id}" ${!gekozen && opzet.helden.length === 4 ? "disabled" : ""}>${gekozen ? "Haal uit de ploeg" : "Voeg toe aan de ploeg"}</button><button class="knop stil" data-a="sluit" data-startfocus>Sluiten</button></div>
    </div></div>`;
  }
  return `<div class="laag"><div class="modaal paneel" role="dialog" aria-modal="true" aria-labelledby="opzet-venstertitel" data-venster="vervang">
    <h2 id="opzet-venstertitel">Bewaard potje vervangen?</h2>
    <p>Als je doorgaat, neemt dit potje de plaats in van het bewaarde potje.</p>
    <div class="keuzeknoppen"><button class="knop stil" data-a="sluit" data-startfocus>Annuleren</button><button class="knop" data-a="vervang">Start nieuw potje</button></div>
  </div></div>`;
}

function sluitOpzetVenster() {
  venster = null;
  opzetScherm();
}

function terugNaarStart() {
  startScherm(bewaard() ? '[data-a="verder"]' : '[data-a="nieuw"]');
}

function beginSpel() {
  const god = opzet.god === "willekeurig" ? B.lijstGoden[Math.floor(Math.random() * B.lijstGoden.length)].id : opzet.god;
  const g = maakSpel({ god, helden: opzet.helden, markt: opzet.markt, stand: opzet.stand, seed: zaadje() });
  g.doorgeven = opzet.doorgeven;
  opzet.markt = null;
  venster = null;
  toonSpel(app, g, terugNaarStart, { nieuw: true });
}

function klikOpzet(e) {
  const el = e.target.closest("[data-a]");
  if (!el || el.disabled) return;
  const a = el.dataset.a;
  speel("klik", 0.4);
  if (a === "sluit") { sluitOpzetVenster(); return; }
  if (a === "god") opzet.god = opzet.god === el.dataset.id ? null : el.dataset.id;
  if (a === "held") {
    const j = opzet.helden.indexOf(el.dataset.id);
    if (j >= 0) opzet.helden.splice(j, 1);
    else if (opzet.helden.length < 4) opzet.helden.push(el.dataset.id);
    venster = null;
  }
  if (a === "heldinfo") venster = { soort: "held", id: el.dataset.id };
  if (a === "heldenwillekeurig") {
    const n = opzet.helden.length || 2;
    const ids = B.lijstHelden.map(h => h.id);
    opzet.helden = Array.from({ length: n }, () => ids.splice(Math.floor(Math.random() * ids.length), 1)[0]);
  }
  if (a === "markt") opzet.markt = willekeurigeMarkt({ rng: zaadje() }, opzet.aantallen);
  if (a === "marktslot") venster = { soort: "markt", j: Number(el.dataset.j) };
  if (a === "marktkaart") {
    opzet.markt[venster.j] = el.dataset.id;
    venster = null;
  }
  if (a === "terug") { startScherm('[data-a="nieuw"]'); return; }
  if (a === "vervang" || (a === "begin" && !bewaard())) { beginSpel(); return; }
  if (a === "begin") venster = { soort: "vervang" };
  opzetScherm();
}

start();
