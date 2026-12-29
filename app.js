import { CATEGORIES, texteLisible } from "./couleurs.js";
import { SUJETS, CHOISIS } from "./sujets.js";
import { LECONS } from "./lecons/index.js";
import { memoire, garder } from "./memoire.js";
import { changerMuet, sonQuiz } from "./son.js";

const page = document.querySelector("#page");
const onglets = document.querySelector("#onglets");

// Crée un élément. Le texte passe toujours par textContent, jamais par du HTML.
function el(balise, options = {}, ...enfants) {
  const { clic, style, ...attributs } = options;
  const e = document.createElement(balise);
  for (const [k, v] of Object.entries(attributs)) if (v !== false && v != null) e.setAttribute(k, v === true ? "" : v);
  for (const [k, v] of Object.entries(style ?? {})) e.style.setProperty(k, v);
  if (clic) e.addEventListener("click", clic);
  e.append(...enfants.filter((x) => x != null));
  return e;
}

// Les dessins sont écrits dans l'app, donc on peut les insérer comme HTML.
function dessin(svg) {
  const e = el("div", { class: "dessin" });
  e.innerHTML = svg;
  return e;
}

const couleurs = (c) => ({ "--fond": c.fond, "--texte": texteLisible(c.fond) });
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;
const externe = (texte, href) => el("a", { href, target: "_blank", rel: "noopener" }, texte);
const lien = (texte, href) => el("a", { class: "retour", href }, texte);

