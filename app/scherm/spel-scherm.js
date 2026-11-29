// Het speelveld. Tekent de staat van de motor en vertaalt tikken naar acties.
// Keuzes die een kaart nodig heeft (doel, held, optie, kring) worden met kleine vragen
// opgehaald (async), daarna gaat één actie naar de motor.

import { B } from "../motor/bibliotheek.js";
import { doe, aanDeBeurt, moetUitspreken, kanVoorbereiden, isVerlicht, openKost, moedVol, marktPrijs } from "../motor/spel.js";
import { VRAAGT, vraagtVanEffecten } from "../motor/vermogens.js";
import { verlichtGrens } from "../motor/regels.js";
import { esc, art, heldKaart, godKaart, heldPortret, kaartTegel, pips, ROMEINS, verstoorPrijs } from "./kaart.js";
import { geluidBij, muziekVoor, speel, instellingen, zet } from "./geluid.js";
import { vervangScherm, vensterToets } from "./bediening.js";
import { kaartPositie, beweegKaart, toonVerschil, beweegLeven } from "./beweging.js";
import { koppelSlepen } from "./slepen.js";
import { verzamelKlok, gevolgenPerHeld } from "./klok-verslag.js";
import { stapelKnop, stapelHTML, aflegvolgordeHTML } from "./stapels.js";
import { wikiHTML, koppelWiki } from "./wiki.js";

const OPSLAG = "mistwacht-potje";
function leesOpslag() {
  try { return JSON.parse(localStorage.getItem(OPSLAG)); } catch { return null; }
}
export function bewaard() {
  const opslag = leesOpslag();
  if (!opslag) return null;
  const { herstelBeurt, herstelActies, klokVerslag, ...spel } = opslag;
  return spel;
}
function wisBewaard() { try { localStorage.removeItem(OPSLAG); } catch { /* niets */ } }
function bewaar(g) {
  try {
    if (g.uitslag) wisBewaard();
    else localStorage.setItem(OPSLAG, JSON.stringify({ ...g, herstelActies: S.herstel, ...(S.klokVerslag ? { klokVerslag: S.klokVerslag } : {}) }));
  } catch { /* vol of verboden */ }
}

function herstelActie() {
  S.g = { ...S.herstel.pop(), doorgeven: S.g.doorgeven };
  S.sel = S.detail = S.verslag = S.afleg = S.aflegvolgorde = S.stapel = null;
  S.klokVerslag = null;
  S.verslagKaart = null;
  bewaar(S.g);
  teken({ focus: S.herstel.length ? ".herstel-knop" : ".sp-naam", nieuweFocus: true });
  S.status.textContent = "De laatste actie is hersteld.";
}

const sleepBediening = new WeakMap();
let S = null;

export function toonSpel(app, g, terug, opts = {}) {
  const status = document.getElementById("spelmeldingen") || document.createElement("p");
  status.id = "spelmeldingen";
  status.className = "scherm-lezer";
  status.setAttribute("role", "status");
  if (!status.isConnected) app.after(status);
  if (!sleepBediening.has(app)) sleepBediening.set(app, koppelSlepen(app, sleepRoute));
  S = { app, g, terug, status, stopSlepen: sleepBediening.get(app), sel: null, vraag: null, verslag: null, laatsteHeld: null };
  const opslag = opts.nieuw ? null : leesOpslag();
  S.klokVerslag = opslag?.klokVerslag ?? null;
  if (S.klokVerslag) S.laatsteHeld = S.klokVerslag.laatsteHeld;
  S.herstel = Array.isArray(opslag?.herstelActies)
    ? opslag.herstelActies.filter(stap => stap.seed === g.seed && stap.beurt?.nr === g.beurt?.nr) : [];
  muziekVoor(B.goden[g.god.id].sfeer || "muziek");
  app.onclick = klik;
  app.onchange = null;
  app.onkeydown = toetsen;
  if (opts.nieuw) {
    const god = B.goden[g.god.id];
    const godVerslag = verzamelKlok(null, { ...g, londen: { leven: g.londen.max } }, g.ev);
    if (g.keuze) S.klokVerslag = godVerslag;
    const intro = `<p><i>${esc(god.verhaal)}</i></p><p><b>Regel:</b> ${esc(god.regel)}</p><p><b>Als de god zich roert:</b> ${esc(god.roertTekst)}</p>${g.god.expert ? `<p><b>Expert:</b> ${esc(god.expertTekst)}</p>` : ""}`;
    const beeld = godVerslag && !g.keuze ? klokMoment(g, godVerslag, [], false)
      : { titel: `${god.naam} ontwaakt`, art: god.art, held: aanDeBeurt(g) };
    S.verslag = { ...beeld, tekst: intro };
    bewaar(g);
    geluidBij(g.ev.filter(e => e.t === "klokslag"));
  }
  teken({ focus: '.sp-naam' });
}

function naamHeld(g, i) {
  return B.helden[g.helden[i].id].naam;
}

// ---------- Acties ----------

function actieBron(a) {
  const root = S.app;
  if (a.type === "uitspreken") return kaartPositie(root.querySelector(`.sp-kringen [data-k="${a.kring}"]`));
  if (a.kaart != null) return kaartPositie(root.querySelector(`[data-a="hand"][data-uid="${a.kaart}"]`));
  return null;
}

function voer(a, { bundel, zonderVlucht = false } = {}) {
  const voor = S.g;
  const bron = bundel || zonderVlucht ? null : actieBron(a);
  let r;
  try { r = doe(S.g, a); }
  catch (err) { if (!bundel) teken({ focus: ".sp-naam" }); toast(err.message); speel("slecht", 0.4); return false; }
  S.g = r.g;
  S.sel = null;
  if (voor.beurt?.nr !== r.g.beurt?.nr || r.ev.some(e => e.t === "klokslag")) {
    S.herstel = [];
  } else if (a.type !== "kies") {
    S.herstel.push(voor);
  }
  if (bundel) {
    bundel.push(...r.ev);
    bewaar(S.g);
  } else toonActie(voor, r.ev, a, bron);
  return true;
}

function toonActie(voor, ev, a, bron) {
  geluidBij(ev);
  const g = S.g;
  const slagen = ev.filter(e => e.t === "klokslag").map(e => e.slag);
  const i = aanDeBeurt(g);
  const wisselt = i != null && S.laatsteHeld != null && S.laatsteHeld !== i;
  const geefDoor = wisselt && g.doorgeven && g.helden.length > 1;
  const godVerslag = verzamelKlok(S.klokVerslag, voor, ev);
  S.klokVerslag = g.keuze && !g.uitslag ? godVerslag : null;
  if (g.uitslag) {
    S.verslag = { ...(godVerslag ? klokMoment(g, godVerslag, slagen, false) : {}), ...eindVerslag(g) };
  } else if (geefDoor || (godVerslag && !g.keuze)) {
    S.verslag = klokMoment(g, godVerslag, slagen, geefDoor);
  }
  bewaar(g);
  const onthuld = slagen.length;
  teken({ onthuld, wisselt, nieuweFocus: ev.some(e => e.t === "beurt"), focus: '.sp-naam' });
  actieFeedback(voor, ev, a, bron);
}

function klokMoment(g, godVerslag, slagen, geefDoor) {
  return {
    titel: "Big Ben slaat",
    klok: true,
    opkomst: true,
    slagen: godVerslag?.slagen ?? slagen,
    art: "scherm/big-ben.jpg",
    kaarten: godVerslag?.kaarten,
    gevolgen: godVerslag ? gevolgenPerHeld(godVerslag, g) : null,
    londen: godVerslag && g.londen.leven !== godVerslag.londen ? `${godVerslag.londen} → ${g.londen.leven}` : "",
    held: aanDeBeurt(g),
    geefDoor,
  };
}

