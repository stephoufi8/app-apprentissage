// Les points, l'objectif du jour et l'onglet Moi.
import { CATEGORIES } from "./couleurs.js";
import { memoire, garder } from "./memoire.js";
import { LECONS } from "./lecons/index.js";
import { afficher, couleurs, el, pluriel } from "./commun.js";
import { reglages } from "./reglages.js";

const POINTS = { lecon: 10, parfait: 5, serie: 5 };

// Le journal garde une ligne par leçon ou série : d = date, c = catégorie, l = leçon, p = points.
export const jourDe = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const noter = (ligne) => garder({ journal: [...memoire.journal, { d: jourDe(new Date()), ...ligne }] });

export function gagnerLecon(l, parfait) {
  const p = POINTS.lecon + (parfait ? POINTS.parfait : 0);
  garder({ terminees: [...memoire.terminees, l.id] });
  noter({ c: l.categorie, l: l.id, p });
  return p;
}

// Une série de géographie par jour donne des points.
export function gagnerSerie() {
  const d = jourDe(new Date());
  if (memoire.journal.some((e) => e.d === d && e.c === "geographie" && !e.l)) return 0;
  noter({ c: "geographie", p: POINTS.serie });
  return POINTS.serie;
}

// Les leçons terminées avant l'arrivée des points comptent aussi (elles datent toutes de fin décembre 2026).
export function rattraper() {
  const notees = new Set(memoire.journal.map((e) => e.l));
  const oubliees = memoire.terminees.filter((id) => !notees.has(id)).flatMap((id) => LECONS.filter((l) => l.id === id));
  if (oubliees.length) garder({ journal: [...oubliees.map((l) => ({ d: "2026-12-29", c: l.categorie, l: l.id, p: POINTS.lecon })), ...memoire.journal] });
}

/* ---------- L'onglet ---------- */

const somme = (lignes) => lignes.reduce((s, e) => s + e.p, 0);

// Un cercle partagé entre les catégories, selon les points.
function anneau(lignes, epaisseur) {
  const total = somme(lignes);
  const parts = CATEGORIES.map((c) => ({ c, p: somme(lignes.filter((e) => e.c === c.id)) })).filter((x) => x.p);
  const ray = 50 - epaisseur / 2, tour = 2 * Math.PI * ray, vide = parts.length > 1 ? 1.4 : 0;
  let ou = 0;
  const arcs = parts.map(({ c, p }) => {
    const l = (p / total) * tour;
    const arc = `<circle cx="50" cy="50" r="${ray}" stroke="${c.fond}" stroke-width="${epaisseur}" stroke-dasharray="${Math.max(.6, l - vide)} ${tour}" stroke-dashoffset="${-ou}"/>`;
    ou += l;
    return arc;
  });
  const e = el("div", { class: "anneau" });
  e.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${arcs.join("") || `<circle class="vide" cx="50" cy="50" r="${ray}" stroke-width="${epaisseur}"/>`}</svg>`;
  return e;
}

// Pour l'accueil : la part d'une catégorie dans les points du mois.
export function partDuMois(c) {
  const mois = jourDe(new Date()).slice(0, 7);
  const lignes = memoire.journal.filter((e) => e.d.startsWith(mois));
  const part = somme(lignes.filter((e) => e.c === c.id)) / (somme(lignes) || 1);
  const e = el("span", { class: "part", role: "img", "aria-label": `${Math.round(100 * part)} % de tes points du mois` });
  e.innerHTML = `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16"/>${part ? `<circle class="plein" cx="20" cy="20" r="16" pathLength="100" stroke-dasharray="${100 * part} 100"/>` : ""}</svg>`;
  return e;
}

const nomMois = (m, format) => new Date(`${m}-15T12:00`).toLocaleDateString("fr-CA", format);

function chiffres() {
  const { journal } = memoire;
  const maintenant = new Date();
  const aujourdhui = jourDe(maintenant);
  const faits = new Set(journal.map((e) => e.d));

  // La semaine, du lundi au dimanche.
  const semaine = el("ol", { class: "semaine" }, ..."LMMJVSD".split("").map((lettre, i) => {
    const d = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() - ((maintenant.getDay() + 6) % 7) + i);
    const jour = jourDe(d), faite = faits.has(jour);
    return el("li", { class: `${faite ? "faite" : ""} ${jour === aujourdhui ? "jour" : ""}`.trim(), "aria-label": `${d.toLocaleDateString("fr-CA", { weekday: "long" })}${faite ? ", fait" : ""}` }, el("i"), lettre);
  }));

  const points = somme(journal);
  const ceMois = aujourdhui.slice(0, 7);
  const mois = [...new Set([ceMois, ...journal.map((e) => e.d.slice(0, 7))])].sort().reverse();
  let choisi = ceMois;
  const grand = el("div");
  const petits = el("div", { class: "mois", role: "group", "aria-label": "Mois" });
  const duMois = (m) => journal.filter((e) => e.d.startsWith(m));
  function montrer() {
    const lignes = duMois(choisi), total = somme(lignes), lecons = lignes.filter((e) => e.l).length, series = lignes.length - lecons;
    const a = anneau(lignes, 13);
    a.classList.add("grand");
    a.append(el("div", {}, el("b", {}, String(total)), el("span", {}, total > 1 ? "points" : "point"), el("span", {}, `en ${nomMois(choisi, { month: "long" })}`)));
    grand.replaceChildren(a, el("p", { class: "note detail" }, [pluriel(lecons, "leçon"), ...(series ? [`${pluriel(series, "série")} de géographie`] : [])].join(" et ")));
    petits.replaceChildren(...mois.map((m) => el("button", { type: "button", "aria-pressed": String(m === choisi), clic: () => { choisi = m; const x = petits.scrollLeft; montrer(); petits.scrollLeft = x; } },
      anneau(duMois(m), 20), nomMois(m, { month: "short" }))));
  }
  petits.hidden = mois.length < 2;
  montrer();

  const compte = Object.fromEntries(CATEGORIES.map((c) => [c.id, somme(journal.filter((e) => e.c === c.id))]));
  const max = Math.max(1, ...Object.values(compte));
  const totaux = el("ul", { class: "totaux" }, ...CATEGORIES.map((c) => {
    const n = compte[c.id];
    return el("li", { style: couleurs(c) }, el("a", { href: `#/c/${c.id}` }, c.nom,
      el("span", {}, el("i", { class: n ? "" : "zero", style: n ? { width: `calc((100% - 58px) * ${n / max})` } : {} }), el("small", {}, String(n)))));
  }));

  return [el("h1", {}, `${points.toLocaleString("fr-CA")} point${points > 1 ? "s" : ""}`), semaine,
    el("p", { class: "note" }, faits.has(aujourdhui) ? "C’est fait pour aujourd’hui." : "Objectif du jour : une leçon ou une série de géographie."),
    grand, petits,
    el("h2", {}, "Points par sujet"), totaux];
}

export function moi() {
  const haut = el("div");
  const montrer = () => haut.replaceChildren(...chiffres());
  montrer();
  // Un changement de couleur ou une copie reprise se voit aussitôt dans les cercles.
  afficher([haut, ...reglages(montrer)], { onglet: "#/moi", classe: "moi" });
}
