// Al het toeval van het spel. De stand van de generator zit in g.rng, zodat een potje
// met hetzelfde zaadje altijd hetzelfde verloopt (handig voor de testbot en voor bugs).

export function willekeurig(g) {
  g.rng = (g.rng + 0x6d2b79f5) | 0;
  let t = g.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function schud(g, lijst) {
  const a = [...lijst];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(willekeurig(g) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pak(g, lijst) {
  return lijst[Math.floor(willekeurig(g) * lijst.length)];
}