function actieFeedback(voor, ev, a, bron) {
  const g = S.g, root = S.app;
  const meldingen = [];
  const doelKaart = a.doel === "god" || a.doel == null ? ".godvak" : `[data-a="inspel"][data-uid="${a.doel}"]`;
  if (a.type === "voorbereiden") beweegKaart(bron, root.querySelector(`.sp-kringen [data-k="${a.kring}"] .kr-spreuk`));
  if (a.type === "speel" || a.type === "kristallen") beweegKaart(bron, root.querySelector(".gespeeld"));
  if (a.type === "uitspreken") {
    const schade = ev.some(e => e.t === "god" || e.t === "monster" || e.t === "schild");
    const doel = schade ? root.querySelector(doelKaart) || root.querySelector(".dreigingen") : root.querySelector(".sp-acties");
    beweegKaart(bron, doel);
  }

  const levenGod = g.god.leven - voor.god.leven;
  if (levenGod) {
    toonVerschil(root.querySelector(".godvak"), levenGod, "schade");
    beweegLeven(root.querySelector(".god-balk i"), voor.god.leven / voor.god.max, g.god.leven / g.god.max);
    meldingen.push(`${B.goden[g.god.id].naam}: ${g.god.leven} Leven.`);
  }
  const levenLonden = g.londen.leven - voor.londen.leven;
  if (levenLonden) {
    toonVerschil(root.querySelector(".teken.londen"), levenLonden, "schade");
    meldingen.push(`Londen: ${g.londen.leven} Leven.`);
  }
  const monsters = new Map();
  for (const e of ev.filter(e => e.t === "monster")) monsters.set(e.uid, (monsters.get(e.uid) || 0) + e.n);
  for (const [uid, n] of monsters) {
    const doel = root.querySelector(`[data-a="inspel"][data-uid="${uid}"]`);
    toonVerschil(doel || root.querySelector(".dreigingen"), n, "schade");
  }
  g.helden.forEach((h, j) => {
    const letsel = ev.filter(e => e.t === "held" && e.held === j);
    for (const eigenschap of ["lichaam", "geest"]) {
      const verlies = letsel.reduce((som, e) => som + Math.min(0, e[eigenschap] || 0), 0);
      if (!verlies) continue;
      toonVerschil(root.querySelector(`#actieve-held[data-held="${j}"]`), verlies, "schade");
      meldingen.push(`${naamHeld(g, j)}: ${h[eigenschap]} ${eigenschap}.`);
    }
  });
  const i = aanDeBeurt(g);
  const ether = ev.filter(e => e.t === "ether" && e.held === i).reduce((som, e) => som + e.n, 0);
  if (ether) {
    toonVerschil(root.querySelector(".ether"), ether, "winst");
    meldingen.push(`${g.helden[i].ether + g.helden[i].kringEther} Ether.`);
  }
  if (i != null && ev.some(e => e.t === "beurt")) meldingen.push(`${naamHeld(g, i)} is aan de beurt.`);
  S.status.textContent = meldingen.join(" ");
}

function naarStart() {
  S.stopSlepen();
  S.status.textContent = "";
  S.terug();
}

function sluitLaag() {
  if (S.wiki) S.wiki = false;
  else if (S.verslag) {
    if (S.verslagKaart) {
      S.verslagKaart = null;
      teken();
      return;
    }
    if (S.verslag.einde) { naarStart(); return; }
    S.verslag = null;
  } else if (S.vraag) {
    sluitVraag(null, true);
    return;
  } else if (S.detail) S.detail = null;
  else if (S.stapel) S.stapel = null;
  else if (S.aflegvolgorde) S.aflegvolgorde = null;
  else if (S.menu) S.menu = false;
  teken({ focus: '.sp-naam' });
}

function toetsen(e) {
  if (e.key === "Escape" && S.stopSlepen()) {
    e.preventDefault();
    return;
  }
  if (S.vraag?.soort === "doel" && e.key === "Escape") {
    e.preventDefault();
    sluitLaag();
  } else if (!S.g.keuze || S.wiki || S.verslag || S.detail || S.menu || S.vraag) {
    vensterToets(e, S.app, sluitLaag);
  } else {
    vensterToets(e, S.app, () => {});
  }
}

function eindVerslag(g) {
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
  return new Promise((ok, nee) => {
    S.vraag = { ...v, ok, nee, terugFocus: document.activeElement?.dataset.k ?? null };
    teken({ focus: v.soort === "doel" ? '.godvak' : null });
  });
}
function sluitVraag(waarde, geannuleerd = false) {
  const v = S.vraag; S.vraag = null;
  if (!v) return;
  if (geannuleerd) {
    v.nee(new Error("geannuleerd"));
    teken({
      focus: v.terugFocus == null ? ".sp-naam" : `.sp-kringen [data-k="${v.terugFocus}"]`,
      nieuweFocus: v.soort === "doel",
    });
  } else v.ok(waarde);
}
const stil = p => p.catch(e => { if (e.message !== "geannuleerd") throw e; });

async function kiesDoel(tekst = "Tik op de god of een monster.") {
  const ms = S.g.inSpel.filter(m => B.godkaarten[m.id].soort === "monster");
  if (!ms.length) return "god";
  return vraag({ soort: "doel", tekst });
}
async function kiesHeld(tekst, uitleg) {
  if (S.g.helden.length === 1) return 0;
  return vraag({ soort: "held", tekst, uitleg });
}

function kiesVernietigen(h, uitgesloten, def, effect) {
  const beschikbaar = k => !uitgesloten.includes(k.uid);
  const hand = h.hand.filter(beschikbaar);
  const afleg = effect.alleenHand ? [] : h.afleg.filter(beschikbaar);
  if (!hand.length && !afleg.length) return null;
  return vraag({ soort: "vernietig", tekst: `${def.naam}: kies een kaart`, uitleg: def.tekst, hand, afleg });
}

async function kiesKaartGevolgen(def, h, effecten, a, uitgesloten) {
  if (effecten.some(e => e.wie === "bondgenoot" && !NIEUWE_KEUZES.has(e.soort))) a.bondgenoot = await kiesHeld(`${def.naam}: welke held?`, kaartUitleg(def, h, a.optie));
  if (effecten.some(e => e.soort === "herstel" && e.keuze)) {
    const herstel = await kiesOptie(`${def.naam}: wat herstelt de held?`, ["1 Lichaam", "1 Geest"]);
    a.herstel = herstel === 1 ? "geest" : "lichaam";
  }
  const vernietig = effecten.find(e => e.soort === "vernietigKaart");
  if (vernietig) a.vernietig = await kiesVernietigen(h, uitgesloten, def, vernietig);
}

const NIEUWE_KEUZES = new Set(["stil", "versla", "monsterOnderop", "aflegVoorTrek", "vernietigVoorSchade", "bekijkBovenste", "klokKijk",
  "afstemAnder", "bezieling", "spreekUit", "gratisKoop", "aflegNaarHand", "herstelPerOpenPoort"]);
const geannuleerd = () => { throw new Error("geannuleerd"); };
const monstersInSpel = () => S.g.inSpel.filter(m => B.godkaarten[m.id].soort === "monster");

async function kiesMonster(tekst) {
  if (!monstersInSpel().length) { toast("Er is geen monster."); geannuleerd(); }
  while (true) {
    const d = await vraag({ soort: "doel", tekst });
    if (d !== "god") return d;
    toast("Kies een monster.");
  }
}

