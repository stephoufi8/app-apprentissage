// Les réglages, au bas de l'onglet Moi.
import { CATEGORIES, PALETTES, appliquerCouleurs } from "./couleurs.js";
import { memoire, garder, restaurer } from "./memoire.js";
import { rattraper } from "./progression.js";
import { SONS, jouerSon } from "./son.js";
import { el } from "./commun.js";

/* ---------- Réglages ---------- */

export function appliquerReglages() {
  const { mode, vert } = memoire;
  document.documentElement.dataset.vert = vert;
  if (mode === "auto") delete document.documentElement.dataset.mode;
  else document.documentElement.dataset.mode = mode;
  // La barre du haut de l'iPhone suit le même choix.
  const [clair, sombre] = document.querySelectorAll('meta[name="theme-color"]');
  clair.content = mode === "sombre" ? "#171716" : "#F5F5F2";
  sombre.content = mode === "clair" ? "#F5F5F2" : "#171716";
}

// « change » est appelé quand les couleurs ou la progression ne sont plus les mêmes.
export function reglages(change) {
  const modes = el("div", { class: "segments", role: "group", "aria-label": "Apparence" });
  const sons = el("div", { class: "segments", role: "group", "aria-label": "Sons du quiz" });
  const groupe = (nom) => el("div", { class: "options", role: "group", "aria-label": nom });
  const choixSons = { sonJuste: groupe("Son d’une bonne réponse"), sonFaux: groupe("Son d’une mauvaise réponse") };
  const verts = groupe("Vert des bonnes réponses");
  const palettes = el("div", { class: "palettes" });
  const categories = el("ul", { class: "liste" });
  let ouverte = null;

  function rafraichir() {
    appliquerCouleurs();
    appliquerReglages();
    modes.replaceChildren(...[["auto", "Auto"], ["clair", "Clair"], ["sombre", "Sombre"]].map(([id, nom]) =>
      el("button", { type: "button", "aria-pressed": String(memoire.mode === id), clic: () => { garder({ mode: id }); rafraichir(); } }, nom)));

    sons.replaceChildren(...[[false, "Avec"], [true, "Sans"]].map(([sansSon, nom]) =>
      el("button", { type: "button", "aria-pressed": String(memoire.sansSon === sansSon), clic: () => { garder({ sansSon }); rafraichir(); if (!sansSon) jouerSon("sonJuste"); } }, nom)));

    for (const [cle, boite] of Object.entries(choixSons)) boite.replaceChildren(...SONS[cle].map((s) =>
      el("button", { type: "button", "aria-pressed": String(memoire[cle] === s.id), clic: () => { garder({ [cle]: s.id }); rafraichir(); jouerSon(cle); } }, s.nom)));
    verts.replaceChildren(...[["fonce", "Vert foncé"], ["lime", "Vert lime"]].map(([vert, nom]) =>
      el("button", { type: "button", class: vert, "aria-pressed": String(memoire.vert === vert), clic: () => { garder({ vert }); rafraichir(); } }, nom)));

    const intacte = !Object.keys(memoire.couleurs).length;
    palettes.replaceChildren(...PALETTES.map((p) => el("button", { type: "button", class: "palette", "aria-pressed": String(intacte && memoire.palette === p.id),
      clic: () => { garder({ palette: p.id, couleurs: {} }); ouverte = null; rafraichir(); change(); } },
      el("span", {}, p.nom), el("span", { class: "bande" }, ...p.tons.map((t) => el("i", { style: { background: t } }))))));

    const tons = [...new Set(PALETTES.flatMap((p) => p.tons))];
    categories.replaceChildren(...CATEGORIES.map((c) => {
      const changer = (t) => { garder({ couleurs: { ...memoire.couleurs, [c.id]: t.toUpperCase() } }); rafraichir(); change(); };
      const ligne = el("button", { type: "button", "aria-expanded": String(ouverte === c.id), clic: () => { ouverte = ouverte === c.id ? null : c.id; rafraichir(); } },
        el("span", {}, c.nom), el("i", { class: "pastille", style: { background: c.fond } }));
      if (ouverte !== c.id) return el("li", {}, ligne);
      const libre = el("input", { type: "color", value: c.fond, id: "libre" });
      libre.addEventListener("change", () => changer(libre.value));
      return el("li", {}, ligne, el("div", { class: "nuancier" },
        ...tons.map((t, i) => el("button", { type: "button", class: "pastille", "aria-label": `Couleur ${i + 1}`, "aria-pressed": String(t === c.fond), style: { background: t }, clic: () => changer(t) })),
        el("label", { for: "libre" }, "Une autre couleur", libre)));
    }));
  }

  const avis = el("p", { class: "avis", role: "status" });
  const fichier = el("input", { type: "file", accept: ".json,application/json", hidden: true });
  fichier.addEventListener("change", async () => {
    try {
      restaurer(await fichier.files[0].text());
      rattraper();
      rafraichir();
      change();
      avis.textContent = "Ta progression est revenue.";
    } catch { avis.textContent = "Ce fichier ne vient pas de l’app."; }
    fichier.value = "";
  });

  async function sauvegarder() {
    const f = new File([JSON.stringify(memoire)], "connaissance-sauvegarde.json", { type: "application/json" });
    if (navigator.canShare?.({ files: [f] })) {
      try { await navigator.share({ files: [f] }); } catch { /* Partage annulé. */ }
      return;
    }
    const url = URL.createObjectURL(f);
    el("a", { href: url, download: f.name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  rafraichir();
  return [el("h2", { class: "partie" }, "Réglages"),
    el("h3", {}, "Apparence"), modes,
    el("h3", {}, "Sons du quiz"), sons,
    el("h3", {}, "Son d’une bonne réponse"), choixSons.sonJuste,
    el("h3", {}, "Son d’une mauvaise réponse"), choixSons.sonFaux,
    el("h3", {}, "Vert des bonnes réponses"), verts,
    el("h3", {}, "Palette"), palettes,
    el("h3", {}, "Une couleur à la fois"), categories,
    el("h3", {}, "Sauvegarde"), el("p", { class: "note" }, "Tout reste dans ton iPhone. Garde une copie pour ne rien perdre si tu supprimes l’app."),
    el("button", { type: "button", class: "bouton second", clic: sauvegarder }, "Sauvegarder une copie"),
    el("button", { type: "button", class: "bouton second", clic: () => fichier.click() }, "Reprendre une copie"), fichier, avis,
    el("p", { class: "credit" }, "Cartes : Natural Earth. Drapeaux : Wikimedia Commons, domaine public."),
  ];
}
