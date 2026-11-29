// Het speelveld. Tekent de staat van de motor en vertaalt tikken naar acties.
// Keuzes die een kaart nodig heeft (doel, held, optie, kring) worden met kleine vragen
// opgehaald (async), daarna gaat één actie naar de motor.

import { B } from "../motor/bibliotheek.js";
import { doe, aanDeBeurt, moetUitspreken, kanVoorbereiden, isVerlicht, openKost, moedVol } from "../motor/spel.js";
import { VRAAGT } from "../motor/vermogens.js";
import { esc, art, heldKaart, godKaart, heldPortret, pips, ROMEINS } from "./kaart.js";
import { geluidBij, muziekVoor, speel, instellingen, zet } from "./geluid.js";

const OPSLAG = "mistwacht-potje";
export function bewaard() { try { const s = localStorage.getItem(OPSLAG); return s ? JSON.parse(s) : null; } catch { return null; } }
export function wisBewaard() { try { localStorage.removeItem(OPSLAG); } catch { /* niets */ } }
function bewaar(g) { try { if (g.uitslag) wisBewaard(); else localStorage.setItem(OPSLAG, JSON.stringify(g)); } catch { /* vol of verboden */ } }

let S = null; // { app, g, terug, sel, vraag, verslag, logOpen }

export function toonSpel(app, g, terug, opts = {}) {
  S = { app, g, terug, sel: null, vraag: null, verslag: null, logOpen: false, laatsteHeld: null };
  muziekVoor(B.goden[g.god.id].sfeer || "muziek");
  app.onclick = klik;
  if (opts.nieuw) {
    const god = B.goden[g.god.id];
    S.verslag = { titel: `${god.naam} ontwaakt`, tekst: `<p><i>${esc(god.verhaal)}</i></p><p><b>Regel:</b> ${esc(god.regel)}</p><p><b>Als de god zich roert:</b> ${esc(god.roertTekst)}</p>${g.god.expert ? `<p><b>Expert:</b> ${esc(god.expertTekst)}</p>` : ""}<p>Big Ben slaat. ${beurtTekst(g)}</p>`, art: god.art };
  }
  teken();
}

function beurtTekst(g) {
  const i = aanDeBeurt(g);
  return i != null ? `<b>${esc(B.helden[g.helden[i].id].naam)}</b> is aan de beurt.` : "";
}

// ---------- Acties ----------