// Keuzes voor de effecten uit fase 3. Vult a aan; vraagt alleen wat nog niet bekend is.
async function kiesNieuweGevolgen(naam, i, effecten, a, uitgesloten = []) {
  const g = S.g, h = g.helden[i];
  for (const e of effecten || []) {
    if (!NIEUWE_KEUZES.has(e.soort)) continue;
    switch (e.soort) {
      case "stil": if (monstersInSpel().length && a.doel == null) a.doel = await kiesMonster(`${naam}: welk monster slaat over?`); break;
      case "versla": a.doel = await kiesMonster(`${naam}: welk monster (${e.max} of minder Leven)?`); break;
      case "monsterOnderop": a.doel = await kiesMonster(`${naam}: welk monster verdwijnt?`); break;
      case "aflegVoorTrek": {
        const hand = h.hand.filter(k => !uitgesloten.includes(k.uid));
        if (!hand.length) break;
        a.afleg = await vraag({ soort: "vernietig", tekst: `${naam}: welke kaart leg je af? (dan trekt een held 1 kaart)`, hand, afleg: [], overslaan: "Niets afleggen" });
        if (a.afleg != null && a.bondgenoot == null) a.bondgenoot = await kiesHeld(`${naam}: welke held trekt?`);
        break;
      }
      case "vernietigVoorSchade": {
        a.vernietigLijst = [];
        for (let n = 0; n < e.max; n++) {
          const hand = h.hand.filter(k => !uitgesloten.includes(k.uid) && !a.vernietigLijst.includes(k.uid));
          if (!hand.length) break;
          const uid = await vraag({ soort: "vernietig", tekst: `${naam}: vernietig een kaart (${e.per} schade per kaart, ${n + 1} van ${e.max})`, hand, afleg: [], overslaan: n ? "Klaar" : "Geen kaart" });
          if (uid == null) break;
          a.vernietigLijst.push(uid);
        }
        break;
      }
      case "bekijkBovenste": {
        const top = h.stapel[0] || h.afleg[0];
        if (!top) break;
        a.bovensteAfleggen = (await kiesOptie(`${naam}: bovenop je stapel ligt ${B.kaarten[top.id].naam}.`, ["Laten liggen", "Afleggen"])) === 1;
        break;
      }
      case "klokKijk": {
        if (!g.klok.stapel.length) break;
        a.klokOnderop = (await kiesOptie(`${naam}: de volgende klokslag is ${slagNaam(g, g.klok.stapel[0])}.`, ["Laten staan", "Achteraan in de klok"])) === 1;
        break;
      }
      case "afstemAnder": {
        if (a.bondgenoot == null) a.bondgenoot = await kiesHeld(`${naam}: van welke held stem je een poort af?`);
        const x = g.helden[a.bondgenoot];
        const dicht = x.kringen.map((k, j) => j).filter(j => !x.kringen[j].open && !x.kringen[j].kapot);
        if (dicht.length > 1) a.kring = dicht[await kiesOptie(`${naam}: welke poort?`, dicht.map(j => `Poort ${ROMEINS[j]} (nog ${x.kringen[j].nodig}×)`))];
        else a.kring = dicht[0];
        break;
      }
      case "bezieling": {
        if (a.bondgenoot == null) a.bondgenoot = await kiesHeld(e.weg ? `${naam}: van welke held haal je de Bezieling weg?` : `${naam}: welke held krijgt een Bezieling?`);
        const x = g.helden[a.bondgenoot];
        const poorten = x.kringen.map((k, j) => j).filter(j => !x.kringen[j].kapot && (e.weg ? x.kringen[j].bezield : !x.kringen[j].bezield));
        if (!poorten.length) { toast(e.weg ? "Die held heeft geen Bezieling." : "Alle poorten van die held zijn al bezield."); geannuleerd(); }
        a.kring = poorten.length > 1 ? poorten[await kiesOptie(`${naam}: welke poort?`, poorten.map(j => `Poort ${ROMEINS[j]}${x.kringen[j].open ? " (open)" : ""}`))] : poorten[0];
        break;
      }
      case "spreekUit": {
        let j = i;
        if (e.vanAnder) j = a.bondgenoot = a.bondgenoot ?? await kiesHeld(`${naam}: van welke held spreek je een spreuk uit?`);
        const x = g.helden[j];
        let kr = e.oudePoort ? x.kringen.findIndex(k => k.oud) : null;
        if (kr == null) {
          const kand = x.kringen.map((k, p) => p).filter(p => x.kringen[p].spreuk && (!e.dezeBeurt || x.kringen[p].dezeBeurt));
          if (!kand.length) { toast(e.dezeBeurt ? "Je hebt deze beurt nog geen spreuk voorbereid." : "Die held heeft geen voorbereide spreuk."); geannuleerd(); }
          kr = kand.length > 1 ? kand[await kiesOptie(`${naam}: welke spreuk?`, kand.map(p => `${B.kaarten[x.kringen[p].spreuk.id].naam} (poort ${ROMEINS[p]})`))] : kand[0];
          a.kring = kr;
        }
        const spreuk = x.kringen[kr]?.spreuk;
        if (!spreuk) { toast("Daar ligt geen spreuk."); geannuleerd(); }
        const sdef = B.kaarten[spreuk.id];
        if (heeftSchade(spreukEffecten(sdef, x))) a.doel = await kiesDoel(`${sdef.naam}: tik op de god of een monster.`);
        break;
      }
      case "gratisKoop": {
        const kand = g.markt.map((m, j) => j).filter(j => g.markt[j].over > 0 && B.kaarten[g.markt[j].id].kost <= e.max && (!e.alleen || B.kaarten[g.markt[j].id].soort === e.alleen));
        if (!kand.length) { toast("Er is niets geschikts in de markt."); geannuleerd(); }
        a.stapel = kand[await kiesOptie(`${naam}: welke kaart neem je?`, kand.map(j => `${B.kaarten[g.markt[j].id].naam} (${B.kaarten[g.markt[j].id].kost})${g.markt[j].leugen ? " · Leugen!" : ""}`))];
        break;
      }
      case "aflegNaarHand":
      case "herstelPerOpenPoort":
        if (a.bondgenoot == null) a.bondgenoot = await kiesHeld(`${naam}: welke held?`);
        break;
    }
  }
}

function kaartUitleg(def, h, optie) {
  return def.opties?.[optie]?.tekst || (def.occult && isVerlicht(h) && def.verlichtTekst) || def.tekst;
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
  await kiesKaartGevolgen(def, h, effecten || [], a, [uid]);
  if (heeftSchade(effecten)) a.doel = await kiesDoel(`${def.naam}: tik op de god of een monster.`);
  await kiesNieuweGevolgen(def.naam, i, effecten, a, [uid]);
  if ((effecten || []).some(e => e.soort === "afstemGratis")) {
    const dicht = h.kringen.map((x, j) => j).filter(j => !h.kringen[j].open && !h.kringen[j].kapot);
    if (dicht.length > 1) a.kring = await kiesOptie(`${def.naam}: welke poort stem je af?`, dicht.map(j => `Poort ${ROMEINS[j]} (nog ${h.kringen[j].nodig}×)`)).then(x => dicht[x]);
  }
  voer(a);
}

function spreukEffecten(def, h) {
  return def.occult && isVerlicht(h) && def.verlicht ? def.verlicht : def.effecten;
}

async function spreekUit(kr, doel) {
  const g = S.g, i = aanDeBeurt(g), h = g.helden[i];
  const def = B.kaarten[h.kringen[kr].spreuk.id];
  const effecten = spreukEffecten(def, h);
  const a = { type: "uitspreken", kring: kr };
  if (def.extra && h.moed >= (def.extra.kost?.moed || 0)) a.extra = (await kiesOptie(`${def.naam}`, ["Gewoon uitspreken", def.extra.tekst])) === 1;
  await kiesKaartGevolgen(def, h, effecten || [], a, []);
  if (heeftSchade(effecten) || (effecten || []).some(e => e.soort === "vernietigVoorSchade")) a.doel = doel ?? await kiesDoel(`${def.naam}: tik op de god of een monster.`);
  await kiesNieuweGevolgen(def.naam, i, effecten, a, [h.kringen[kr].spreuk.uid]);
  voer(a, { zonderVlucht: doel != null });
}

async function vermogen() {
  const g = S.g, i = aanDeBeurt(g), h = g.helden[i];
  const v = B.helden[h.id].vermogen;
  const a = { type: "vermogen" };
  if (!VRAAGT[h.id]) {
    if (v.opties) a.optie = await kiesOptie(v.naam, v.opties.map(o => o.tekst));
    const effecten = v.opties ? v.opties[a.optie].effecten : v.effecten;
    if (effecten.some(e => e.wie === "bondgenoot" && !NIEUWE_KEUZES.has(e.soort))) a.bondgenoot = await kiesHeld(`${v.naam}: welke held?`, v.tekst);
    if (heeftSchade(effecten)) a.doel = await kiesDoel(`${v.naam}: tik op de god of een monster.`);
    await kiesNieuweGevolgen(v.naam, i, effecten, a, []);
    voer(a);
    return;
  }
  for (const w of VRAAGT[h.id] || []) {
    if (w === "doel") a.doel = await kiesDoel(`${v.naam}: tik op de god of een monster.`);
    if (w === "bondgenoot") a.bondgenoot = await kiesHeld(`${v.naam}: welke held?`, v.tekst);
    if (w === "ezra") {
      a.optie = await kiesOptie(v.naam, ["Een held herstelt 4 Lichaam en 2 Geest", "Londen herstelt 4"]);
      if (a.optie === 0) a.bondgenoot = await kiesHeld(`${v.naam}: welke held?`, v.tekst);
    }
    if (w === "spreuk") {
      const lijst = [];
      g.helden.forEach((x, hj) => x.kringen.forEach((k, kr) => { if (k.spreuk) lijst.push({ hj, kr, naam: `${B.kaarten[k.spreuk.id].naam} (${B.helden[x.id].naam.split(" ").slice(-1)[0]}, poort ${ROMEINS[kr]})` }); }));
      if (!lijst.length) { toast("Er is geen voorbereide spreuk."); return; }
      const j = await kiesOptie(`${v.naam}: welke spreuk?`, lijst.map(x => x.naam));
      a.held = lijst[j].hj; a.kring = lijst[j].kr;
      const eigenaar = g.helden[a.held];
      const spreuk = eigenaar.kringen[a.kring].spreuk;
      const def = B.kaarten[spreuk.id];
      const effecten = spreukEffecten(def, eigenaar) || [];
      a.herhaling = {};
      await kiesKaartGevolgen(def, eigenaar, effecten, a, [spreuk.uid]);
      await kiesKaartGevolgen(def, eigenaar, effecten, a.herhaling, [spreuk.uid, a.vernietig]);
      if (heeftSchade(effecten)) {
        a.doel = await kiesDoel(`${def.naam}, eerste keer: tik op een doel.`);
        a.doel2 = await kiesDoel(`${def.naam}, tweede keer: tik op een doel.`);
      }
    }
  }
  voer(a);
}

