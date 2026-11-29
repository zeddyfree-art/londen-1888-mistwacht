// Geluid en muziek. Alles staat in art/geluid/. Uit te zetten in het menu (onthouden per apparaat).

const opslag = {
  lees(k, std) { try { const v = localStorage.getItem(k); return v == null ? std : JSON.parse(v); } catch { return std; } },
  schrijf(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* geen opslag: dan maar niet */ } },
};

export const instellingen = {
  geluid: opslag.lees("mistwacht-geluid", true),
  muziek: opslag.lees("mistwacht-muziek", true),
};
export function zet(k, v) { instellingen[k] = v; opslag.schrijf(`mistwacht-${k}`, v); if (k === "muziek") v ? hervat() : stopMuziek(); }

const cache = {};
export function speel(naam, volume = 0.6) {
  if (!instellingen.geluid) return;
  try {
    const a = (cache[naam] ??= new Audio(`art/geluid/${naam}.mp3`)).cloneNode();
    a.volume = volume;
    a.play().catch(() => {});
  } catch { /* geen geluid */ }
}

let muziek = null, huidig = null;
export function muziekVoor(naam) {
  huidig = naam;
  if (!instellingen.muziek) return;
  if (muziek && muziek.dataset.naam === naam) return;
  stopMuziek();
  try {
    muziek = new Audio(`art/geluid/${naam}.mp3`);
    muziek.dataset.naam = naam;
    muziek.loop = true;
    muziek.volume = 0.28;
    muziek.play().catch(() => {});
  } catch { muziek = null; }
}
function hervat() { if (huidig) muziekVoor(huidig); }
export function stopMuziek() { if (muziek) { muziek.pause(); muziek = null; } }

// Geluid bij de gebeurtenissen van de motor.
export function geluidBij(ev) {
  const t = new Set(ev.map(e => e.t));
  if (t.has("klokslag")) speel("big-ben", 0.72);
  if (t.has("einde")) { speel(ev.find(e => e.t === "einde").uitslag === "winst" ? "winst" : "verlies", 0.8); return; }
  if (t.has("vloed") || t.has("bezweken")) speel("ramp");
  else if (t.has("roert")) speel("onheil");
  else if (t.has("godkaart") && !t.has("klokslag")) speel("slag");
  if (t.has("dood")) speel("dood");
  else if (t.has("monster") || t.has("god")) speel("treffer");
  else if (t.has("schild")) speel("blok");
  if (t.has("uitspreken")) speel("spreuk", 0.5);
  if (t.has("koop")) speel("schat", 0.5);
  if (t.has("verlicht")) speel("verlicht");
  if (t.has("speel") || t.has("voorbereiden")) speel("kaart", 0.45);
}
