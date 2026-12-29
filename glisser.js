// Passe d'un écran à l'autre en glissant le doigt, comme une story.
// Chaque écran est construit une seule fois, donc les réponses du quiz restent.
import { sortirOnglets } from "./commun.js";

export function glisser(piste, etapes, arrivee) {
  const ecrans = [];
  let n = 0;
  let geste = null;
  let occupe = false;

  const construire = (i) => (ecrans[i] ??= etapes[i]());
  const peut = (sens) => Boolean(etapes[n + sens]) && !(sens > 0 && ecrans[n].dataset.attend);
  const placer = (e, x, anime) => {
    e.style.transition = anime ? "transform .26s cubic-bezier(.2, .8, .3, 1)" : "none";
    e.style.transform = x ? `translate3d(${x}px, 0, 0)` : "";
  };

  function montrer() {
    piste.replaceChildren(construire(n));
    placer(ecrans[n], 0);
    arrivee(n);
    sortirOnglets(false);
    // Prépare le suivant pour que ses images soient déjà là.
    if (etapes[n + 1]) setTimeout(() => construire(n + 1), 200);
  }

  function voisin(sens) {
    const e = construire(n + sens);
    if (!e.isConnected) {
      e.scrollTop = 0;
      placer(e, sens * piste.clientWidth);
      piste.append(e);
    }
    return e;
  }

  function finir(sens) {
    const largeur = piste.clientWidth;
    const actuel = ecrans[n];
    const autre = sens ? voisin(sens) : null;
    occupe = true;
    actuel.offsetWidth; // Fixe la position de départ avant l'animation.
    placer(actuel, -sens * largeur, true);
    if (autre) placer(autre, 0, true);
    else for (const e of piste.children) if (e !== actuel) placer(e, (ecrans.indexOf(e) - n) * largeur, true);
    setTimeout(() => {
      occupe = false;
      n += sens;
      montrer();
    }, 270);
  }

  const aller = (sens) => { if (!occupe && peut(sens)) finir(sens); };

  piste.addEventListener("pointerdown", (e) => {
    if (occupe || !e.isPrimary || e.button) return;
    geste = { x: e.clientX, y: e.clientY, t: e.timeStamp, dx: 0, actif: false };
  });
  piste.addEventListener("pointermove", (e) => {
    if (!geste) return;
    const dx = e.clientX - geste.x;
    if (!geste.actif) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - geste.y)) return;
      geste.actif = true;
    }
    geste.dx = dx;
    const sens = dx < 0 ? 1 : -1;
    for (const x of [...piste.children]) if (x !== ecrans[n] && x !== ecrans[n + sens]) x.remove();
    if (peut(sens)) {
      placer(voisin(sens), dx + sens * piste.clientWidth);
      placer(ecrans[n], dx);
    } else placer(ecrans[n], dx / 5); // Résiste : rien de ce côté, ou une réponse à donner.
  });
  function lacher(e) {
    const g = geste;
    geste = null;
    if (!g?.actif) return;
    // Un glissement n'est pas un toucher : annule le clic qui suit.
    const annuler = (c) => { c.preventDefault(); c.stopPropagation(); };
    piste.addEventListener("click", annuler, { capture: true, once: true });
    setTimeout(() => piste.removeEventListener("click", annuler, { capture: true }), 50);
    const sens = g.dx < 0 ? 1 : -1;
    const rapide = Math.abs(g.dx) / (e.timeStamp - g.t) > 0.35 && Math.abs(g.dx) > 24;
    const assez = Math.abs(g.dx) > piste.clientWidth * 0.28;
    finir(e.type === "pointerup" && peut(sens) && (rapide || assez) ? sens : 0);
  }
  piste.addEventListener("pointerup", lacher);
  piste.addEventListener("pointercancel", lacher);
  // Sans ça, le navigateur croit à un défilement et ignore le toucher suivant.
  piste.addEventListener("touchmove", (e) => {
    if (geste?.actif && e.cancelable) e.preventDefault();
  }, { passive: false });
  // Au bord gauche, l'iPhone reviendrait à la page d'avant au lieu de glisser.
  piste.addEventListener("touchstart", (e) => {
    if (e.touches[0].clientX < 24 && !e.target.closest("a, button, input")) e.preventDefault();
  }, { passive: false });

  // Vers le haut, une fois au bas de l'écran : montre les onglets. Vers le bas : les range.
  let depart = null;
  piste.addEventListener("touchstart", (e) => {
    const s = ecrans[n], t = e.touches[0];
    depart = { x: t.clientX, y: t.clientY, enBas: s.scrollTop + s.clientHeight >= s.scrollHeight - 4 };
  }, { passive: true });
  piste.addEventListener("touchend", (e) => {
    const t = e.changedTouches[0], dx = t.clientX - depart.x, dy = t.clientY - depart.y;
    if (Math.abs(dy) < 45 || Math.abs(dy) < 1.5 * Math.abs(dx)) return;
    if (dy > 0) sortirOnglets(false);
    else if (depart.enBas) sortirOnglets(true);
  });

  montrer();
  return aller;
}