function sleepRoute(bron) {
  const g = S.g, i = aanDeBeurt(g);
  if (i == null || S.vraag || S.verslag || S.menu || S.detail || S.wiki || S.stapel || S.aflegvolgorde) return null;
  const h = g.helden[i];
  if (bron.dataset.a === "hand") {
    const kaart = Number(bron.dataset.uid);
    const d = B.kaarten[h.hand.find(k => k.uid === kaart).id];
    const doelen = [...S.app.querySelectorAll(".sp-kringen [data-a=kring]")].filter(el => kanVoorbereiden(h.kringen[el.dataset.k], h, d));
    return {
      doelen,
      tekst: doelen.length ? `Sleep ${d.naam} naar een vrije Poort.` : "Er is geen vrije, open of afgestemde Poort.",
      laatLos: el => voer({ type: "voorbereiden", kaart, kring: Number(el.dataset.k) }, { zonderVlucht: true }),
    };
  }

  const kring = Number(bron.dataset.k);
  const doelen = [...S.app.querySelectorAll('.godvak, .inspel .g-monster[data-a="inspel"]')];
  return {
    doelen,
    tekst: "Laat los op de god of een monster.",
    laatLos: el => stil(spreekUit(kring, el.dataset.a === "god" ? "god" : Number(el.dataset.uid))),
  };
}

// ---------- Tikken ----------

function klik(e) {
  const el = e.target.closest("[data-a]");
  if (!el || el.disabled) return;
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
    if (v.soort === "vernietig" && a === "vernietig-keuze") return sluitVraag(+el.dataset.uid);
    if (v.soort === "vernietig" && a === "vernietig-overslaan") return sluitVraag(null);
    return;
  }

  if (a === "herstel-actie" && S.herstel.length) { herstelActie(); return; }
  if (a === "niets") return;
  if (["verslag-dicht", "detail-dicht", "stapel-sluit", "wiki-sluit", "afleg-annuleer"].includes(a)) { sluitLaag(); return; }
  if (S.verslag) {
    if (a === "verslag-kaart") {
      S.verslagKaart = el.dataset.kaart;
      S.verslag.opkomst = false;
      teken();
    }
    return;
  }
  if (a === "menu") { S.menu = !S.menu; teken(); return; }
  if (a === "naar-start") { naarStart(); return; }
  if (a === "doorgeven") { g.doorgeven = !g.doorgeven; bewaar(g); teken(); return; }
  if (a === "wiki") { S.wiki = true; teken(); return; }

  // Een vraag van de motor moet eerst worden beantwoord.
  if (g.keuze) {
    if (a === "keuze") { const w = el.dataset.w; voer({ type: "kies", waarde: w === "true" ? true : w === "false" ? false : +w }); }
    if (a === "afleg-kaart") { const u = +el.dataset.uid; S.afleg ??= []; S.afleg = S.afleg.includes(u) ? S.afleg.filter(x => x !== u) : [...S.afleg, u]; teken(); }
    if (a === "afleg-klaar") { const w = S.afleg || []; S.afleg = null; voer({ type: "kies", waarde: w }); }
    return;
  }

  switch (a) {
    case "geluid": zet("geluid", !instellingen.geluid); teken(); return;
    case "muziek": zet("muziek", !instellingen.muziek); if (instellingen.muziek) muziekVoor(B.goden[g.god.id].sfeer); teken(); return;
    case "detail":
    case "stapel-kaart": toonDetail(el); return;
    case "weer-kaart": {
      const w = B.weer[g.god.weer];
      S.detail = { titel: w.naam, tekst: `<img class="weer-detail" src="${art(w.art)}" alt=""><p>${esc(w.tekst)}</p>` };
      teken(); return;
    }
    case "stapel-open": S.stapel = el.dataset.id; teken(); return;
    case "voorbereide-kaart": toonVoorbereideSpreuk(+el.dataset.held, +el.dataset.k); return;
    case "bovenste-godkaart": {
      if (!g.zicht.god || !g.godStapel.length) return;
      const kaart = g.godStapel[0];
      S.detail = { titel: B.godkaarten[kaart.id].naam, html: godKaart(kaart), tekst: "Bovenste kaart van de godstapel." };
      teken(); return;
    }
    case "laatste-onheil": {
      const kaart = g.godAfleg.findLast(k => B.godkaarten[k.id].soort === "onheil");
      if (!kaart) return;
      S.detail = { titel: B.godkaarten[kaart.id].naam, html: godKaart(kaart), tekst: "Laatste Onheil." };
      teken(); return;
    }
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
      if (S.sel != null && kanVoorbereiden(k, h, B.kaarten[h.hand.find(x => x.uid === S.sel)?.id])) { voer({ type: "voorbereiden", kaart: S.sel, kring: kr }); return; }
      if (k.spreuk) { toonVoorbereideSpreuk(i, kr); return; }
      if (!k.open) {
        S.detail = {
          tekst: `<b>Poort ${ROMEINS[kr]}</b> is dicht. Nog ${k.nodig}× afstemmen (${k.kost} Ether per keer), of in één keer openen. Na het afstemmen mag er deze beurt een spreuk in.${k.bonus ? ` Open geeft hij +${k.bonus} schade.` : ""}`,
          knoppen: [{ tekst: `Afstemmen (${k.kost})`, a: "afstemmen", k: kr }, { tekst: `Openen (${openKost(k)})`, a: "openen", k: kr }],
        };
        teken(); return;
      }
      if (S.sel != null) toast("Deze poort is niet vrij.");
      return;
    }
    case "spreek-uit": S.detail = null; stil(spreekUit(+el.dataset.k)); return;
    case "afstemmen": S.detail = null; voer({ type: "afstemmen", kring: +el.dataset.k }); return;
    case "openen": S.detail = null; voer({ type: "openen", kring: +el.dataset.k }); return;
    case "verban": S.detail = null; voer({ type: "verban", kaart: +el.dataset.uid }); return;
    case "koop": S.detail = null; voer({ type: "koop", stapel: +el.dataset.j }); return;
    case "verstoor": S.detail = null; stil(verstoor(+el.dataset.uid)); return;
    case "markt": {
      const j = +el.dataset.j, s = g.markt[j], d = B.kaarten[s.id];
      const prijs = marktPrijs(g, h, s.id);
      const nodig = Math.max(0, prijs - h.ether);
      const eerstUitspreken = moetUitspreken(g, i);
      S.detail = {
        titel: d.naam,
        html: heldKaart(s.id, { over: s.over }),
        knoppen: s.over ? [{ tekst: `Koop (${prijs} Ether)`, a: "koop", j, disabled: nodig > 0 || eerstUitspreken }] : [],
        tekst: [!s.over ? "Deze stapel is op." : eerstUitspreken ? "Spreek eerst je verplichte spreuk uit." : nodig ? `Nog ${nodig} Ether nodig.` : "",
          s.leugen ? "<b>Op deze stapel ligt een Leugen.</b> Koop je hier, dan betaal je en krijg je een Leugen in plaats van de kaart. Daarna is de Leugen weg." : "",
          g.god.koers ? `De koers is +${g.god.koers}.` : "", h.korting ? `Je krijgt ${h.korting} korting op je volgende aankoop.` : ""].filter(Boolean).join(" "),
      };
      teken(); return;
    }
    case "inspel": {
      const m = g.inSpel.find(x => x.uid === +el.dataset.uid);
      const d = B.godkaarten[m.id];
      S.detail = { titel: d.naam, html: godKaart(m), knoppen: d.verstoren ? [{ tekst: `Verstoren (${verstoorPrijs(d.verstoren)})`, a: "verstoor", uid: m.uid }] : [] };
      teken(); return;
    }
    case "god": toonGod(); return;
    case "moed": voer({ type: "moed" }); return;
    case "roof": voer({ type: "roof" }); return;
    case "vermogen": stil(vermogen()); return;
    case "alles": {
      const lijst = kristallenZonderKeuze(h);
      if (!lijst.length) return;
      const ev = [];
      const voor = S.g;
      const bron = actieBron({ kaart: lijst[0].uid });
      for (const k of lijst) {
        if (!voer({ type: "speel", kaart: k.uid }, { bundel: ev }) || S.g.keuze || S.g.uitslag) break;
      }
      toonActie(voor, ev, { type: "kristallen" }, bron);
      return;
    }
    case "verder": {
      if (g.beurt.fase === "hoofd" && h.gespeeld.length > 1) {
        S.aflegvolgorde = h.gespeeld.map(k => k.uid);
        teken();
      } else voer({ type: "verder" });
      return;
    }
    case "afleg-verplaats": {
      const rij = S.aflegvolgorde, j = rij.indexOf(+el.dataset.uid), k = j + Number(el.dataset.w);
      [rij[j], rij[k]] = [rij[k], rij[j]];
      teken({ focus: `[data-a="afleg-verplaats"][data-uid="${el.dataset.uid}"]:not(:disabled)` });
      return;
    }
    case "afleg-bevestig": {
      const aflegvolgorde = S.aflegvolgorde;
      S.aflegvolgorde = null;
      voer({ type: "verder", aflegvolgorde });
      return;
    }
  }
}

