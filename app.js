import { CATEGORIES, appliquerCouleurs } from "./couleurs.js";
import { SUJETS, CHOISIS } from "./sujets.js";
import { LECONS } from "./lecons/index.js";
import { memoire, garder } from "./memoire.js";
import { glisser } from "./glisser.js";
import { sonQuiz } from "./son.js";
import { afficher, boutonMuet, copier, couleurs, croix, dessin, el, externe, lien, mention, pluriel } from "./commun.js";
import { jeu, listeRegions, region } from "./geographie.js";
import { appliquerMode, progression, reglages } from "./reglages.js";

/* ---------- Découvrir ---------- */

function accueil() {
  const cartes = CATEGORIES.map((c) => {
    const lecons = LECONS.filter((l) => l.categorie === c.id);
    const faites = lecons.filter((l) => memoire.terminees.includes(l.id)).length;
    const etat = c.id === "geographie" ? "Jeu" : !lecons.length ? "Bientôt" : faites ? `${faites} sur ${lecons.length}` : pluriel(lecons.length, "leçon");
    return el("li", {}, el("a", { class: "carte", href: `#/c/${c.id}`, style: couleurs(c) },
      el("span", {}, c.nom), el("small", {}, etat)));
  });
  afficher([el("h1", {}, "Qu’est-ce qui te tente ?"), el("ul", { class: "cartes" }, ...cartes),
    el("a", { class: "bouton second lien-couleurs", href: "#/reglages" }, "Changer les couleurs")], { onglet: "#/" });
}

