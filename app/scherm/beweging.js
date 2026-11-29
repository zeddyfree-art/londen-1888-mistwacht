// Korte feedback bij spelgebeurtenissen. De actie zelf heeft al plaatsgevonden.
const minderBeweging = matchMedia("(prefers-reduced-motion: reduce)");

export function kaartPositie(el) {
  if (!el || minderBeweging.matches) return null;
  const beeld = el.querySelector(".k-art, .mt-beeld img");
  if (!beeld) return null;
  const afbeelding = beeld instanceof HTMLImageElement ? `url("${beeld.currentSrc || beeld.src}")` : getComputedStyle(beeld).backgroundImage;
  return { rect: beeld.getBoundingClientRect(), beeld: afbeelding };
}

export function beweegKaart(bron, doel) {
  if (!bron || !doel || minderBeweging.matches) return;
  const eind = doel.getBoundingClientRect();
  if (!eind.width || !eind.height || !bron.rect.width || !bron.rect.height) return;
  const { left, top, width, height } = bron.rect;
  const kaart = document.createElement("span");
  kaart.className = "vliegkaart";
  kaart.setAttribute("aria-hidden", "true");
  kaart.style.cssText = `left:${left}px;top:${top}px;width:${width}px;height:${height}px;background-image:${bron.beeld}`;
  document.body.append(kaart);
  const dx = eind.left + eind.width / 2 - left - width / 2;
  const dy = eind.top + eind.height / 2 - top - height / 2;
  const factor = Math.min(eind.width / width, eind.height / height, 1.25);
  const animatie = kaart.animate([
    { transform: "translate(0, 0) scale(1)", opacity: 1 },
    { transform: `translate(${dx}px, ${dy}px) scale(${factor})`, opacity: 0.3 },
  ], { duration: 210, easing: "ease-out" });
  animatie.finished.then(() => kaart.remove(), () => kaart.remove());
}

export function toonVerschil(doel, n, soort) {
  if (!doel || !n) return;
  const label = document.createElement("span");
  label.className = `verschil ${soort}`;
  label.textContent = n > 0 ? `+${n}` : `−${-n}`;
  label.setAttribute("aria-hidden", "true");
  doel.append(label);
  setTimeout(() => label.remove(), 1000);
}

export function beweegLeven(balk, voor, na) {
  if (!balk || voor === na || minderBeweging.matches) return;
  balk.animate([{ transform: `scaleX(${voor})` }, { transform: `scaleX(${na})` }], { duration: 260, easing: "ease-out" });
}
