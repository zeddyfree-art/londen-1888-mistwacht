// Alle spelgegevens uit data/. In de browser laadt main.js de bestanden, in node de tools.
// Daarna geeft zetData() alles aan de motor.

export const B = {
  kaarten: {}, helden: {}, goden: {}, godkaarten: {}, standen: {},
  gewoon: [], eigen: {}, doornwicht: null, weer: {}, godstapel: null, klokslagen: null,
  lijstHelden: [], lijstGoden: [], lijstMarkt: [], lijstStanden: [],
};

export const BESTANDEN = ["kaarten", "helden", "goden", "godkaarten", "standen"];

export function zetData(d) {
  B.kaarten = Object.fromEntries(d.kaarten.kaarten.map(k => [k.id, k]));
  B.lijstHelden = d.helden.helden;
  B.helden = Object.fromEntries(B.lijstHelden.map(h => [h.id, h]));
  B.lijstGoden = d.goden.goden;
  B.goden = Object.fromEntries(B.lijstGoden.map(x => [x.id, x]));
  B.gewoon = d.godkaarten.gewoon;
  B.eigen = d.godkaarten.eigen;
  B.doornwicht = d.godkaarten.doornwicht;
  B.weer = Object.fromEntries((d.goden.weer || []).map(w => [w.id, w]));
  B.godkaarten = {};
  for (const k of B.gewoon) B.godkaarten[k.id] = k;
  for (const lijst of Object.values(B.eigen)) for (const k of lijst) B.godkaarten[k.id] = k;
  B.godkaarten[B.doornwicht.id] = B.doornwicht;
  B.lijstStanden = d.standen.standen;
  B.standen = Object.fromEntries(B.lijstStanden.map(s => [s.id, s]));
  B.godstapel = d.standen.godstapel;
  B.klokslagen = d.standen.klokslagen;
  B.lijstMarkt = d.kaarten.kaarten.filter(k => k.groep === "markt");
}

export async function laadInBrowser(basis = "data/") {
  const d = {};
  await Promise.all(BESTANDEN.map(async n => { d[n] = await (await fetch(`${basis}${n}.json`)).json(); }));
  zetData(d);
  return d;
}