function categorie(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  if (!c) return accueil();
  const lecons = LECONS.filter((l) => l.categorie === id);
  const contenu = [lien("‹ Retour", "#/"), el("h1", {}, c.nom)];

  if (id === "geographie") contenu.push(el("p", { class: "note" }, "Choisis une région pour pratiquer."), listeRegions());
  if (lecons.length) {
    contenu.push(el("ul", { class: "liste" }, ...lecons.map((l) => el("li", {}, el("a", { href: `#/l/${l.id}` },
      el("span", {}, l.titre), el("small", {}, memoire.terminees.includes(l.id) ? "Vu" : `${l.minutes} min`))))));
  } else if (id !== "geographie") {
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

/* ---------- Leçon ---------- */

function lecon(id) {
  const l = LECONS.find((x) => x.id === id);
  if (!l) return accueil();
  const c = CATEGORIES.find((x) => x.id === l.categorie);
  const etapes = [couverture, ...l.ecrans.map((e) => () => ecran(e)), ...l.quiz.map((q) => () => question(q)), discussion];

  const barres = el("div", { class: "barres", role: "img" }, ...etapes.slice(1).map(() => el("i")));
  const haut = el("header", { class: "haut" }, barres, el("div", { class: "outils" },
    el("a", { class: "icone", href: `#/c/${c.id}`, "aria-label": "Fermer la leçon" }, croix()), boutonMuet()));
  const piste = el("div", { class: "piste" });

  function couverture() {
    return el("section", { class: "ecran colore" }, dessin(l.couverture),
      el("p", { class: "note" }, `${c.nom}, ${l.minutes} minutes environ`), el("h1", { class: "titre" }, l.titre),
      el("p", { class: "geste" }, "‹ Glisse pour commencer"));
  }

  function ecran(e) {
    const batiments = l.ecrans.filter((x) => x.annee);
    return el("section", { class: "ecran" },
      e.nom ? el("div", { class: "fiche" }, el("h1", {}, e.nom), el("p", {}, `${e.annee}, ${e.architecte}`)) : null,
      el("p", { class: "lecture" }, e.texte),
      ...(e.recap
        ? [el("ol", { class: "recap" }, ...batiments.map((b) => el("li", {}, el("img", { src: b.photo.src, alt: "" }), el("b", {}, b.annee),
          el("span", {}, b.court ?? b.nom, el("small", {}, b.architecte)))))]
        : e.photo ? images(e) : [dessin(e.dessin)]));
  }

  // Toucher l'image passe du dessin à la photo, et inversement.
  function images(e) {
    const image = el("button", { type: "button", class: "image", "aria-pressed": "false", "aria-label": `Voir la photo : ${e.nom}` },
      dessin(e.dessin), el("img", { src: e.photo.src, alt: "", draggable: "false" }));
    const invite = el("span", {}, "Touche l’image pour voir la photo");
    const credit = el("span", { hidden: true }, ...mention(e.photo));
    image.addEventListener("click", () => {
      const photo = image.getAttribute("aria-pressed") !== "true";
      image.setAttribute("aria-pressed", String(photo));
      invite.hidden = photo;
      credit.hidden = !photo;
    });
    return [image, el("p", { class: "legende" }, invite, credit)];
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
      suite.replaceChildren(el("p", {}, el("strong", {}, juste ? "Oui. " : "Pas tout à fait. "), q.explication),
        ...(q.photo ? [el("p", { class: "credit" }, ...mention(q.photo))] : []));
      delete section.dataset.attend;
      suite.scrollIntoView({ block: "nearest", behavior: "smooth" });
    } }, t));
    // Tant qu'il n'y a pas de réponse, on ne peut pas glisser plus loin.
    const section = el("section", { class: "ecran", "data-attend": "oui" }, el("p", { class: "lecture" }, q.question),
      q.photo ? el("img", { class: "photo-quiz", src: q.photo.src, alt: "Photo du bâtiment à reconnaître", draggable: "false" }) : null,
      el("div", { class: "reponses" }, ...choix), suite);
    return section;
  }

  function discussion() {
    const avis = el("p", { class: "avis", role: "status" });
    const d = l.discussion;
    return el("section", { class: "ecran" }, el("h1", { class: "titre" }, "Pour en parler"),
      ...[["À raconter", d.raconter], ["À demander", d.demander], ["À débattre", d.debattre]].map(([t, x]) =>
        el("section", { class: "bulle" }, el("h2", {}, t), el("p", {}, x))),
      el("button", { type: "button", class: "second", clic: async () => {
        avis.textContent = await copier(d.approfondir) ? "Question copiée. Colle-la dans ton app Claude." : "La copie n’a pas marché. Réessaie.";
      } }, "Approfondir"), avis,
      el("a", { class: "bouton", href: `#/c/${c.id}` }, "Terminer"),
      el("h2", { class: "intertitre" }, "Sources"),
      el("ul", { class: "sources" }, ...l.sources.map(([t, u]) => el("li", {}, externe(t, u)))));
  }

  const aller = glisser(piste, etapes, (n) => {
    barres.setAttribute("aria-label", n ? `Étape ${n} sur ${etapes.length - 1}` : "Couverture");
    [...barres.children].forEach((b, i) => b.classList.toggle("fait", i < n));
    haut.classList.toggle("sur-couleur", n === 0);
    if (n === etapes.length - 1 && !memoire.terminees.includes(l.id)) {
      garder({ terminees: [...memoire.terminees, l.id] });
      navigator.storage?.persist?.();
    }
  });
  // Invisibles, pour VoiceOver et le clavier.
  const cachees = el("div", { class: "cachees" },
    el("button", { type: "button", clic: () => aller(-1) }, "Écran précédent"),
    el("button", { type: "button", clic: () => aller(1) }, "Écran suivant"));
  afficher([haut, piste, cachees], { classe: "lecon", tons: couleurs(c) });
}

/* ---------- Navigation ---------- */

function route() {
  const [, ou, id, mode] = location.hash.split("/");
  if (ou === "c") categorie(id);
  else if (ou === "l") lecon(id);
  else if (ou === "g") mode ? jeu(id, mode) : region(id);
  else if (ou === "choisir") choisir();
  else if (ou === "progression") progression();
  else if (ou === "reglages") reglages();
  else accueil();
}
appliquerCouleurs();
appliquerMode();
addEventListener("hashchange", route);
route();

if ("serviceWorker" in navigator) {
  // Quand une nouvelle version arrive, recharge l'accueil pour la montrer tout de suite.
  const dejaInstallee = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (dejaInstallee && !document.querySelector("#page.lecon")) location.reload();
  });
  navigator.serviceWorker.register("sw.js");
}
