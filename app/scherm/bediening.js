// Bewaar de plek van de speler als een scherm opnieuw wordt getekend.
const terugFocus = new WeakMap();
const focusVelden = ["a", "id", "uid", "k", "j", "held", "i", "w", "kaart"];
const focusbaar = 'button:not(:disabled), select:not(:disabled), input:not(:disabled), a[href], summary, [tabindex="0"]';

function focusSleutel(el) {
  if (el.id) return `#${CSS.escape(el.id)}`;
  if (!el.dataset.a) return null;
  return focusVelden.filter(k => el.dataset[k] != null)
    .map(k => `[data-${k}="${CSS.escape(el.dataset[k])}"]`).join("");
}

function vindFocus(root, sleutel) {
  const el = sleutel ? root.querySelector(`${sleutel}:not(:disabled)`) : null;
  return el?.closest("[inert]") ? null : el;
}

export function vervangScherm(root, html, { focus, herstelScroll = true, nieuweFocus = false } = {}) {
  const oudVenster = root.querySelector("[data-venster]")?.dataset.venster;
  const actief = root.contains(document.activeElement) ? focusSleutel(document.activeElement) : null;
  const scrollers = herstelScroll ? [...root.querySelectorAll("[data-scroll]")] : [];
  const posities = new Map(scrollers.map(el => [el.dataset.scroll, [el.scrollLeft, el.scrollTop]]));
  root.innerHTML = html;
  const venster = root.querySelector("[data-venster]");
  const nieuwVenster = venster?.dataset.venster;
  const basis = venster ? venster.parentElement : root.firstElementChild;
  if (venster) {
    for (const el of basis.parentElement.children) {
      if (el !== basis) el.inert = true;
    }
  }
  for (const el of root.querySelectorAll("[data-scroll]")) {
    const pos = posities.get(el.dataset.scroll);
    if (pos) el.scrollTo(...pos);
  }
  let doel;
  if (nieuwVenster && nieuwVenster !== oudVenster) {
    if (!oudVenster) terugFocus.set(root, actief);
    doel = venster.querySelector("[data-startfocus]") || venster.querySelector(focusbaar);
  } else if (oudVenster && !nieuwVenster) {
    doel = vindFocus(root, terugFocus.get(root));
    terugFocus.delete(root);
  } else {
    doel = vindFocus(venster || root, actief);
    if (!doel && venster) doel = venster.querySelector("[data-startfocus]") || venster.querySelector(focusbaar);
  }
  const vastPunt = focus && root.querySelector(focus);
  (nieuweFocus && !venster ? vastPunt || doel : doel || vastPunt)?.focus({ preventScroll: true });
}

export function vensterToets(e, root, sluit) {
  const venster = root.querySelector("[data-venster]");
  if (!venster) return;
  if (e.key === "Escape") {
    e.preventDefault();
    sluit();
  }
  if (e.key !== "Tab") return;
  const knoppen = [...venster.querySelectorAll(focusbaar)].filter(el => el.getClientRects().length);
  const eerste = knoppen[0], laatste = knoppen.at(-1);
  const actief = document.activeElement;
  if (!eerste) { e.preventDefault(); return; }
  if (e.shiftKey && (actief === eerste || !knoppen.includes(actief))) {
    e.preventDefault(); laatste.focus();
  } else if (!e.shiftKey && (actief === laatste || !knoppen.includes(actief))) {
    e.preventDefault(); eerste.focus();
  }
}
