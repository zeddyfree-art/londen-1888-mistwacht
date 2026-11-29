// Startscherm, opzetscherm (god, helden, markt, moeilijkheid) en het laden van een bewaard potje.

import { B, laadInBrowser } from "../motor/bibliotheek.js";
import { maakSpel, willekeurigeMarkt } from "../motor/spel.js";
import { esc, art, heldKaart, ROMEINS } from "./kaart.js";
import { speel, muziekVoor, instellingen, zet } from "./geluid.js";
import { toonSpel, bewaard, wisBewaard } from "./spel-scherm.js";
import { REGELS } from "./regels-tekst.js";

const app = document.getElementById("app");
const KLASSE = { kennis: "Kennis", waarneming: "Waarneming", kracht: "Kracht", charisma: "Charisma" };

let nieuws = [];
const opzet = { god: null, helden: [], markt: null, stand: "normaal" };

async function start() {
  try { await laadInBrowser(); nieuws = (await (await fetch("data/nieuws.json")).json()).berichten || []; }
  catch (e) { app.innerHTML = `<div class="fout">De gegevens konden niet worden geladen.<br>${esc(e.message)}</div>`; return; }
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
  startScherm();
}

export function startScherm() {
  const b = bewaard();
  app.innerHTML = `<div class="scherm start">
    <div class="achtergrond" style="background-image:url('${art("scherm/titel.jpg")}')"></div>
    <div class="inhoud">
      <div class="titel"><div class="boven">Londen 1888</div><h1>Mistwacht</h1><div class="onder">Samen houden jullie de wacht tot de dageraad.</div></div>
      <div class="startknoppen">
        ${b ? `<button class="knop" data-a="verder">Verder spelen<small>${esc(B.goden[b.god.id]?.naam || "")}</small></button>` : ""}
        <button class="knop" data-a="nieuw">Nieuw potje</button>
        <button class="knop stil" data-a="regels">Spelregels</button>
        <button class="knop stil" data-a="geluid">${instellingen.geluid ? "Geluid aan" : "Geluid uit"} · ${instellingen.muziek ? "muziek aan" : "muziek uit"}</button>
      </div>
      ${nieuws[0] ? `<div class="nieuws paneel"><b>Wat is er nieuw: ${esc(nieuws[0].titel)}</b><br>${esc(nieuws[0].tekst)}</div>` : ""}
      <p class="voet muted">Een coöperatief kaartspel voor 1 tot 4 helden op één scherm, naar de regels van Aeon's End.</p>
    </div></div>`;
  app.onclick = e => {
    const a = e.target.closest("[data-a]")?.dataset.a;
    if (!a) return;
    speel("klik", 0.4);
    if (a === "verder") toonSpel(app, b, startScherm);
    if (a === "nieuw") { muziekVoor("sfeer-start"); opzetScherm(); }
    if (a === "regels") regelsScherm(startScherm);
    if (a === "geluid") {
      if (instellingen.geluid && instellingen.muziek) zet("muziek", false);
      else if (instellingen.geluid) zet("geluid", false);
      else { zet("geluid", true); zet("muziek", true); }
      startScherm();
    }
  };
}

export function regelsScherm(terug) {
  app.innerHTML = `<div class="scherm scroll regels"><div class="achtergrond vast" style="background-image:url('${art("scherm/uitleg.jpg")}')"></div><div class="regels-inhoud inhoud">${REGELS}
    <p><button class="knop" data-a="terug">Terug</button></p></div></div>`;
  app.onclick = e => { if (e.target.closest("[data-a=terug]")) terug(); };
}

function zaadje() { return (Math.random() * 2 ** 31) | 0; }