async function verstoor(uid) {
  const g = S.g, i = aanDeBeurt(g), h = g.helden[i];
  const m = g.inSpel.find(x => x.uid === uid), v = B.godkaarten[m.id].verstoren;
  const a = { type: "verstoren", uid };
  if (v.kaarten) {
    if (h.hand.length < v.kaarten) { toast(`Je hebt ${v.kaarten} kaarten in je hand nodig.`); return; }
    a.kaarten = [];
    while (a.kaarten.length < v.kaarten) {
      const k = await vraag({ soort: "vernietig", tekst: `Verstoren: leg een kaart af (${a.kaarten.length + 1} van ${v.kaarten})`, hand: h.hand.filter(x => !a.kaarten.includes(x.uid)), afleg: [], overslaan: "Stop" });
      if (k == null) geannuleerd();
      a.kaarten.push(k);
    }
  }
  voer(a);
}

function kristallenZonderKeuze(h) {
  return h.hand.filter(k => {
    const d = B.kaarten[k.id];
    return d.soort === "kristal" && !d.opties && !heeftBondgenoot(d) && !d.effecten?.some(e => e.soort === "vernietigKaart" || NIEUWE_KEUZES.has(e.soort))
      && !vraagtVanEffecten(d.effecten).length;
  });
}

function toonDetail(el) {
  const g = S.g;
  if (el.dataset.held != null) {
    const h = g.helden[+el.dataset.held];
    const d = B.helden[h.id];
    S.detail = { titel: d.naam, tekst: `<div class="held-detail">${heldPortret(h.id, "groot")}<div><h3>${esc(d.naam)}</h3><p>${esc(d.kort)}</p>
      <p><b>${esc(d.vermogen.naam)}</b> (${d.vermogen.moed} Moed): ${esc(d.vermogen.tekst)}</p>
      <p>Lichaam ${h.lichaam}/${h.maxLichaam} · Geest ${h.geest}/${h.maxGeest}${isVerlicht(h) ? " · <b>Verlicht</b>" : ` · Verlicht bij ${verlichtGrens(h)} Geest`} · Moed ${h.moed}/${d.vermogen.moed}${h.bezweken ? " · <b>Bezweken</b>" : ""}</p>
      <p>${h.hand.length} kaarten in de hand</p></div></div>
      <div class="detail-kringen">${h.kringen.map((k, j) => kringHTML(k, j, +el.dataset.held, false)).join("")}</div>` };
  } else if (el.dataset.kaart) {
    const i = aanDeBeurt(g);
    S.detail = { titel: B.kaarten[el.dataset.kaart].naam, html: heldKaart(el.dataset.kaart, { verlicht: i != null && isVerlicht(g.helden[i]) }) };
  }
  teken();
}

function toonVoorbereideSpreuk(held, poort) {
  const g = S.g;
  const h = g.helden[held];
  const k = h.kringen[poort];
  const d = B.kaarten[k.spreuk.id];
  const magUitspreken = aanDeBeurt(g) === held && g.beurt.fase === "uitspreken";
  S.detail = {
    titel: d.naam,
    html: heldKaart(d.id, { verlicht: isVerlicht(h) }),
    tekst: magUitspreken ? "" : k.open ? "Deze spreuk mag je aan het begin van je volgende beurt uitspreken."
      : "Deze spreuk moet je aan het begin van je volgende beurt uitspreken.",
    knoppen: magUitspreken ? [{ tekst: "Spreek uit", a: "spreek-uit", k: poort }] : [],
  };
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
function toast(t, ms = 2600) {
  let el = document.querySelector(".toast");
  if (!el) { el = document.createElement("div"); el.className = "toast"; document.body.append(el); }
  el.textContent = t; el.classList.add("zicht");
  S.status.textContent = t;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("zicht"), ms);
}

// ---------- Tekenen ----------

function kringHTML(k, j, held, actief) {
  const g = S.g;
  const h = g.helden[held];
  const selDef = S.sel != null ? B.kaarten[h.hand.find(x => x.uid === S.sel)?.id] : null;
  const doelbaar = actief && S.sel != null && kanVoorbereiden(k, h, selDef);
  const uitspreekbaar = actief && k.spreuk && g.beurt?.fase === "uitspreken";
  const sleepbaar = uitspreekbaar && heeftSchade(spreukEffecten(B.kaarten[k.spreuk.id], h));
  const moet = k.spreuk && !k.open;
  const draai = k.open ? 0 : Math.max(0, 4 - k.nodig) * 90;
  const tag = actief || k.spreuk ? "button" : "div";
  const actie = actief ? `data-a="kring" data-k="${j}"` : k.spreuk
    ? `data-a="voorbereide-kaart" data-held="${held}" data-k="${j}"` : 'role="img"';
  return `<${tag} aria-label="Poort ${ROMEINS[j]}: ${k.kapot ? "gebroken" : k.open ? "open" : "dicht"}${!k.kapot && k.bonus ? ` · +${k.bonus} schade bij een open Poort` : ""}${k.spreuk ? ` · bekijk ${esc(B.kaarten[k.spreuk.id].naam)}` : ""}" class="kring${k.open ? " open" : ""}${k.kapot ? " kapot" : ""}${k.afgestemd && !k.open ? " afgestemd" : ""}${doelbaar ? " doelbaar" : ""}${uitspreekbaar ? " uitspreekbaar" : ""}${moet ? " moet" : ""}" ${actie} ${sleepbaar ? "data-sleep-bron" : ""}>
    <span class="k-schijf" style="--draai:${draai}deg"></span><span class="k-krijt"></span>
    <span class="k-nr">${ROMEINS[j]}</span>
    ${k.kapot ? `<span class="k-info">gebroken</span>` : k.open ? `<span class="k-info">open</span>` : `<span class="k-info">${k.nodig}× ${k.kost} · open ${openKost(k)}</span>`}
    ${poortKenmerk(k)}
    ${k.spreuk ? `<span class="kr-spreuk">${heldKaart(k.spreuk.id, { klein: true, verlicht: isVerlicht(h) })}<span class="poort-info" aria-hidden="true">i</span></span>` : ""}
  </${tag}>`;
}

// Bijzondere poorten (fase 3): een klein label boven de poort.
function poortKenmerk(k) {
  const l = [];
  if (k.oud) l.push(`Oude poort${k.tekens ? ` · ${k.tekens} Teken${k.tekens > 1 ? "s" : ""}` : ""}`);
  if (k.soort === "wacht") l.push("Wachtpoort · Londen +1");
  if (k.soort === "hemel") l.push("Hemelpoort");
  if (k.bezield) l.push("Bezield · +1 Moed");
  const bonus = k.bonus && !k.kapot ? `<span class="k-bonus${k.open ? "" : " wacht"}" aria-hidden="true">+${k.bonus}</span>` : "";
  const kenmerk = l.length ? `<span class="k-kenmerk${k.bezield ? " bezield" : ""}">${l.map(esc).join("<br>")}</span>` : "";
  return bonus || kenmerk ? `<span class="k-boven">${bonus}${kenmerk}</span>` : "";
}