function afficher(contenu, { style = {}, tons = {}, plein = false, onglet = null } = {}) {
  page.replaceChildren(...contenu);
  page.className = plein ? "plein" : "";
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

/* ---------- Découvrir ---------- */

function accueil() {
  const cartes = CATEGORIES.map((c) => {
    const lecons = LECONS.filter((l) => l.categorie === c.id);
    const faites = lecons.filter((l) => memoire.terminees.includes(l.id)).length;
    const etat = !lecons.length ? "Bientôt" : faites ? `${faites} sur ${lecons.length}` : pluriel(lecons.length, "leçon");
    return el("li", {}, el("a", { class: "carte", href: `#/c/${c.id}`, style: couleurs(c) },
      el("span", {}, c.nom), el("small", {}, etat)));
  });
  afficher([el("h1", {}, "Qu’est-ce qui te tente ?"), el("ul", { class: "cartes" }, ...cartes)], { onglet: "#/" });
}

function categorie(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  if (!c) return accueil();
  const lecons = LECONS.filter((l) => l.categorie === id);
  const contenu = [lien("‹ Retour", "#/"), el("h1", {}, c.nom)];

  if (lecons.length) {
    contenu.push(el("ul", { class: "liste" }, ...lecons.map((l) => el("li", {}, el("a", { href: `#/l/${l.id}` },
      el("span", {}, l.titre), el("small", {}, memoire.terminees.includes(l.id) ? "Vu" : `${l.minutes} min`))))));
  } else {
    contenu.push(el("p", { class: "note" }, "Pas encore de leçon ici."));
  }
  if (CHOISIS[id]) {
    contenu.push(el("h2", {}, "À venir, choisis par toi"),
      el("ul", { class: "liste" }, ...CHOISIS[id].map((s) => el("li", {}, el("div", {}, el("span", {}, s))))));
  }
  contenu.push(el("h2", {}, "Sujets proposés"), listeSujets(id));
  contenu.push(el("a", { class: "bouton", href: "#/choisir" }, "Voir tous mes sujets"));
  afficher(contenu, { style: couleurs(c) });
}

/* ---------- Mes sujets ---------- */

function listeSujets(id, auChangement = () => {}) {
  return el("ul", { class: "liste" }, ...SUJETS[id].map((s) => {
    const b = el("button", { type: "button", "aria-pressed": String(memoire.choix.includes(s)) },
      el("span", {}, s), el("i", { class: "coche", "aria-hidden": "true" }));
    b.addEventListener("click", () => {
      const pris = memoire.choix.includes(s);
      garder({ choix: pris ? memoire.choix.filter((x) => x !== s) : [...memoire.choix, s] });
      b.setAttribute("aria-pressed", String(!pris));
      auChangement();
    });
    return el("li", {}, b);
  }));
}

function choisir() {
  const champ = el("input", { type: "text", id: "sujet", maxlength: "140", autocomplete: "off", enterkeyhint: "done", placeholder: "Par exemple : les samouraïs" });
  const mesDemandes = el("ul", { class: "liste demandes" });
  const envoyer = el("button", { type: "button", class: "bouton" });
  const avis = el("p", { class: "avis", role: "status" });

  const total = () => memoire.demandes.length + memoire.choix.length;
  function rafraichir() {
    mesDemandes.replaceChildren(...memoire.demandes.map((s) => el("li", {}, el("div", {},
      el("span", {}, s),
      el("button", { type: "button", class: "retirer", "aria-label": `Retirer ${s}`, clic: () => {
        garder({ demandes: memoire.demandes.filter((x) => x !== s) });
        rafraichir();
      } }, "Retirer")))));
    envoyer.disabled = !total();
    envoyer.textContent = total() ? `Copier mes ${pluriel(total(), "sujet")}`.replace("mes 1 sujet", "mon sujet") : "Choisis au moins un sujet";
    avis.textContent = "";
  }

  const formulaire = el("form", { class: "ajout" },
    el("label", { for: "sujet" }, "Un sujet qui t’intéresse ?"),
    el("div", {}, champ, el("button", { type: "submit", class: "ajouter" }, "Ajouter")));
  formulaire.addEventListener("submit", (e) => {
    e.preventDefault();
    const s = champ.value.trim();
    if (s && !memoire.demandes.includes(s)) garder({ demandes: [...memoire.demandes, s] });
    champ.value = "";
    rafraichir();
  });

  envoyer.addEventListener("click", async () => {
    const texte = ["Voici mes sujets pour les prochaines leçons :", ...memoire.demandes, ...memoire.choix].join("\n- ");
    avis.textContent = await copier(texte)
      ? "Copié. Colle-le dans la discussion du projet."
      : "La copie n’a pas marché. Réessaie.";
  });

  const groupes = CATEGORIES.map((c) => el("section", { class: "groupe", style: couleurs(c) },
    el("h2", {}, c.nom), listeSujets(c.id, rafraichir)));

  rafraichir();
  afficher([el("h1", {}, "Tes prochaines leçons"), formulaire, mesDemandes,
    el("h2", { class: "intertitre" }, "Ou choisis dans ces idées"), ...groupes,
    el("div", { class: "pied" }, avis, envoyer)], { onglet: "#/choisir" });
}

async function copier(texte) {
  try { await navigator.clipboard.writeText(texte); return true; }
  catch { return false; }
}

/* ---------- Leçon ---------- */

function boutonMuet() {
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

function lecon(id) {
  const l = LECONS.find((x) => x.id === id);
  if (!l) return accueil();
  const c = CATEGORIES.find((x) => x.id === l.categorie);
  const etapes = [...l.ecrans.map((e) => () => ecran(e)), ...l.quiz.map((q) => () => question(q)), () => discussion()];
  let n = 0;

  const haut = () => el("header", { class: "haut" },
    el("div", { class: "barres", role: "img", "aria-label": `Étape ${n + 1} sur ${etapes.length}` },
      ...etapes.map((_, i) => el("i", { class: i <= n ? "fait" : null }))),
    el("div", { class: "outils" },
      el("a", { class: "icone", href: `#/c/${c.id}`, "aria-label": "Fermer la leçon" }, croix()), boutonMuet()));

  const bas = (texte, clic, precedent = n > 0) => el("div", { class: "bas" },
    precedent ? el("button", { type: "button", class: "precedent", "aria-label": "Écran précédent", clic: () => aller(n - 1) }, "‹") : null,
    el("button", { type: "button", class: "bouton", clic }, texte));

  function aller(i) {
    n = i;
    etapes[n]();
  }

  function couverture() {
    afficher([el("div", { class: "outils" }, el("a", { class: "icone", href: `#/c/${c.id}`, "aria-label": "Fermer la leçon" }, croix()), boutonMuet()),
      dessin(l.couverture), el("p", { class: "note" }, `${c.nom}, ${l.minutes} minutes environ`), el("h1", { class: "titre" }, l.titre),
      el("div", { class: "bas" }, el("button", { type: "button", class: "bouton", clic: () => aller(0) }, "Commencer"))],
    { style: couleurs(c), plein: true });
  }

  function ecran(e) {
    const batiments = l.ecrans.filter((x) => x.annee);
    afficher([haut(),
      e.nom ? el("div", { class: "fiche" }, el("h1", {}, e.nom), el("p", {}, `${e.annee}, ${e.architecte}`)) : null,
      el("p", { class: "lecture" }, e.texte),
      e.recap ? el("ol", { class: "recap" }, ...batiments.map((b) => el("li", {}, el("img", { src: b.photo.src, alt: "" }), el("b", {}, b.annee), el("span", {}, b.court ?? b.nom, el("small", {}, b.architecte))))) : e.photo ? images(e) : dessin(e.dessin),
      bas("Continuer", () => aller(n + 1))].filter(Boolean), { plein: true, tons: couleurs(c) });
  }

  // Le dessin et la photo côte à côte : on glisse, ou on touche un des deux boutons.
  function images(e) {
    const bande = el("div", { class: "bande" }, dessin(e.dessin),
      el("figure", {}, el("img", { src: e.photo.src, alt: `Photo : ${e.nom}` }), el("figcaption", {},
        externe(e.photo.auteur, e.photo.page), ", ", externe(e.photo.licence === "CC0" ? "CC0" : `CC ${e.photo.licence}`, e.photo.lienLicence), ", recadrée")));
    const boutons = ["Dessin", "Photo"].map((t, i) => el("button", { type: "button", "aria-pressed": String(!i), clic: () =>
      bande.scrollTo({ left: i * bande.scrollWidth, behavior: "smooth" }) }, t));
    bande.addEventListener("scroll", () => {
      const vu = Number(bande.scrollLeft > (bande.scrollWidth - bande.clientWidth) / 2);
      boutons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === vu)));
    }, { passive: true });
    return el("div", { class: "images" }, bande, el("div", { class: "choix-image" }, ...boutons));
  }

  function question(q) {
    const suite = el("div", { class: "suite", role: "status" });
    const choix = q.choix.map((t, i) => el("button", { type: "button", class: "choix", clic: () => {
      const juste = i === q.bonne;
      sonQuiz(juste);
      choix.forEach((b, j) => {
        b.disabled = true;
        if (j === q.bonne) b.classList.add("bonne");
        else if (j === i) b.classList.add("ratee");
      });
      suite.replaceChildren(el("p", {}, el("strong", {}, juste ? "Oui. " : "Pas tout à fait. "), q.explication));
      page.querySelector(".bas .bouton").disabled = false;
      suite.scrollIntoView({ block: "nearest", behavior: "smooth" });
    } }, t));
    const pied = bas("Continuer", () => aller(n + 1));
    pied.querySelector(".bouton").disabled = true;
    afficher([haut(), el("p", { class: "lecture" }, q.question),
      ...(q.photo ? [el("img", { class: "photo-quiz", src: q.photo, alt: "Photo du bâtiment à reconnaître" })] : []), el("div", { class: "reponses" }, ...choix), suite, pied], { plein: true });
  }

  function discussion() {
    if (!memoire.terminees.includes(l.id)) garder({ terminees: [...memoire.terminees, l.id] });
    navigator.storage?.persist?.();
    const avis = el("p", { class: "avis", role: "status" });
    const d = l.discussion;
    afficher([haut(), el("h1", { class: "titre" }, "Pour en parler"),
      ...[["À raconter", d.raconter], ["À demander", d.demander], ["À débattre", d.debattre]].map(([t, x]) =>
        el("section", { class: "bulle", style: couleurs(c) }, el("h2", {}, t), el("p", {}, x))),
      el("button", { type: "button", class: "second", clic: async () => {
        avis.textContent = await copier(d.approfondir) ? "Question copiée. Colle-la dans ton app Claude." : "La copie n’a pas marché. Réessaie.";
      } }, "Approfondir"), avis,
      el("h2", { class: "intertitre" }, "Sources"),
      el("ul", { class: "sources" }, ...l.sources.map(([t, u]) => el("li", {}, el("a", { href: u, target: "_blank", rel: "noopener" }, t)))),
      bas("Terminer", () => { location.hash = `#/c/${c.id}`; })], { plein: true });
  }

  couverture();
}

function croix() {
  const s = el("span");
  s.innerHTML = '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M8 8l14 14M22 8L8 22"/></svg>';
  return s;
}

/* ---------- Navigation ---------- */

function route() {
  const [, ou, id] = location.hash.split("/");
  if (ou === "c") categorie(id);
  else if (ou === "l") lecon(id);
  else if (ou === "choisir") choisir();
  else accueil();
}
addEventListener("hashchange", route);
route();

if ("serviceWorker" in navigator) {
  // Quand une nouvelle version arrive, recharge l'accueil pour la montrer tout de suite.
  const dejaInstallee = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (dejaInstallee && !location.hash.startsWith("#/l/")) location.reload();
  });
  navigator.serviceWorker.register("sw.js");
}