function opzetScherm() {
  const goden = [...B.lijstGoden].sort((a, b) => a.moeilijkheid - b.moeilijkheid);
  if (!opzet.markt) opzet.markt = willekeurigeMarkt({ rng: zaadje() });
  const stand = B.standen[opzet.stand];
  const klaar = opzet.god !== null && opzet.helden.length > 0;
  const god = opzet.god && opzet.god !== "willekeurig" ? B.goden[opzet.god] : null;
  app.innerHTML = `<div class="scherm opzet">
    <div class="achtergrond" style="background-image:url('${art(god ? god.art : "scherm/opzet.jpg")}')"></div>
    <div class="inhoud opzet-grid">
      <section class="o-god paneel">
        <header><h2>Kies een god</h2><button class="knop klein${opzet.god === "willekeurig" ? " aan" : ""}" data-a="god" data-id="willekeurig">Willekeurig</button></header>
        <div class="godrij">${goden.map(x => `
          <button class="godkeuze${opzet.god === x.id ? " aan" : ""}" data-a="god" data-id="${x.id}">
            <span class="g-art" style="background-image:url('${art(x.art)}')"></span>
            <span class="g-moeite">${x.moeilijkheid}</span>
            <span class="g-naam">${esc(x.naam)}</span>
          </button>`).join("")}</div>
        <div class="o-uitleg">${god ? `<b>${esc(god.naam)}</b>, ${esc(god.titel)}. <i>${esc(god.verhaal)}</i><br><b>Regel:</b> ${esc(god.regel)} <b>Roert zich:</b> ${esc(god.roertTekst)}${stand.expert ? `<br><b>Expert:</b> ${esc(god.expertTekst)}` : ""}`
          : opzet.god === "willekeurig" ? "Een willekeurige god. Je ziet pas wie het is als het potje begint." : "Hoe hoger het getal, hoe moeilijker de god."}</div>
      </section>
      <section class="o-markt paneel">
        <header><h2>De markt</h2><button class="knop klein" data-a="markt">Willekeurig</button></header>
        <div class="marktkeuze">${opzet.markt.map((id, j) => {
          const d = B.kaarten[id];
          return `<button class="mk k-${d.soort}" data-a="marktslot" data-j="${j}"><span class="mk-soort">${{ kristal: "Kristal", artefact: "Artefact", spreuk: "Spreuk" }[d.soort]}</span><span class="mk-naam">${esc(d.naam)}</span><span class="mk-kost">${d.kost}</span></button>`;
        }).join("")}</div>
        <div class="o-uitleg">Tik op een stapel om een andere kaart van dezelfde soort te kiezen.</div>
      </section>
      <section class="o-helden paneel">
        <header><h2>Kies 1–4 helden</h2><button class="knop klein" data-a="heldenwillekeurig">Willekeurig</button><span class="muted">${opzet.helden.length ? `${opzet.helden.length} gekozen` : "In de volgorde waarin je tikt"}</span></header>
        <div class="heldenrij">${B.lijstHelden.map(h => {
          const j = opzet.helden.indexOf(h.id);
          return `<button class="heldkeuze kl-${h.klasse}${j >= 0 ? " aan" : ""}" data-a="held" data-id="${h.id}">
            <span class="h-art" style="background-image:url('${art(h.art)}')"></span>
            ${j >= 0 ? `<span class="h-nr">${j + 1}</span>` : ""}
            <span class="h-naam">${esc(h.naam)}</span><span class="h-klasse">${KLASSE[h.klasse]}</span>
          </button>`;
        }).join("")}</div>
        <div class="o-uitleg" id="helduitleg">${opzet.helden.length ? heldUitleg(opzet.helden[opzet.helden.length - 1]) : "Tik op een held om hem mee te nemen. Tik nog eens om hem weg te halen."}</div>
      </section>
      <footer class="o-voet">
        <button class="knop stil" data-a="terug">Terug</button>
        <button class="knop stil" data-a="stand">Moeilijkheid<b>${esc(stand.naam)}</b></button>
        <span class="o-stand muted">Helden ${stand.lichaam} Lichaam, ${stand.geest} Geest · Londen ${stand.londen}${stand.godLeven ? ` · god ${stand.godLeven > 0 ? "+" : ""}${stand.godLeven} Leven` : ""}${stand.expert ? " · extra regels" : ""}</span>
        <button class="knop groot" data-a="begin" ${klaar ? "" : "disabled"}>Ten strijde!</button>
      </footer>
    </div></div>`;
  app.onclick = klikOpzet;
}

function heldUitleg(id) {
  const h = B.helden[id];
  const eigen = h.hand.map(k => B.kaarten[k]).find(k => k.groep === "eigen");
  return `<div class="hu"><div><b>${esc(h.naam)}</b> — ${esc(h.kort)}<br><b>${esc(h.vermogen.naam)}</b> (${h.vermogen.moed} Moed): ${esc(h.vermogen.tekst)}<br>
    <span class="muted">Kringen: ${h.kringen.map((k, j) => `${ROMEINS[j]} ${k.open ? "open" : `${k.nodig}× ${k.kost}`}`).join(" · ")}</span></div>
    ${eigen ? heldKaart(eigen.id, { klein: true }) : ""}</div>`;
}

function klikOpzet(e) {
  const el = e.target.closest("[data-a]");
  if (!el) return;
  const a = el.dataset.a;
  speel("klik", 0.4);
  if (a === "god") opzet.god = opzet.god === el.dataset.id ? null : el.dataset.id;
  if (a === "held") {
    const j = opzet.helden.indexOf(el.dataset.id);
    if (j >= 0) opzet.helden.splice(j, 1);
    else if (opzet.helden.length < 4) opzet.helden.push(el.dataset.id);
  }
  if (a === "heldenwillekeurig") {
    const n = opzet.helden.length || 2;
    opzet.helden = [...B.lijstHelden].map(h => h.id).sort(() => Math.random() - 0.5).slice(0, n);
  }
  if (a === "markt") opzet.markt = willekeurigeMarkt({ rng: zaadje() });
  if (a === "marktslot") {
    const j = +el.dataset.j;
    const d = B.kaarten[opzet.markt[j]];
    const zelfde = B.lijstMarkt.filter(k => k.soort === d.soort && (k.id === d.id || !opzet.markt.includes(k.id)));
    opzet.markt[j] = zelfde[(zelfde.findIndex(k => k.id === d.id) + 1) % zelfde.length].id;
  }
  if (a === "stand") {
    const ids = B.lijstStanden.map(s => s.id);
    opzet.stand = ids[(ids.indexOf(opzet.stand) + 1) % ids.length];
  }
  if (a === "terug") { startScherm(); return; }
  if (a === "begin") {
    let god = opzet.god;
    if (god === "willekeurig") god = B.lijstGoden[Math.floor(Math.random() * B.lijstGoden.length)].id;
    wisBewaard();
    const g = maakSpel({ god, helden: opzet.helden, markt: opzet.markt, stand: opzet.stand, seed: zaadje() });
    opzet.markt = null;
    toonSpel(app, g, startScherm, { nieuw: true });
    return;
  }
  opzetScherm();
}

start();
