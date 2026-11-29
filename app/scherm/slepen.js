// Muis, vinger en pen delen hetzelfde gebaar. Onder de drempel blijft een tik een tik.
export function koppelSlepen(scherm, routeVoor) {
  let gebaar = null;
  let blokkeerKlik = false;

  function stop(laatVangstLos = true) {
    if (!gebaar) return false;
    const { id, bron, route, kaart, uitleg } = gebaar;
    gebaar = null;
    if (!kaart) return false;
    blokkeerKlik = true;
    bron.classList.remove("sleep-bron-actief");
    kaart.remove();
    uitleg.remove();
    for (const doel of route.doelen) doel.classList.remove("sleep-doel", "sleep-boven");
    if (laatVangstLos && scherm.hasPointerCapture(id)) scherm.releasePointerCapture(id);
    return true;
  }

  function doelBij(e) {
    const geraakt = document.elementFromPoint(e.clientX, e.clientY);
    return gebaar.route.doelen.find(doel => doel.contains(geraakt));
  }

  scherm.addEventListener("pointerdown", e => {
    if (!e.isPrimary || e.button !== 0 || gebaar?.kaart) return;
    blokkeerKlik = false;
    const bron = e.target.closest("[data-sleep-bron]");
    if (!bron || bron.disabled) return;
    // Op een aanraakscherm kun je nog horizontaal door de hand gaan via de rij met pictogrammen.
    if (e.pointerType === "touch" && bron.dataset.a === "hand" && !e.target.closest(".mt-beeld")) return;
    const route = routeVoor(bron);
    if (!route) return;
    gebaar = { id: e.pointerId, bron, route, x: e.clientX, y: e.clientY, kaart: null };
  });

  scherm.addEventListener("pointermove", e => {
    if (gebaar?.id !== e.pointerId) return;
    const { bron, route } = gebaar;
    const dx = e.clientX - gebaar.x, dy = e.clientY - gebaar.y;
    if (!gebaar.kaart) {
      if (Math.hypot(dx, dy) < 8) return;
      const origineel = bron.querySelector(".kaart, .markt-tegel");
      const rect = origineel.getBoundingClientRect();
      const kaart = origineel.cloneNode(true);
      kaart.classList.add("sleep-kaart");
      kaart.setAttribute("aria-hidden", "true");
      kaart.style.cssText = `left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;height:${rect.height}px`;
      const uitleg = document.createElement("p");
      uitleg.className = "sleep-uitleg paneel";
      uitleg.setAttribute("role", "status");
      uitleg.textContent = route.tekst;
      scherm.append(kaart, uitleg);
      gebaar.kaart = kaart;
      gebaar.uitleg = uitleg;
      if (e.pointerType !== "touch") {
        scherm.setPointerCapture(e.pointerId);
        bron.focus({ preventScroll: true });
      }
      bron.classList.add("sleep-bron-actief");
      for (const doel of route.doelen) doel.classList.add("sleep-doel");
    }
    gebaar.kaart.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    const boven = doelBij(e);
    if (gebaar.boven !== boven) {
      gebaar.boven?.classList.remove("sleep-boven");
      boven?.classList.add("sleep-boven");
      gebaar.boven = boven;
    }
  });

  scherm.addEventListener("pointerup", e => {
    if (gebaar?.id !== e.pointerId) return;
    const { route, kaart } = gebaar;
    const doel = kaart ? doelBij(e) : null;
    stop(false);
    // Laat de browser de aanraking afronden voordat een zet het scherm opnieuw tekent.
    if (doel) requestAnimationFrame(() => { if (doel.isConnected) route.laatLos(doel); });
  });

  scherm.addEventListener("pointercancel", e => { if (gebaar?.id === e.pointerId) stop(false); });
  scherm.addEventListener("lostpointercapture", e => { if (e.target === scherm && gebaar?.id === e.pointerId) stop(false); });
  scherm.addEventListener("click", e => {
    if (!blokkeerKlik || e.detail === 0) return;
    blokkeerKlik = false;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);

  return stop;
}