function heldPictogram(h, j) {
  return `<button class="heldpictogram" data-a="detail" data-held="${j}" aria-label="Bekijk ${esc(B.helden[h.id].naam)}">${heldPortret(h.id)}</button>`;
}

function slagNaam(g, slag) {
  if (slag === "god+") return `${B.goden[g.god.id].naam} (extra slag)`;
  if (slag === "god") return B.goden[g.god.id].naam;
  if (slag === "joker") return "Vrije slag";
  return naamHeld(g, slag);
}

function slagHTML(g, slag, vers = false) {
  const titel = esc(slagNaam(g, slag));
  const extra = vers ? " vers" : "";
  if (slag === "joker") return `<i class="slag joker${extra}" role="img" aria-label="${titel}" title="${titel}">?</i>`;
  const isGod = slag === "god" || slag === "god+";
  const beeld = isGod ? B.goden[g.god.id].art : B.helden[g.helden[slag].id].art;
  return `<i class="slag${isGod ? " god" : ""}${slag === "god+" ? " extra" : ""}${extra}" role="img" aria-label="${titel}" title="${titel}" style="background-image:url('${art(beeld)}')"></i>`;
}

function klokHTML(g, onthuld) {
  const vooruit = g.zicht.klok ? g.klok.stapel.slice(0, g.zicht.klok) : [];
  return `<div class="klok" role="group" aria-label="Klokslagen">
    ${g.klok.afleg.map((s, j) => slagHTML(g, s, j >= g.klok.afleg.length - onthuld)).join("")}
    ${vooruit.map(s => `<span class="vooruit">${slagHTML(g, s)}</span>`).join("")}
    ${Array.from({ length: g.klok.stapel.length - vooruit.length }, () => `<i class="slag dicht" aria-hidden="true"></i>`).join("")}
  </div>`;
}

function godExtra(g) {
  const x = [];
  if (g.god.id === "vathrun") x.push(`<span class="teken getij" title="Getij"><i class="fiche" style="background-image:url('${art("fiches/getij.jpg")}')"></i>Getij ${g.god.getij}/${g.god.vloedBij}</span>`);
  if (g.god.id === "ysmara") x.push(`<span class="teken" title="Doornwichten">Wichten ${g.inSpel.filter(m => m.id === "doornwicht").length}/${g.god.wichtenVerlies}</span>`);
  if (g.god.id === "morghast") x.push(`<span class="teken" title="Knekelput">Knekelput ${g.god.knekelput.length}</span>`);
  if (g.god.id === "nebet-ankhu") x.push(`<span class="teken" title="Vloeken over">Vloeken ${g.god.vloeken.length}</span>`);
  if (g.god.id === "ommeth") x.push(`<span class="teken" title="Kudde: schade aan Ommeth haalt eerst Kudde weg">Kudde ${g.god.kudde}</span>`);
  if (g.god.id === "karathos") {
    const i = aanDeBeurt(g), h = i != null ? g.helden[i] : null;
    x.push(`<span class="teken${g.god.splinters >= 5 ? " gevaar" : ""}" title="Bij 7 Splinters verliezen jullie">Splinters ${g.god.splinters}/7</span>`);
    if (h && g.god.splinters > 0) x.push(`<button class="knop klein" data-a="roof" ${h.ether >= g.god.roofPrijs ? "" : "disabled"}>Splinter roven (${g.god.roofPrijs})</button>`);
  }
  if (g.god.id === "ulvereth" && g.god.weer) {
    const w = B.weer[g.god.weer];
    x.push(`<button class="teken weer-teken${w.hard ? " gevaar" : ""}" data-a="weer-kaart" aria-label="Bekijk weerkaart ${esc(w.naam)}">
      <img src="${art(w.art)}" alt="">Weer: ${esc(w.naam)}</button>`);
  }
  if (g.god.id === "sirrhae") x.push(`<span class="teken" title="Charisma-helden zijn immuun">Betovering: niet voor Charisma</span>`);
  if (g.god.id === "ouroch") x.push(`<span class="teken" title="Extra slagen voor de god in de klok">Dertiende slag ${g.god.extraSlagen}/${g.god.maxSlagen}</span>`);
  if (g.god.id === "yth-nemora") x.push(`<span class="teken" title="Stapels met een Leugen bovenop">Leugens ${g.markt.filter(m => m.leugen).length}</span>`);
  if (g.god.id === "gul-marrach") x.push(`<span class="teken${g.god.koers >= 2 ? " gevaar" : ""}" title="Alles in de markt kost dit extra">Koers +${g.god.koers}</span>`);
  return x.join("");
}

function handKnop(k, h, speelbaar) {
  const d = B.kaarten[k.id];
  const gekozen = S.sel === k.uid;
  const werkwoord = d.soort === "spreuk" ? "Bereid voor" : d.soort === "waanzin" ? "Bekijk" : "Speel";
  return `<div class="hand-item">
    <button class="handkaart${gekozen ? " gekozen" : ""}" data-a="hand" data-uid="${k.uid}" aria-label="${werkwoord}: ${esc(d.naam)}"
      ${d.soort === "spreuk" ? `aria-pressed="${gekozen}" ${speelbaar ? "data-sleep-bron" : ""}` : ""} ${speelbaar ? "" : "disabled"}>${kaartTegel(d, { compact: true, hand: true, verlicht: isVerlicht(h) })}</button>
    <button class="kaart-info" data-a="detail" data-uid="${k.uid}" data-kaart="${k.id}" aria-label="Bekijk kaart ${esc(d.naam)}">i</button>
  </div>`;
}

