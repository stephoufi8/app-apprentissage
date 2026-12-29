// Outils partagés par tous les écrans.
import { texteLisible } from "./couleurs.js";
import { memoire } from "./memoire.js";
import { changerMuet } from "./son.js";

const page = document.querySelector("#page");
const onglets = document.querySelector("#onglets");

// Crée un élément. Le texte passe toujours par textContent, jamais par du HTML.
export function el(balise, options = {}, ...enfants) {
  const { clic, style, ...attributs } = options;
  const e = document.createElement(balise);
  for (const [k, v] of Object.entries(attributs)) if (v !== false && v != null) e.setAttribute(k, v === true ? "" : v);
  for (const [k, v] of Object.entries(style ?? {})) e.style.setProperty(k, v);
  if (clic) e.addEventListener("click", clic);
  e.append(...enfants.filter((x) => x != null));
  return e;
}

// Les dessins sont écrits dans l'app, donc on peut les insérer comme HTML.
export function dessin(svg) {
  const e = el("div", { class: "dessin" });
  e.innerHTML = svg;
  return e;
}

export const couleurs = (c) => ({ "--fond": c.fond, "--texte": texteLisible(c.fond) });
export const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;
export const externe = (texte, href) => el("a", { href, target: "_blank", rel: "noopener" }, texte);
export const mention = (p) => ["Photo : ", externe(p.auteur, p.page), ", ", externe(p.licence === "CC0" ? "CC0" : `CC ${p.licence}`, p.lienLicence)];
export const lien = (texte, href) => el("a", { class: "retour", href }, texte);

export function afficher(contenu, { style = {}, tons = {}, classe = "", onglet = null } = {}) {
  page.replaceChildren(...contenu);
  page.className = classe;
  document.body.removeAttribute("style");
  for (const [k, v] of Object.entries(style)) document.body.style.setProperty(k, v);
  page.removeAttribute("style");
  for (const [k, v] of Object.entries(tons)) page.style.setProperty(k, v);
  document.body.classList.toggle("colore", Boolean(style["--fond"]));
  onglets.hidden = !onglet;
  for (const a of onglets.children) {
    if (a.getAttribute("href") === onglet) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
  scrollTo(0, 0);
}

export async function copier(texte) {
  try { await navigator.clipboard.writeText(texte); return true; }
  catch { return false; }
}

export function boutonMuet() {
  const b = el("button", { type: "button", class: "icone" });
  const maj = () => {
    b.setAttribute("aria-label", memoire.muet ? "Activer les sons" : "Couper les sons");
    b.innerHTML = `<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M4 11v8h5l7 6V5l-7 6z"/>${memoire.muet
      ? '<path d="M20.5 12l6 6M26.5 12l-6 6"/>' : '<path d="M20 11q3 4 0 8M23.5 7.5q6 7.5 0 15"/>'}</svg>`;
  };
  b.addEventListener("click", () => { changerMuet(); maj(); });
  maj();
  return b;
}

const icone = (d) => () => {
  const s = el("span");
  s.innerHTML = `<svg viewBox="0 0 30 30" aria-hidden="true"><path d="${d}"/></svg>`;
  return s;
};
export const croix = icone("M8 8l14 14M22 8L8 22");
export const chevron = icone("M18 6l-9 9l9 9");
export const loupe = icone("M13 5a8 8 0 1 0 0 16a8 8 0 0 0 0 -16M19 19l6 6");

// Sans accents, majuscules ni ponctuation, pour comparer des mots.
export const simplifier = (t) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
  .replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/[^a-z0-9]+/g, " ").trim();
