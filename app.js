import { CATEGORIES, appliquerCouleurs } from "./couleurs.js";
import { SUJETS, CHOISIS } from "./sujets.js";
import { LECONS } from "./lecons/index.js";
import { memoire, garder } from "./memoire.js";
import { glisser } from "./glisser.js";
import { sonQuiz } from "./son.js";
import { VIGNETTES } from "./lecons/vignettes.js";
import { afficher, boutonMuet, chevron, copier, couleurs, croix, dessin, el, externe, loupe, mention, pluriel, simplifier } from "./commun.js";
import { REGIONS } from "./geo/pays.js";
import { etatRegion, jeu, region, vignetteRegion } from "./geographie.js";
import { appliquerMode, reglages } from "./reglages.js";
import { gagnerLecon, progression, rattraper } from "./progression.js";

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

// Un carré illustré, avec le titre et une ligne dessous. Sans lien, la leçon est à venir.
function tuile({ image, titre, sous, href, style, vue }) {
  const contenu = [el("span", { class: "vignette" }, image, vue ? el("i", { class: "vue", role: "img", "aria-label": "Terminée" }) : null, href ? null : el("em", {}, "À venir")),
    el("b", {}, titre), el("small", {}, sous)];
  return el("li", { style }, href ? el("a", { class: "tuile", href }, ...contenu) : el("div", { class: "tuile" }, ...contenu));
}

// Tout ce qu'on peut ouvrir ou attendre, avec les mots qui servent à la recherche.
function catalogue() {
  return CATEGORIES.flatMap((c) => {
    const style = couleurs(c);
    const pretes = LECONS.filter((l) => l.categorie === c.id).map((l) => ({
      c, style, pret: true, image: dessin(l.couverture.replace("var(--fond)", "var(--clair)")), titre: l.titre, sous: `${l.minutes} min`, href: `#/l/${l.id}`, vue: memoire.terminees.includes(l.id),
      mots: [c.nom, l.titre, ...l.ecrans.flatMap((e) => [e.nom, e.architecte, e.annee, e.texte])],
    }));
    const regions = c.id !== "geographie" ? [] : REGIONS.map((r) => ({
      c, style, pret: true, image: vignetteRegion(r), titre: r.nom, sous: etatRegion(r), href: `#/g/${r.id}`,
      mots: [c.nom, r.nom, "drapeaux capitales cartes pays", ...r.pays.flatMap((p) => [p.nom, p.capitale])],
    }));
    const venir = (CHOISIS[c.id] ?? []).map((x) => ({ c, style, image: dessin(VIGNETTES[x.image]), titre: x.titre, sous: x.sous, mots: [c.nom, x.titre, x.sous] }));
    return [...pretes, ...regions, ...venir];
  });
}
let derniereRecherche = "";
const tuiles = (liste) => el("ul", { class: "tuiles" }, ...liste.map(tuile));

function categorie(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  if (!c) return accueil();
  const liste = catalogue().filter((x) => x.c === c);
  afficher([el("header", { class: "tete" }, el("a", { class: "icone", href: "#/", "aria-label": "Retour" }, chevron()), el("h1", {}, c.nom)), tuiles(liste)], { style: couleurs(c) });
}

/* ---------- Chercher ---------- */

function chercher() {
  const tout = catalogue();
  const idees = Object.entries(SUJETS).flatMap(([id, l]) => l.map((s) => ({ s, c: CATEGORIES.find((c) => c.id === id) })));
  // Les demandes notées dans une ancienne version restent visibles.
  const demandes = [...memoire.demandes, ...memoire.choix.filter((s) => idees.some((x) => x.s === s))];
  const resultats = el("div", { class: "resultats" });
  const champ = el("input", { type: "search", id: "recherche", value: derniereRecherche, autocomplete: "off", autocorrect: "off", enterkeyhint: "search", placeholder: "Chercher une leçon", "aria-label": "Chercher une leçon" });
  const section = (titre, contenu) => [el("h2", { class: "intertitre" }, titre), contenu];
  const texte = (liste) => el("ul", { class: "liste" }, ...liste.map((x) => el("li", {}, el("div", {}, el("span", {}, x)))));

  function montrer() {
    derniereRecherche = champ.value;
    const mots = simplifier(champ.value).split(" ").filter(Boolean);
    const garde = (...t) => { const s = " " + simplifier(t.filter(Boolean).join(" ")); return mots.every((m) => s.includes(" " + m)); };
    const trouve = tout.filter((x) => garde(...x.mots));
    // Les régions du jeu n'apparaissent que si on les cherche.
    const pretes = trouve.filter((x) => x.pret && (mots.length || x.c.id !== "geographie")), venir = trouve.filter((x) => !x.pret);
    const autres = idees.filter((x) => garde(x.c.nom, x.s)).map((x) => x.s);
    const contenu = [
      ...(pretes.length ? section("Prêtes", tuiles(pretes)) : []),
      ...(venir.length ? section("À venir", tuiles(venir)) : []),
      ...(!mots.length && demandes.length ? section("Tes demandes", texte(demandes)) : []),
      ...(autres.length ? section("Idées pas encore choisies", texte(autres)) : []),
    ];
    if (!contenu.length) contenu.push(el("p", { class: "note rien", role: "status" }, "Aucune leçon là-dessus pour l’instant. Demande-la dans la discussion du projet."));
    resultats.replaceChildren(...contenu);
  }
  champ.addEventListener("input", montrer);
  const barre = el("form", { class: "recherche", role: "search" }, loupe(), champ);
  // La touche « rechercher » ferme le clavier.
  barre.addEventListener("submit", (e) => { e.preventDefault(); champ.blur(); });
  montrer();
  afficher([el("h1", {}, "Chercher"), barre, resultats], { onglet: "#/chercher" });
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
  const gain = el("p", { class: "gain", hidden: true });
  let justes = 0;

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
      if (juste) justes++;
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
    return el("section", { class: "ecran" }, gain, el("h1", { class: "titre" }, "Pour en parler"),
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
      const points = gagnerLecon(l, justes === l.quiz.length);
      gain.textContent = `+${points} points${justes === l.quiz.length ? ", quiz parfait" : ""}`;
      gain.hidden = false;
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
  else if (ou === "chercher") chercher();
  else if (ou === "progression") progression();
  else if (ou === "reglages") reglages();
  else accueil();
}
rattraper();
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