function teken({ onthuld = 0, wisselt = false, focus, nieuweFocus = false } = {}) {
  S.stopSlepen();
  const g = S.g;
  const i = aanDeBeurt(g);
  if (i != null) S.laatsteHeld = i;
  const toon = i ?? S.laatsteHeld ?? g.beurt?.held ?? 0;
  // Uitleg zodra een held Verlicht raakt (één keer per held per potje-sessie).
  S.verlichtGezien ??= new Set();
  for (const h of g.helden) {
    if (isVerlicht(h) && !S.verlichtGezien.has(h.id)) {
      S.verlichtGezien.add(h.id);
      setTimeout(() => toast(`☾ ${B.helden[h.id].naam} is Verlicht (Geest ${verlichtGrens(h)} of minder). Occulte kaarten gebruiken nu hun onderste ☾-regel.`, 6000), 400);
    } else if (!isVerlicht(h)) S.verlichtGezien.delete(h.id);
  }
  const h = g.helden[toon];
  const hd = B.helden[h.id];
  const actief = i != null && !S.verslag;
  const gd = B.goden[g.god.id];
  const v = S.vraag;
  const doelModus = v?.soort === "doel";
  const ether = h.ether + h.kringEther;
  const fase = g.beurt?.fase;
  const moet = actief && fase === "uitspreken" && moetUitspreken(g, toon);
  const magHoofd = actief && !moet;
  const selectie = h.hand.find(k => k.uid === S.sel);
  const laag = spelLaag(g, v);
  const buitenDoel = doelModus ? "inert" : "";
  const bovenste = g.godStapel[0] && B.godkaarten[g.godStapel[0].id];
  const gezien = g.zicht.god && bovenste;
  const onheil = g.godAfleg.findLast(k => B.godkaarten[k.id].soort === "onheil");

  vervangScherm(S.app, `<div class="spel${doelModus ? " doelmodus" : ""}${isVerlicht(h) ? " held-verlicht" : ""}">
    <div class="achtergrond spel-mist" style="background-image:url('${art("scherm/groene-mist.jpg")}')"></div>
    <header class="balk" ${buitenDoel}>
      <button class="knop klein stil" data-a="menu">Menu</button>
      ${herstelKnop()}
      ${klokHTML(g, onthuld)}
      <span class="teken londen"><i class="fiche" style="background-image:url('${art("fiches/londen.jpg")}')"></i>Londen <b>${g.londen.leven}</b>/${g.londen.max}</span>
      ${godExtra(g)}
      <span class="ronde muted">Beurt ${g.beurt?.nr || 0}</span>
      <button class="knop klein stil" data-a="wiki">Handleiding</button>
    </header>

    <aside class="helden" aria-label="Andere helden" data-scroll="helden" ${buitenDoel}>${g.helden.map((x, j) => j === toon ? "" : heldPictogram(x, j)).join("")}</aside>

    <main class="veld">
      <button class="godvak${doelModus ? " doel" : ""}" data-a="god" aria-label="${doelModus ? "Richt op " : "Bekijk "}${esc(gd.naam)}, ${g.god.leven} van ${g.god.max} Leven">
        <span class="god-art${gd.id === "morghast" ? " god-scheur" : ""}" style="background-image:url('${art(gd.id === "morghast" ? gd.veld : gd.art)}')"></span>
        <span class="god-naam">${esc(gd.naam)}</span>
        <span class="god-leven">${g.god.leven}<small>/${g.god.max}</small></span>
        <span class="god-balk"><i style="--leven:${g.god.leven / g.god.max}"></i></span>
      </button>
      <div class="godstapel" aria-label="Godstapel">
        ${gezien ? `<button class="stapelkaart onthulde-kaart" data-a="bovenste-godkaart" ${doelModus ? "disabled" : ""}
          aria-label="Lees de bovenste kaart van de godstapel: ${esc(bovenste.naam)}"><span class="onthulde-kunst" style="background-image:url('${art(bovenste.art)}')"></span><b>${esc(bovenste.naam)}</b><small>Lees kaart</small></button>`
          : `<div class="stapelkaart"><b>${g.godStapel.length}</b><small>Laag ${bovenste?.laag ?? "–"}</small></div>`}
        <span>Godstapel${gezien ? ` · ${g.godStapel.length}` : ""}</span>
      </div>
      ${g.inSpel.length || onheil ? `<section class="dreigingen" aria-label="Godkaarten in het veld">
        <div class="inspel" data-scroll="dreigingen">${g.inSpel.map(m => {
          const isDoel = B.godkaarten[m.id].soort === "monster";
          return godKaart(m, {
            data: `data-a="inspel" data-uid="${m.uid}" ${doelModus && !isDoel ? "disabled" : ""}`,
            extraKlasse: doelModus && isDoel ? "doel" : "",
            compact: true,
            bordMonster: isDoel,
          });
        }).join("")}${onheil ? godKaart(onheil, {
          data: `data-a="laatste-onheil" aria-label="Laatste Onheil: ${esc(B.godkaarten[onheil.id].naam)}" ${doelModus ? "disabled" : ""}`,
          compact: true,
        }) : ""}</div>
      </section>` : ""}
    </main>

    <aside class="markt" aria-label="Markt" ${buitenDoel}>
      <div class="markt-items" data-scroll="markt">${g.markt.map((s, j) => {
        const d = B.kaarten[s.id];
        const prijs = marktPrijs(g, h, s.id);
        return `<button class="mstapel${s.over ? "" : " leeg"}${s.leugen ? " leugen" : ""}${magHoofd && s.over && prijs <= h.ether ? " betaalbaar" : ""}" data-a="markt" data-j="${j}"
          aria-label="${esc(d.naam)}, ${prijs} Ether, ${s.over} over${s.leugen ? ", met een Leugen bovenop" : ""}">
          ${kaartTegel(d, { over: s.over, compact: true, prijs })}${s.leugen ? `<span class="leugen-label">Leugen</span>` : ""}
        </button>`;
      }).join("")}</div>
    </aside>

    <section class="speler${actief ? "" : " wacht"}" aria-label="Actieve held" ${buitenDoel}>
      <div class="sp-links"><div class="sp-held">
        <button class="sp-portret" id="actieve-held" data-a="detail" data-held="${toon}" aria-label="Bekijk ${esc(hd.naam)}" ${actief ? 'aria-current="true"' : ""}>${heldPortret(h.id)}</button>
        <div class="sp-info">
          <div class="sp-naam${wisselt || onthuld ? " beurt-nieuw" : ""}" tabindex="-1">
            <span class="beurt-label">${actief ? "Aan de beurt" : "Laatste held"}</span>
            <span>${esc(hd.naam)}</span>${h.bezweken ? ` <span class="label rood">bezweken</span>` : ""}${isVerlicht(h) ? ` <span class="label violet">verlicht</span>` : ""}
          </div>
          <div class="sp-stats"><span class="lichaam" aria-label="Lichaam ${h.lichaam} van ${h.maxLichaam}">${h.lichaam}/${h.maxLichaam}</span><span class="geest" aria-label="Geest ${h.geest} van ${h.maxGeest}">${h.geest}/${h.maxGeest}</span></div>
          <div class="sp-moed"><span role="img" aria-label="Moed ${h.moed} van ${hd.vermogen.moed}">${pips(h.moed, hd.vermogen.moed, "moed")}</span>
            ${actief && !moedVol(g, toon) ? `<button class="knop klein" data-a="moed" ${magHoofd && h.ether >= 2 ? "" : "disabled"} aria-label="Koop 1 Moed voor 2 Ether">Moed +1 · 2 Ether</button>` : ""}
            ${actief && moedVol(g, toon) && hd.vermogen.wanneer === "hoofd" ? `<button class="knop klein goud" data-a="vermogen" ${magHoofd ? "" : "disabled"}>${esc(hd.vermogen.naam)}</button>` : ""}
            ${moedVol(g, toon) && hd.vermogen.wanneer !== "hoofd" ? `<span class="label goud">${esc(hd.vermogen.naam)} klaar</span>` : ""}
          </div>
        </div>
      </div></div>
      <div class="poorten-vak">
      ${actief && (selectie || fase === "uitspreken") ? `<p class="kring-instructie" role="status">${selectie
        ? `Kies een poort voor ${esc(B.kaarten[selectie.id].naam)}.`
        : moet ? "Spreek je verplichte spreuk uit." : "Tik op een spreuk om die te lezen of sleep haar naar een doel."}</p>` : ""}
      <div class="sp-kringen">${h.kringen.map((k, j) => kringHTML(k, j, toon, actief)).join("")}</div></div>

      <div class="sp-handvak" aria-label="Handkaarten">
        <div class="sp-handrij">${stapelKnop(h, "stapel")}
          <div class="sp-hand" data-scroll="hand">${h.hand.map(k => handKnop(k, h, magHoofd)).join("") || `<div class="leeg muted">Geen kaarten in de hand.</div>`}</div>
          ${stapelKnop(h, "afleg")}</div>
        ${h.gespeeld.length ? `<div class="gespeeld" data-scroll="gespeeld"><span>Gespeeld</span>${h.gespeeld.map(k => `
          <button class="gespeeld-kaart" data-a="detail" data-uid="${k.uid}" data-kaart="${k.id}" aria-label="Bekijk ${esc(B.kaarten[k.id].naam)}">
            <img src="${art(B.kaarten[k.id].art)}" alt="" decoding="async">
          </button>`).join("")}</div>` : ""}
      </div>
      <div class="sp-acties">
        <div class="ether" title="Ether"><i class="fiche groot" style="background-image:url('${art("fiches/ether.jpg")}')"></i><b>${ether}</b><small>Ether${h.kringEther ? `<span>${h.kringEther} voor poorten</span>` : ""}</small></div>
        ${actief ? `<button class="knop klein stil" data-a="alles" ${magHoofd && kristallenZonderKeuze(h).length ? "" : "disabled"}>Speel kristallen</button>
          <button class="knop" data-a="verder" ${moet ? "disabled" : ""}>${fase === "uitspreken" ? "Naar hoofdfase" : "Einde beurt"}</button>` : ""}
      </div>
    </section>
    ${laag}
  </div>`, { focus, herstelScroll: !wisselt, nieuweFocus });
  if (S.wiki) koppelWiki(S.app);
}

function herstelKnop() {
  return `<button class="knop klein stil herstel-knop" data-a="herstel-actie" ${S.herstel.length ? "" : "disabled"}><span aria-hidden="true">↶</span> Herstel actie</button>`;
}

function spelLaag(g, v) {
  if (S.wiki) return `<div class="laag"><div class="modaal paneel wikivenster" role="dialog" aria-modal="true" aria-labelledby="wiki-titel" data-venster="wiki">${wikiHTML("wiki-sluit", "Terug naar het spel")}</div></div>`;
  if (S.verslagKaart) return detailHTML({ titel: B.godkaarten[S.verslagKaart].naam, html: godKaart({ id: S.verslagKaart }) }, true);
  if (S.verslag) return verslagHTML(S.verslag);
  if (v) return vraagHTML(v);
  if (S.detail) return detailHTML();
  const h = g.helden[aanDeBeurt(g) ?? S.laatsteHeld ?? 0];
  if (S.stapel) return stapelHTML(h, S.stapel);
  if (S.aflegvolgorde) return aflegvolgordeHTML(h, S.aflegvolgorde);
  if (S.menu) return menuHTML();
  if (g.keuze) return keuzeHTML(g);
  return "";
}