function voer(a) {
  const voor = S.g;
  let r;
  try { r = doe(S.g, a); }
  catch (err) { toast(err.message); speel("slecht", 0.4); return false; }
  S.g = r.g;
  S.sel = null;
  geluidBij(r.ev);
  bewaar(S.g);
  // Na een beurtwissel: laat zien wat er gebeurde (vooral in de beurt van de god).
  const k = r.ev.findIndex(e => e.t === "klokslag");
  if (S.g.uitslag) {
    S.verslag = eindVerslag(S.g, r.ev);
  } else if (k >= 0) {
    const regels = r.ev.slice(k).filter(e => e.t === "log").map(e => e.tekst).filter(t => !t.startsWith("— "));
    const slagen = r.ev.filter(e => e.t === "klokslag").map(e => e.slag);
    const i = aanDeBeurt(S.g);
    const wisselt = i != null && (voor.beurt?.held !== i || slagen.length > 1);
    if (regels.length || wisselt) {
      S.verslag = {
        titel: "Big Ben slaat",
        slagen,
        art: slagen.includes("god") ? "scherm/beurt-god.jpg" : "scherm/klokslag.jpg",
        tekst: `${regels.length ? `<ul class="verslag-lijst">${regels.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}${S.g.keuze ? "" : `<p class="verslag-beurt">${beurtTekst(S.g)}</p>`}`,
        held: i,
      };
    }
  }
  teken();
  return true;
}

function eindVerslag(g, ev) {
  const winst = g.uitslag === "winst";
  return {
    titel: winst ? "De dageraad" : "Londen is verzwolgen",
    art: winst ? "scherm/dageraad.jpg" : "scherm/verzwolgen.jpg",
    tekst: `<p class="groot">${esc(g.reden)}</p><p>${winst ? "De mist trekt op boven de Theems. Voor nu is de stad veilig." : "De mist is dicht en blijft. Probeer het opnieuw, misschien op een lagere moeilijkheid."}</p>
      <p class="muted">${g.beurt?.nr || 0} beurten · Londen ${g.londen.leven}/${g.londen.max} · ${esc(B.goden[g.god.id].naam)} ${g.god.leven}/${g.god.max}</p>`,
    einde: true,
  };
}

// ---------- Vragen (beloften die het tikken invult) ----------

function vraag(v) {
  return new Promise((ok, nee) => { S.vraag = { ...v, ok, nee }; teken(); });
}
function sluitVraag(waarde, geannuleerd = false) {
  const v = S.vraag; S.vraag = null;
  if (!v) return;
  geannuleerd ? v.nee(new Error("geannuleerd")) : v.ok(waarde);
}
const stil = p => p.catch(e => { if (e.message !== "geannuleerd") throw e; teken(); });

async function kiesDoel(tekst = "Tik op de god of een monster.") {
  const ms = S.g.inSpel.filter(m => B.godkaarten[m.id].soort === "monster");
  if (!ms.length) return "god";
  return vraag({ soort: "doel", tekst });
}
async function kiesHeld(tekst) {
  if (S.g.helden.length === 1) return 0;
  return vraag({ soort: "held", tekst });
}
async function kiesOptie(tekst, opties) { return vraag({ soort: "optie", tekst, opties }); }

function heeftSchade(lijst) { return (lijst || []).some(e => e.soort === "schade"); }
function heeftBondgenoot(def) { return [...(def.effecten || []), ...(def.verlicht || []), ...(def.opties || []).flatMap(o => o.effecten)].some(e => e.wie === "bondgenoot"); }

async function speelKaart(uid) {
  const g = S.g, i = aanDeBeurt(g), h = g.helden[i];
  const k = h.hand.find(x => x.uid === uid);
  const def = B.kaarten[k.id];
  const a = { type: "speel", kaart: uid };
  if (def.opties) a.optie = await kiesOptie(`${def.naam}: kies`, def.opties.map(o => o.tekst));
  const effecten = def.opties ? def.opties[a.optie].effecten : def.occult && isVerlicht(h) && def.verlicht ? def.verlicht : def.effecten;
  if (heeftBondgenoot(def)) a.bondgenoot = await kiesHeld(`${def.naam}: welke held?`);
  if (heeftSchade(effecten)) a.doel = await kiesDoel(`${def.naam}: tik op de god of een monster.`);
  if ((effecten || []).some(e => e.soort === "afstemGratis")) {
    const dicht = h.kringen.map((x, j) => j).filter(j => !h.kringen[j].open && !h.kringen[j].kapot);
    if (dicht.length > 1) a.kring = await kiesOptie(`${def.naam}: welke kring stem je af?`, dicht.map(j => `Kring ${ROMEINS[j]} (nog ${h.kringen[j].nodig}×)`)).then(x => dicht[x]);
  }
  voer(a);
}

async function spreekUit(kr) {
  const g = S.g, i = aanDeBeurt(g), h = g.helden[i];
  const def = B.kaarten[h.kringen[kr].spreuk.id];
  const effecten = def.occult && isVerlicht(h) && def.verlicht ? def.verlicht : def.effecten;
  const a = { type: "uitspreken", kring: kr };
  if (def.extra && h.moed >= (def.extra.kost?.moed || 0)) a.extra = (await kiesOptie(`${def.naam}`, ["Gewoon uitspreken", def.extra.tekst])) === 1;
  if (heeftBondgenoot(def)) a.bondgenoot = await kiesHeld(`${def.naam}: welke held?`);
  if (heeftSchade(effecten)) a.doel = await kiesDoel(`${def.naam}: tik op de god of een monster.`);
  voer(a);
}

async function vermogen() {
  const g = S.g, i = aanDeBeurt(g), h = g.helden[i];
  const v = B.helden[h.id].vermogen;
  const a = { type: "vermogen" };
  for (const w of VRAAGT[h.id] || []) {
    if (w === "doel") a.doel = await kiesDoel(`${v.naam}: tik op de god of een monster.`);
    if (w === "bondgenoot") a.bondgenoot = await kiesHeld(`${v.naam}: welke held?`);
    if (w === "ezra") {
      a.optie = await kiesOptie(v.naam, ["Een held herstelt 4 Lichaam en 2 Geest", "Londen herstelt 4"]);
      if (a.optie === 0) a.bondgenoot = await kiesHeld(`${v.naam}: welke held?`);
    }
    if (w === "spreuk") {
      const lijst = [];
      g.helden.forEach((x, hj) => x.kringen.forEach((k, kr) => { if (k.spreuk) lijst.push({ hj, kr, naam: `${B.kaarten[k.spreuk.id].naam} (${B.helden[x.id].naam.split(" ").slice(-1)[0]}, kring ${ROMEINS[kr]})` }); }));
      if (!lijst.length) { toast("Er is geen voorbereide spreuk."); return; }
      const j = await kiesOptie(`${v.naam}: welke spreuk?`, lijst.map(x => x.naam));
      a.held = lijst[j].hj; a.kring = lijst[j].kr;
      const def = B.kaarten[g.helden[a.held].kringen[a.kring].spreuk.id];
      if (heeftSchade(def.effecten)) {
        a.doel = await kiesDoel(`${def.naam}, eerste keer: tik op een doel.`);
        a.doel2 = await kiesDoel(`${def.naam}, tweede keer: tik op een doel.`);
      }
    }
  }
  voer(a);
}

// ---------- Tikken ----------

function klik(e) {
  const el = e.target.closest("[data-a]");
  if (!el) return;
  const a = el.dataset.a, g = S.g, i = aanDeBeurt(g);
  const h = i != null ? g.helden[i] : null;

  // Eerst: lopende vraag van de interface
  if (S.vraag) {
    const v = S.vraag;
    if (a === "annuleer") return sluitVraag(null, true);
    if (v.soort === "doel" && (a === "god" || a === "inspel")) {
      const uid = a === "god" ? "god" : +el.dataset.uid;
      if (uid !== "god" && B.godkaarten[g.inSpel.find(m => m.uid === uid)?.id]?.soort !== "monster") { toast("Een ritueel kun je geen schade doen."); return; }
      return sluitVraag(uid);
    }
    if (v.soort === "held" && a === "vraagheld") return sluitVraag(+el.dataset.i);
    if (v.soort === "optie" && a === "vraagoptie") return sluitVraag(+el.dataset.j);
    return;
  }

  if (a === "niets") return;
  if (a === "verslag-dicht") {
    if (S.verslag?.einde) { S.terug(); return; }
    S.verslag = null; teken(); return;
  }
  if (S.verslag) return;
  if (a === "menu") { S.menu = !S.menu; teken(); return; }
  if (a === "naar-start") { S.menu = false; S.terug(); return; }

  // Keuze van de motor
  if (g.keuze) {
    if (a === "keuze") { const w = el.dataset.w; voer({ type: "kies", waarde: w === "true" ? true : w === "false" ? false : +w }); }
    if (a === "afleg-kaart") { const u = +el.dataset.uid; S.afleg ??= []; S.afleg = S.afleg.includes(u) ? S.afleg.filter(x => x !== u) : [...S.afleg, u]; teken(); }
    if (a === "afleg-klaar") { const w = S.afleg || []; S.afleg = null; voer({ type: "kies", waarde: w }); }
    if (a === "log") { S.logOpen = !S.logOpen; teken(); }
    if (a === "detail") toonDetail(el);
    return;
  }

  switch (a) {
    case "geluid": zet("geluid", !instellingen.geluid); teken(); return;
    case "muziek": zet("muziek", !instellingen.muziek); if (instellingen.muziek) muziekVoor(B.goden[g.god.id].sfeer); teken(); return;
    case "log": S.logOpen = !S.logOpen; teken(); return;
    case "detail-dicht": S.detail = null; teken(); return;
    case "detail": toonDetail(el); return;
  }
  if (h == null) return;

  switch (a) {
    case "hand": {
      const k = h.hand.find(x => x.uid === +el.dataset.uid);
      const def = B.kaarten[k.id];
      if (def.soort === "spreuk") { S.sel = S.sel === k.uid ? null : k.uid; teken(); return; }
      if (def.soort === "waanzin") { S.detail = { html: heldKaart(k.id), knoppen: [{ tekst: "Verban (2 Ether)", a: "verban", uid: k.uid }] }; teken(); return; }
      stil(speelKaart(k.uid));
      return;
    }
    case "kring": {
      const kr = +el.dataset.k;
      const k = h.kringen[kr];
      if (k.kapot) return;
      if (S.sel != null && kanVoorbereiden(k)) { voer({ type: "voorbereiden", kaart: S.sel, kring: kr }); return; }
      if (k.spreuk && g.beurt.fase === "uitspreken") { stil(spreekUit(kr)); return; }
      if (k.spreuk) { S.detail = { html: heldKaart(k.spreuk.id, { verlicht: isVerlicht(h) }), tekst: k.open ? "Deze spreuk mag je aan het begin van een volgende beurt uitspreken." : "Deze spreuk moet je aan het begin van je volgende beurt uitspreken." }; teken(); return; }
      if (!k.open) {
        S.detail = {
          tekst: `<b>Kring ${ROMEINS[kr]}</b> is dicht. Nog ${k.nodig}× afstemmen (${k.kost} Ether per keer), of in één keer openen. Na het afstemmen mag er deze beurt een spreuk in.${k.bonus ? ` Open geeft hij +${k.bonus} schade.` : ""}`,
          knoppen: [{ tekst: `Afstemmen (${k.kost})`, a: "afstemmen", k: kr }, { tekst: `Openen (${openKost(k)})`, a: "openen", k: kr }],
        };
        teken(); return;
      }
      if (S.sel != null) toast("Deze kring is niet vrij.");
      return;
    }
    case "afstemmen": S.detail = null; voer({ type: "afstemmen", kring: +el.dataset.k }); return;
    case "openen": S.detail = null; voer({ type: "openen", kring: +el.dataset.k }); return;
    case "verban": S.detail = null; voer({ type: "verban", kaart: +el.dataset.uid }); return;
    case "koop": S.detail = null; voer({ type: "koop", stapel: +el.dataset.j }); return;
    case "verstoor": S.detail = null; voer({ type: "verstoren", uid: +el.dataset.uid }); return;
    case "markt": {
      const j = +el.dataset.j, s = g.markt[j], d = B.kaarten[s.id];
      S.detail = { html: heldKaart(s.id, { over: s.over }), knoppen: s.over ? [{ tekst: `Koop (${d.kost} Ether)`, a: "koop", j }] : [], tekst: s.over ? "" : "Deze stapel is op." };
      teken(); return;
    }
    case "inspel": {
      const m = g.inSpel.find(x => x.uid === +el.dataset.uid);
      const d = B.godkaarten[m.id];
      S.detail = { html: godKaart(m), knoppen: d.verstoren ? [{ tekst: `Verstoren (${d.verstoren.ether} Ether)`, a: "verstoor", uid: m.uid }] : [] };
      teken(); return;
    }
    case "god": toonGod(); return;
    case "moed": voer({ type: "moed" }); return;
    case "vermogen": stil(vermogen()); return;
    case "alles": {
      // Speel alle kristallen die geen keuze vragen.
      const lijst = h.hand.filter(k => { const d = B.kaarten[k.id]; return d.soort === "kristal" && !d.opties && !heeftBondgenoot(d); });
      if (!lijst.length) { toast("Geen kristallen om te spelen."); return; }
      for (const k of lijst) if (!voer({ type: "speel", kaart: k.uid })) break;
      return;
    }
    case "verder": voer({ type: "verder" }); return;
  }
}

function toonDetail(el) {
  const g = S.g;
  if (el.dataset.held != null) {
    const h = g.helden[+el.dataset.held];
    const d = B.helden[h.id];
    S.detail = { tekst: `<div class="held-detail">${heldPortret(h.id, "groot")}<div><h3>${esc(d.naam)}</h3><p>${esc(d.kort)}</p>
      <p><b>${esc(d.vermogen.naam)}</b> (${d.vermogen.moed} Moed): ${esc(d.vermogen.tekst)}</p>
      <p>Lichaam ${h.lichaam}/${h.maxLichaam} · Geest ${h.geest}/${h.maxGeest}${isVerlicht(h) ? " · <b>Verlicht</b>" : ""} · Moed ${h.moed}/${d.vermogen.moed}${h.bezweken ? " · <b>Bezweken</b>" : ""}</p>
      <p>Hand ${h.hand.length} · stapel ${h.stapel.length} · aflegstapel ${h.afleg.length}${h.afleg.length ? ` (bovenop: ${esc(B.kaarten[h.afleg[h.afleg.length - 1].id].naam)})` : ""}</p></div></div>
      <div class="detail-kringen">${h.kringen.map((k, j) => kringHTML(k, j, h, false)).join("")}</div>` };
  } else if (el.dataset.kaart) S.detail = { html: heldKaart(el.dataset.kaart) };
  teken();
}

function toonGod() {
  const g = S.g, gd = B.goden[g.god.id];
  S.detail = { tekst: `<div class="held-detail"><div class="portret groot" style="background-image:url('${art(gd.art)}')"></div><div>
    <h3>${esc(gd.naam)}</h3><p><i>${esc(gd.titel)}</i></p><p>${esc(gd.verhaal)}</p><p><b>Regel:</b> ${esc(gd.regel)}</p><p><b>Roert zich:</b> ${esc(gd.roertTekst)}</p>
    ${g.god.expert ? `<p><b>Expert:</b> ${esc(gd.expertTekst)}</p>` : ""}
    <p>Leven ${g.god.leven}/${g.god.max} · godstapel ${g.godStapel.length} kaarten (laag ${g.godStapel.length ? B.godkaarten[g.godStapel[0].id].laag : "–"} bovenop)</p></div></div>` };
  teken();
}

let toastTimer;
function toast(t) {
  let el = document.querySelector(".toast");
  if (!el) { el = document.createElement("div"); el.className = "toast"; document.body.append(el); }
  el.textContent = t; el.classList.add("zicht");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("zicht"), 2600);
}

// ---------- Tekenen ----------

function kringHTML(k, j, h, actief) {
  const g = S.g;
  const doelbaar = actief && S.sel != null && kanVoorbereiden(k);
  const uitspreekbaar = actief && k.spreuk && g.beurt?.fase === "uitspreken";
  const moet = k.spreuk && !k.open;
  const draai = k.open ? 0 : Math.max(0, 4 - k.nodig) * 90;
  return `<button class="kring${k.open ? " open" : ""}${k.kapot ? " kapot" : ""}${k.afgestemd && !k.open ? " afgestemd" : ""}${doelbaar ? " doelbaar" : ""}${uitspreekbaar ? " uitspreekbaar" : ""}${moet ? " moet" : ""}" data-a="${actief ? "kring" : "detail"}" data-k="${j}">
    <span class="k-schijf" style="--draai:${draai}deg"></span><span class="k-krijt"></span>
    <span class="k-nr">${ROMEINS[j]}</span>
    ${k.kapot ? `<span class="k-info">gebroken</span>` : k.open ? `<span class="k-info">open${k.bonus ? ` · +${k.bonus}` : ""}</span>` : `<span class="k-info">${k.nodig}× ${k.kost} · open ${openKost(k)}</span>`}
    ${k.spreuk ? `<span class="kr-spreuk">${heldKaart(k.spreuk.id, { klein: true, verlicht: isVerlicht(h) })}</span>` : ""}
  </button>`;
}

function heldPaneel(h, j, actief) {
  const d = B.helden[h.id];
  return `<button class="heldpaneel${actief ? " actief" : ""}${h.bezweken ? " bezweken" : ""}${isVerlicht(h) ? " verlicht" : ""}" data-a="detail" data-held="${j}">
    ${heldPortret(h.id)}
    <span class="hp-naam">${esc(d.naam)}</span>
    <span class="hp-stats"><span class="lichaam" title="Lichaam">${h.lichaam}</span><span class="geest" title="Geest">${h.geest}</span><span class="moedje" title="Moed">${h.moed}/${d.vermogen.moed}</span></span>
    <span class="hp-kringen">${h.kringen.map(k => `<i class="${k.kapot ? "kapot" : k.open ? "open" : "dicht"}${k.spreuk ? " vol" : ""}"></i>`).join("")}</span>
    <span class="hp-stapels muted">hand ${h.hand.length} · stapel ${h.stapel.length}</span>
  </button>`;
}

function klokHTML(g) {
  const slag = s => s === "god" ? `<i class="slag god" style="background-image:url('${art(B.goden[g.god.id].art)}')"></i>`
    : s === "joker" ? `<i class="slag joker">?</i>` : `<i class="slag" style="background-image:url('${art(B.helden[g.helden[s].id].art)}')"></i>`;
  const vooruit = g.zicht.klok ? g.klok.stapel.slice(0, g.zicht.klok) : [];
  return `<div class="klok" title="De klokslagen: wie is er aan de beurt">
    ${g.klok.afleg.map(slag).join("")}
    ${vooruit.map(s => `<span class="vooruit">${slag(s)}</span>`).join("")}
    ${Array.from({ length: g.klok.stapel.length - vooruit.length }, () => `<i class="slag dicht"></i>`).join("")}
  </div>`;
}

function godExtra(g) {
  const x = [];
  if (g.god.id === "vathrun") x.push(`<span class="teken getij" title="Getij"><i class="fiche" style="background-image:url('${art("fiches/getij.jpg")}')"></i>Getij ${g.god.getij}/${g.god.vloedBij}</span>`);
  if (g.god.id === "ysmara") x.push(`<span class="teken" title="Doornwichten">Wichten ${g.inSpel.filter(m => m.id === "doornwicht").length}/${g.god.wichtenVerlies}</span>`);
  if (g.god.id === "morghast") x.push(`<span class="teken" title="Knekelput">Knekelput ${g.god.knekelput.length}</span>`);
  if (g.god.id === "nebet-ankhu") x.push(`<span class="teken" title="Vloeken over">Vloeken ${g.god.vloeken.length}</span>`);
  return x.join("");
}

function teken() {
  const g = S.g;
  const i = aanDeBeurt(g);
  if (i != null) S.laatsteHeld = i;
  const toon = i ?? S.laatsteHeld ?? g.beurt?.held ?? 0;
  const h = g.helden[toon];
  const hd = B.helden[h.id];
  const actief = i != null && !S.verslag;
  const gd = B.goden[g.god.id];
  const v = S.vraag;
  const doelModus = v?.soort === "doel";
  const hand = h.hand;
  const ether = h.ether + h.kringEther;
  const fase = g.beurt?.fase;

  S.app.innerHTML = `<div class="spel${doelModus ? " doelmodus" : ""}${isVerlicht(h) ? " held-verlicht" : ""}">
    <div class="achtergrond zacht" style="background-image:url('${art(gd.veld || gd.art)}')"></div>
    <header class="balk">
      <button class="knop klein stil" data-a="menu">Menu</button>
      ${klokHTML(g)}
      <span class="teken londen" title="Londen"><i class="fiche" style="background-image:url('${art("fiches/londen.jpg")}')"></i>Londen <b>${g.londen.leven}</b>/${g.londen.max}</span>
      ${godExtra(g)}
      <span class="ronde muted">beurt ${g.beurt?.nr || 0}</span>
      <button class="knop klein stil" data-a="log">Logboek</button>
    </header>

    <aside class="helden">${g.helden.map((x, j) => heldPaneel(x, j, j === i)).join("")}</aside>

    <main class="veld">
      <button class="godvak${doelModus ? " doel" : ""}" data-a="god">
        <span class="god-art" style="background-image:url('${art(gd.art)}')"></span>
        <span class="god-naam">${esc(gd.naam)}<small>${esc(gd.titel)}</small></span>
        <span class="god-leven">${g.god.leven}</span>
        <span class="god-balk"><i style="width:${(100 * g.god.leven / g.god.max).toFixed(0)}%"></i></span>
      </button>
      <div class="godstapel" title="Godstapel">
        <div class="stapelkaart">${g.zicht.god && g.godStapel.length ? `<span class="zicht">${esc(B.godkaarten[g.godStapel[0].id].naam)}</span>` : ""}<b>${g.godStapel.length}</b><small>laag ${g.godStapel.length ? B.godkaarten[g.godStapel[0].id].laag : "–"}</small></div>
      </div>
      <div class="inspel">${g.inSpel.length ? g.inSpel.map(m => godKaart(m, { data: `data-a="inspel" data-uid="${m.uid}"`, extraKlasse: doelModus && B.godkaarten[m.id].soort === "monster" ? "doel" : "" })).join("") : `<div class="leeg muted">Nog geen monsters of rituelen.</div>`}</div>
    </main>

    <aside class="markt">${g.markt.map((s, j) => `<button class="mstapel${s.over ? "" : " leeg"}${actief && s.over && B.kaarten[s.id].kost <= h.ether ? " betaalbaar" : ""}" data-a="markt" data-j="${j}">${heldKaart(s.id, { klein: true, over: s.over })}</button>`).join("")}</aside>

    <section class="speler${actief ? "" : " wacht"}">
      <div class="sp-links"><div class="sp-held">
        <button class="sp-portret" data-a="detail" data-held="${toon}">${heldPortret(h.id)}</button>
        <div class="sp-info">
          <div class="sp-naam">${esc(hd.naam)}${h.bezweken ? ` <span class="label rood">bezweken</span>` : ""}${isVerlicht(h) ? ` <span class="label violet">verlicht</span>` : ""}</div>
          <div class="sp-stats"><span class="lichaam" title="Lichaam">${h.lichaam}/${h.maxLichaam}</span><span class="geest" title="Geest">${h.geest}/${h.maxGeest}</span></div>
          <div class="sp-moed">${pips(h.moed, hd.vermogen.moed, "moed")}
            ${actief && !moedVol(g, toon) ? `<button class="knop klein" data-a="moed" ${h.ether >= 2 ? "" : "disabled"}>Moed +1 (2)</button>` : ""}
            ${actief && moedVol(g, toon) && hd.vermogen.wanneer === "hoofd" ? `<button class="knop klein goud" data-a="vermogen">${esc(hd.vermogen.naam)}</button>` : ""}
            ${moedVol(g, toon) && hd.vermogen.wanneer !== "hoofd" ? `<span class="label goud">${esc(hd.vermogen.naam)} klaar</span>` : ""}
          </div>
        </div>
      </div>
      <div class="sp-kringen">${h.kringen.map((k, j) => kringHTML(k, j, h, actief)).join("")}</div></div>
      <div class="sp-hand${hand.length > 5 ? " vol" : ""}">${hand.map(k => `<button class="handkaart${S.sel === k.uid ? " gekozen" : ""}" data-a="hand" data-uid="${k.uid}">${heldKaart(k.id, { verlicht: isVerlicht(h) })}</button>`).join("") || `<div class="leeg muted">Geen kaarten in de hand.</div>`}
        ${h.gespeeld.length ? `<div class="gespeeld">${h.gespeeld.map(k => heldKaart(k.id, { klein: true })).join("")}</div>` : ""}
      </div>
      <div class="sp-acties">
        <div class="ether" title="Ether"><i class="fiche groot" style="background-image:url('${art("fiches/ether.jpg")}')"></i><b>${ether}</b><small>Ether${h.kringEther ? ` (${h.kringEther} voor kringen)` : ""}</small></div>
        <div class="stapels muted">stapel ${h.stapel.length} · afleg ${h.afleg.length}</div>
        ${actief ? `<button class="knop klein stil" data-a="alles">Speel kristallen</button>
          <button class="knop" data-a="verder">${fase === "uitspreken" ? (moetUitspreken(g, toon) ? "Eerst uitspreken" : "Naar hoofdfase") : "Einde beurt"}</button>` : ""}
        ${actief ? `<div class="fase muted">${fase === "uitspreken" ? "Uitspreken: tik op een spreuk in een kring." : S.sel != null ? "Tik op een open of afgestemde kring." : "Hoofdfase"}</div>` : ""}
      </div>
    </section>

    ${S.logOpen ? `<div class="logboek paneel"><header><h3>Logboek</h3><button class="knop klein stil" data-a="log">Sluiten</button></header><ol>${g.log.slice(-120).reverse().map(t => `<li>${esc(t)}</li>`).join("")}</ol></div>` : ""}
    ${S.menu ? menuHTML() : ""}
    ${v ? vraagHTML(v) : ""}
    ${!v && g.keuze && !S.verslag ? keuzeHTML(g) : ""}
    ${S.detail && !v ? detailHTML() : ""}
    ${S.verslag ? verslagHTML(S.verslag) : ""}
  </div>`;
}

function menuHTML() {
  return `<div class="laag" data-a="menu"><div class="modaal paneel" data-a="niets">
    <h2>Menu</h2>
    <button class="knop stil" data-a="geluid">Geluid: ${instellingen.geluid ? "aan" : "uit"}</button>
    <button class="knop stil" data-a="muziek">Muziek: ${instellingen.muziek ? "aan" : "uit"}</button>
    <button class="knop stil" data-a="naar-start">Naar het startscherm (het potje wordt bewaard)</button>
    <button class="knop" data-a="menu">Verder spelen</button>
  </div></div>`;
}

function vraagHTML(v) {
  if (v.soort === "doel") return `<div class="vraagbalk paneel"><span>${esc(v.tekst)}</span><button class="knop klein stil" data-a="annuleer">Annuleer</button></div>`;
  const g = S.g;
  let inhoud = "";
  if (v.soort === "held") inhoud = `<div class="keuzeknoppen helden-keuze">${g.helden.map((x, j) => heldKnop(x, j, "vraagheld")).join("")}</div>`;
  if (v.soort === "optie") inhoud = `<div class="keuzeknoppen">${v.opties.map((t, j) => `<button class="knop" data-a="vraagoptie" data-j="${j}">${esc(t)}</button>`).join("")}</div>`;
  return `<div class="laag"><div class="modaal paneel"><h3>${esc(v.tekst)}</h3>${inhoud}<button class="knop klein stil" data-a="annuleer">Annuleer</button></div></div>`;
}

function heldKnop(x, j, a, w = j) {
  return `<button class="heldknop${x.bezweken ? " bezweken" : ""}" data-a="${a}" data-i="${j}" data-w="${w}">${heldPortret(x.id)}<span>${esc(B.helden[x.id].naam)}</span><small>Lichaam ${x.lichaam} · Geest ${x.geest}</small></button>`;
}

function keuzeHTML(g) {
  const k = g.keuze;
  let inhoud = "";
  if (k.soort === "held") inhoud = `<div class="keuzeknoppen helden-keuze">${k.opties.map(j => heldKnop(g.helden[j], j, "keuze")).join("")}</div>`;
  if (k.soort === "ja-nee") inhoud = `<div class="keuzeknoppen">${k.kaart ? godKaart({ id: k.kaart }) : ""}<button class="knop goud" data-a="keuze" data-w="true">Ja</button><button class="knop stil" data-a="keuze" data-w="false">Nee</button></div>`;
  if (k.soort === "kring") {
    const h = g.helden[k.held];
    inhoud = `<div class="keuzeknoppen">${k.opties.map(j => `<button class="knop" data-a="keuze" data-w="${j}">Kring ${ROMEINS[j]}${h.kringen[j].open ? " (open)" : ""}${h.kringen[j].spreuk ? ` met ${esc(B.kaarten[h.kringen[j].spreuk.id].naam)}` : ""}</button>`).join("")}</div>`;
  }
  if (k.soort === "afleggen") {
    const h = g.helden[k.held];
    const sel = S.afleg || [];
    inhoud = `<div class="afleg-hand">${h.hand.map(c => `<button class="handkaart${sel.includes(c.uid) ? " gekozen" : ""}" data-a="afleg-kaart" data-uid="${c.uid}">${heldKaart(c.id)}</button>`).join("")}</div>
      <button class="knop" data-a="afleg-klaar" ${sel.length === k.n ? "" : "disabled"}>Afleggen (${sel.length}/${k.n})</button>`;
  }
  return `<div class="laag"><div class="modaal paneel keuze"><h3>${esc(k.tekst)}</h3>${inhoud}<button class="knop klein stil" data-a="log">Logboek</button></div></div>`;
}

function detailHTML() {
  const d = S.detail;
  return `<div class="laag" data-a="detail-dicht"><div class="modaal paneel detail" data-a="niets">
    ${d.html ? `<div class="detail-kaart">${d.html}</div>` : ""}${d.tekst ? `<div class="detail-tekst">${d.tekst}</div>` : ""}
    <div class="keuzeknoppen">${(d.knoppen || []).map(b => `<button class="knop goud" data-a="${b.a}" ${b.j != null ? `data-j="${b.j}"` : ""} ${b.uid != null ? `data-uid="${b.uid}"` : ""} ${b.k != null ? `data-k="${b.k}"` : ""}>${esc(b.tekst)}</button>`).join("")}
    <button class="knop stil" data-a="detail-dicht">Sluiten</button></div>
  </div></div>`;
}

function verslagHTML(v) {
  const g = S.g;
  const slagen = (v.slagen || []).map(s => s === "god" ? `<i class="slag god" style="background-image:url('${art(B.goden[g.god.id].art)}')"></i>` : s === "joker" ? `<i class="slag joker">?</i>` : `<i class="slag" style="background-image:url('${art(B.helden[g.helden[s].id].art)}')"></i>`).join("");
  return `<div class="laag verslag">
    <div class="modaal paneel">${v.art ? `<div class="verslag-beeld" style="background-image:url('${art(v.art)}')"></div>` : ""}<h2>${esc(v.titel)}</h2>${slagen ? `<div class="klok groot">${slagen}</div>` : ""}${v.tekst}
    ${v.held != null ? `<div class="volgende">${heldPortret(g.helden[v.held].id, "groot")}</div>` : ""}
    <button class="knop goud" data-a="verslag-dicht">${v.einde ? "Naar het begin" : g.keuze ? "Verder" : "Ik ben er klaar voor"}</button></div></div>`;
}
