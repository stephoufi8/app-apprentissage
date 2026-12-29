// L'onglet Progression et l'écran des réglages.
import { CATEGORIES, PALETTES, appliquerCouleurs } from "./couleurs.js";
import { CHOISIS } from "./sujets.js";
import { LECONS } from "./lecons/index.js";
import { memoire, garder, restaurer } from "./memoire.js";
import { MODES, bilan, jauge } from "./geographie.js";
import { afficher, couleurs, el, lien } from "./commun.js";

/* ---------- Progression ---------- */

export function progression() {
  const groupes = CATEGORIES.map((c) => {
    const lecons = LECONS.filter((l) => l.categorie === c.id);
    const faites = lecons.filter((l) => memoire.terminees.includes(l.id)).length;
    const venir = CHOISIS[c.id]?.length ?? 0;
    const points = [...lecons.map((_, i) => (i < faites ? "plein" : "")), ...Array(venir).fill("venir")];
    return el("li", { class: "rang", style: couleurs(c) }, el("a", { href: `#/c/${c.id}` },
      el("span", {}, c.nom),
      points.length ? el("span", { class: "points", role: "img", "aria-label": `${faites} terminée sur ${lecons.length}, ${venir} à venir` }, ...points.map((p) => el("i", { class: p }))) : null),
      c.id !== "geographie" ? null : el("div", { class: "geo" }, ...MODES.map((m) => {
        const b = bilan(m.id);
        return el("div", {}, el("span", {}, m.nom), el("small", {}, `${b.sus} sur ${b.total}`), jauge(b.sus, b.total));
      })));
  });
  afficher([el("h1", {}, "Ta progression"),
    el("p", { class: "legende-points" }, el("i", { class: "plein" }), "terminée", el("i"), "à lire", el("i", { class: "venir" }), "à venir"),
    el("ul", { class: "rangs" }, ...groupes),
    el("a", { class: "bouton second", href: "#/reglages" }, "Couleurs et réglages")], { onglet: "#/progression" });
}

/* ---------- Réglages ---------- */

export function appliquerMode() {
  const { mode } = memoire;
  if (mode === "auto") delete document.documentElement.dataset.mode;
  else document.documentElement.dataset.mode = mode;
  // La barre du haut de l'iPhone suit le même choix.
  const [clair, sombre] = document.querySelectorAll('meta[name="theme-color"]');
  clair.content = mode === "sombre" ? "#171716" : "#F5F5F2";
  sombre.content = mode === "clair" ? "#F5F5F2" : "#171716";
}

export function reglages() {
  const modes = el("div", { class: "segments", role: "group", "aria-label": "Apparence" });
  const palettes = el("div", { class: "palettes" });
  const categories = el("ul", { class: "liste" });
  let ouverte = null;

  function rafraichir() {
    appliquerCouleurs();
    appliquerMode();
    modes.replaceChildren(...[["auto", "Auto"], ["clair", "Clair"], ["sombre", "Sombre"]].map(([id, nom]) =>
      el("button", { type: "button", "aria-pressed": String(memoire.mode === id), clic: () => { garder({ mode: id }); rafraichir(); } }, nom)));

    const intacte = !Object.keys(memoire.couleurs).length;
    palettes.replaceChildren(...PALETTES.map((p) => el("button", { type: "button", class: "palette", "aria-pressed": String(intacte && memoire.palette === p.id),
      clic: () => { garder({ palette: p.id, couleurs: {} }); ouverte = null; rafraichir(); } },
      el("span", {}, p.nom), el("span", { class: "bande" }, ...p.tons.map((t) => el("i", { style: { background: t } }))))));

    const tons = [...new Set(PALETTES.flatMap((p) => p.tons))];
    categories.replaceChildren(...CATEGORIES.map((c) => {
      const changer = (t) => { garder({ couleurs: { ...memoire.couleurs, [c.id]: t.toUpperCase() } }); rafraichir(); };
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
      rafraichir();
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
  afficher([lien("‹ Progression", "#/progression"), el("h1", {}, "Réglages"),
    el("h2", {}, "Apparence"), modes,
    el("h2", {}, "Palette"), palettes,
    el("h2", {}, "Une couleur à la fois"), categories,
    el("h2", {}, "Sauvegarde"), el("p", { class: "note" }, "Tout reste dans ton iPhone. Garde une copie pour ne rien perdre si tu supprimes l’app."),
    el("button", { type: "button", class: "bouton second", clic: sauvegarder }, "Sauvegarder une copie"),
    el("button", { type: "button", class: "bouton second", clic: () => fichier.click() }, "Reprendre une copie"), fichier, avis,
    el("p", { class: "credit" }, "Cartes : Natural Earth. Drapeaux : Wikimedia Commons, domaine public."),
  ], { classe: "reglages" });
}