function menuHTML() {
  return `<div class="laag" data-a="menu"><div class="modaal paneel" data-a="niets" role="dialog" aria-modal="true" aria-labelledby="venstertitel" data-venster="menu">
    <h2 id="venstertitel">Menu</h2>
    <button class="knop stil" data-a="geluid" aria-pressed="${!!instellingen.geluid}">Geluid ${instellingen.geluid ? "aan" : "uit"}</button>
    <button class="knop stil" data-a="muziek" aria-pressed="${!!instellingen.muziek}">Muziek ${instellingen.muziek ? "aan" : "uit"}</button>
    ${S.g.helden.length > 1 ? `<button class="knop stil" data-a="doorgeven" aria-pressed="${!!S.g.doorgeven}">iPad doorgeven ${S.g.doorgeven ? "aan" : "uit"}</button>` : ""}
    <button class="knop stil" data-a="naar-start">Naar het startscherm<small>Je potje wordt bewaard</small></button>
    <button class="knop" data-a="menu" data-startfocus>Verder spelen</button>
  </div></div>`;
}

function vraagHTML(v) {
  if (v.soort === "doel") return `<div class="vraagbalk paneel"><span role="status">${esc(v.tekst)}</span><button class="knop klein stil" data-a="annuleer">Annuleer</button></div>`;
  const g = S.g;
  let inhoud = "";
  if (v.soort === "held") inhoud = `<div class="keuzeknoppen helden-keuze">${g.helden.map((x, j) => heldKnop(x, j, "vraagheld")).join("")}</div>`;
  if (v.soort === "vernietig") inhoud = `<div class="vernietig-lijst">${[["Hand", v.hand], ["Aflegstapel", v.afleg]].filter(([, kaarten]) => kaarten.length)
    .map(([titel, kaarten]) => `<section><h4>${titel}</h4><div class="keuzeknoppen">${kaarten.map(k =>
      `<button class="knop stil" data-a="vernietig-keuze" data-uid="${k.uid}" aria-label="Vernietig ${esc(B.kaarten[k.id].naam)} uit ${titel.toLowerCase()}">${esc(B.kaarten[k.id].naam)}</button>`).join("")}</div></section>`).join("")}</div>
    <button class="knop" data-a="vernietig-overslaan">${esc(v.overslaan || "Sla over")}</button>`;
  if (v.soort === "optie") inhoud = `<div class="keuzeknoppen">${v.opties.map((t, j) => `<button class="knop" data-a="vraagoptie" data-j="${j}">${esc(t)}</button>`).join("")}</div>`;
  return `<div class="laag"><div class="modaal paneel" role="dialog" aria-modal="true" aria-labelledby="venstertitel" data-venster="vraag-${v.soort}">
    <h3 id="venstertitel" tabindex="-1" data-startfocus>${esc(v.tekst)}</h3>${v.uitleg ? `<p class="keuze-uitleg">${esc(v.uitleg)}</p>` : ""}${inhoud}<button class="knop stil" data-a="annuleer">Annuleer</button></div></div>`;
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
    inhoud = `<div class="keuzeknoppen">${k.opties.map(j => `<button class="knop" data-a="keuze" data-w="${j}">Poort ${ROMEINS[j]}${h.kringen[j].open ? " (open)" : ""}${h.kringen[j].spreuk ? ` met ${esc(B.kaarten[h.kringen[j].spreuk.id].naam)}` : ""}</button>`).join("")}</div>`;
  }
  if (k.soort === "afleggen") {
    const h = g.helden[k.held];
    const sel = S.afleg || [];
    inhoud = `<div class="afleg-hand">${h.hand.map(c => `<button class="handkaart${sel.includes(c.uid) ? " gekozen" : ""}" data-a="afleg-kaart" data-uid="${c.uid}">${heldKaart(c.id)}</button>`).join("")}</div>
      <button class="knop" data-a="afleg-klaar" ${sel.length === k.n ? "" : "disabled"}>Afleggen (${sel.length}/${k.n})</button>`;
  }
  return `<div class="laag${S.klokVerslag ? " klok-keuze" : ""}"><div class="modaal paneel keuze" role="dialog" aria-modal="true" aria-labelledby="venstertitel" data-venster="keuze">
    <h3 id="venstertitel" tabindex="-1" data-startfocus>${esc(k.tekst)}</h3>${k.uitleg ? `<p class="keuze-uitleg">${esc(k.uitleg)}</p>` : ""}${inhoud}
    <button class="knop stil" data-a="wiki">Handleiding</button>
    ${S.herstel.length ? herstelKnop() : ""}</div></div>`;
}

function detailHTML(d = S.detail, bijVerslag = false) {
  return `<div class="laag" data-a="detail-dicht"><div class="modaal paneel detail" data-a="niets" role="dialog" aria-modal="true" aria-label="${esc(d.titel || "Details")}" data-venster="${bijVerslag ? "verslag-kaart" : "detail"}">
    ${d.html ? `<div class="detail-kaart">${d.html}</div>` : ""}${d.tekst ? `<div class="detail-tekst">${d.tekst}</div>` : ""}
    <div class="keuzeknoppen">${(d.knoppen || []).map(b => `<button class="knop goud" data-a="${b.a}" ${b.disabled ? "disabled" : ""} ${b.j != null ? `data-j="${b.j}"` : ""} ${b.uid != null ? `data-uid="${b.uid}"` : ""} ${b.k != null ? `data-k="${b.k}"` : ""}>${esc(b.tekst)}</button>`).join("")}
    <button class="knop stil" data-a="detail-dicht" data-startfocus>${bijVerslag ? "Terug naar verslag" : S.stapel ? "Terug naar stapel" : "Sluiten"}</button></div>
  </div></div>`;
}

function klokGevolgenHTML(g, gevolgen) {
  return `<section class="klok-gevolgen" aria-label="Gevolgen per held">${g.helden.map((h, j) => `
    <article class="klok-held">
      ${heldPortret(h.id)}
      <div><h3>${esc(naamHeld(g, j))}</h3>
        <p class="klok-held-stand"><span class="lichaam">Lichaam ${h.lichaam}/${h.maxLichaam}</span> <span class="geest">Geest ${h.geest}/${h.maxGeest}</span></p>
        ${gevolgen[j].length ? `<ul>${gevolgen[j].map(tekst => `<li>${esc(tekst)}</li>`).join("")}</ul>` : '<p class="muted">Geen gevolgen</p>'}
      </div>
    </article>`).join("")}</section>`;
}

function verslagHTML(v) {
  const g = S.g;
  const slagen = (v.slagen || []).map(s => `<li>${slagHTML(g, s, true)}<small>${esc(slagNaam(g, s))}</small></li>`).join("");
  const naam = v.held == null ? "" : esc(naamHeld(g, v.held));
  const verder = v.einde ? "Naar het startscherm" : v.geefDoor ? "Ik ben er klaar voor" : "Verder";
  return `<div class="laag verslag${v.klok ? " klok-moment" : ""}${v.opkomst ? " klok-opkomst" : ""}">
    <div class="modaal paneel" role="dialog" aria-modal="true" aria-labelledby="venstertitel" data-venster="verslag">
      ${v.art ? `<div class="verslag-beeld" style="background-image:url('${art(v.art)}')"></div>` : ""}
      <h2 id="venstertitel">${esc(v.titel)}</h2>
      ${slagen ? `<ol class="klok-uitkomsten" aria-label="Klokslagen">${slagen}</ol>` : ""}
      ${v.kaarten?.length ? `<div class="getrokken" aria-label="Getrokken godkaarten">${v.kaarten.map(id => godKaart({ id }, { klein: true, compact: true, data: `data-a="verslag-kaart" data-kaart="${id}" aria-label="Lees ${esc(B.godkaarten[id].naam)}"` })).join("")}</div>` : ""}
      ${v.londen ? `<p class="klok-londen">Londen <b>${v.londen} Leven</b></p>` : ""}
      ${v.gevolgen ? klokGevolgenHTML(g, v.gevolgen) : ""}
      ${v.tekst || ""}
      <div class="verslag-voet">
        ${naam ? `<div class="volgende">${heldPortret(g.helden[v.held].id)}<p>${v.geefDoor ? `Geef de iPad door aan <b>${naam}</b>.` : `<b>${naam}</b> is aan de beurt.`}</p></div>` : ""}
        <button class="knop goud" data-a="verslag-dicht" data-startfocus>${verder}</button>
        ${v.einde && S.herstel.length ? herstelKnop() : ""}
      </div>
    </div></div>`;
}
