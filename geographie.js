// Le jeu de géographie : drapeaux, carte et capitales, région par région.
import { REGIONS } from "./geo/pays.js";
import { SILHOUETTES } from "./geo/silhouettes.js";
import { corriger } from "./geo/reponses.js";
import { CATEGORIES } from "./couleurs.js";
import { memoire, garder } from "./memoire.js";
import { glisser } from "./glisser.js";
import { sonQuiz } from "./son.js";
import { gagnerSerie, jourDe } from "./progression.js";
import { afficher, couleurs, croix, el, lien } from "./commun.js";

// Trois niveaux : quatre choix, la liste de toute la région, ou la réponse à écrire.
// Chaque niveau garde ses propres résultats, sous « mode:pays ». Ne pas renommer ces modes.
const MODES = [
  { id: "drapeau", nom: "Drapeaux" },
  { id: "carte", nom: "Sur la carte" },
  { id: "capitale", nom: "Capitales" },
];
const avecPrefixe = (x) => MODES.map((m) => ({ id: x + m.id, nom: m.nom }));
const NIVEAUX = [
  { id: "facile", nom: "Niveau 1", aide: "Quatre choix de réponse.", modes: MODES },
  { id: "moyen", nom: "Niveau 2", aide: "La réponse est dans une liste de toute la région.", modes: avecPrefixe("l-") },
  { id: "difficile", nom: "Niveau 3", aide: "Tu écris la réponse.", modes: [...avecPrefixe("e-"), { id: "e-melange", nom: "Tout mélangé" }] },
];
const TOUS = NIVEAUX.flatMap((n) => n.modes);
const SERIE = 10;
const teinte = () => CATEGORIES.find((c) => c.id === "geographie");

/* La mémoire du jeu : 1 ou 2 = réussi, 0 = raté, absent = jamais vu. */
const cle = (mode, p) => `${mode}:${p.id}`;
const note = (mode, p) => memoire.geo[cle(mode, p)];
const jouables = (r, mode) => (mode.endsWith("capitale") ? r.pays.filter((p) => p.capitale) : r.pays);
function bilan(mode, r) {
  const tous = jouables(r, mode);
  return { total: tous.length, sus: tous.filter((p) => note(mode, p) > 0).length, rates: tous.filter((p) => note(mode, p) === 0).length };
}

const jauge = (sus, total) => el("i", { class: "jauge", "aria-hidden": "true" }, el("i", { style: { width: `${(100 * sus) / total}%` } }));

export function etatRegion(r) {
  const b = TOUS.map((m) => bilan(m.id, r));
  const pct = Math.floor((100 * b.reduce((s, x) => s + x.sus, 0)) / b.reduce((s, x) => s + x.total, 0));
  return pct ? `${pct} % acquis${aRefaire(r) ? ", à refaire" : ""}` : `${r.pays.length} pays`;
}

/* ---------- Le rappel du mois ---------- */

const commencee = (r) => TOUS.some((m) => r.pays.some((p) => note(m.id, p) !== undefined));
// Le jour de la dernière série dans cette région, ou "" si on ne le sait pas.
const derniere = (r) => memoire.regions[r.id] ?? memoire.journal.findLast((e) => e.c === "geographie")?.d ?? "";
const aRefaire = (r) => commencee(r) && derniere(r) <= jourDe(new Date(Date.now() - 30 * 864e5));

// Une région à refaire, même si tout est réussi : une fois par mois, et chaque région après 30 jours.
export function rappel() {
  const ordre = REGIONS.filter(commencee).sort((a, b) => derniere(a).localeCompare(derniere(b)));
  const vieille = ordre.find(aRefaire);
  if (vieille) return vieille;
  const mois = jourDe(new Date()).slice(0, 7);
  const faite = memoire.journal.some((e) => e.c === "geographie" && e.d.startsWith(mois)) || Object.values(memoire.regions).some((d) => d.startsWith(mois));
  return faite ? null : ordre[0] ?? REGIONS[0];
}

export function vignetteRegion(r) {
  const s = svg("svg", { viewBox: "0 0 200 226", "aria-hidden": "true" });
  s.append(svg("path", { d: SILHOUETTES[r.id], class: "pays" }));
  return el("div", { class: "geocarte" }, s);
}

/* ---------- Cartes ---------- */

const cartes = {};
async function chargerCarte(id) {
  return (cartes[id] ??= await (await fetch(`geo/carte-${id}.json`)).json());
}

const svg = (nom, attributs) => {
  const e = document.createElementNS("http://www.w3.org/2000/svg", nom);
  for (const [k, v] of Object.entries(attributs)) e.setAttribute(k, v);
  return e;
};

// Avec un pays : la carte se centre dessus. Sans pays : toute la région.
function carte(k, id) {
  const p = k.pays[id];
  const s = svg("svg", { viewBox: (p?.v ?? k.v).join(" "), preserveAspectRatio: p ? "xMidYMid slice" : "xMidYMid meet", "aria-hidden": "true" });
  const reste = Object.entries(k.pays).filter(([x]) => x !== id).map(([, x]) => x.d).join("");
  s.append(svg("path", { d: k.autour + (p ? reste : ""), class: "terre" }));
  s.append(svg("path", { d: p ? p.d : reste, class: "pays" }));
  if (p?.rond) s.append(svg("circle", { cx: p.rond[0], cy: p.rond[1], r: p.rond[2], class: "rond" }));
  return el("div", { class: "geocarte" }, s);
}

const drapeau = (p, classe = "drapeau") => el("img", { class: classe, src: `geo/drapeaux/${p.id}.webp`, alt: "", draggable: "false" });

/* ---------- Une région ---------- */

export async function region(id) {
  const r = REGIONS.find((x) => x.id === id);
  if (!r) { location.hash = "#/c/geographie"; return; }
  const ici = location.hash;
  const k = await chargerCarte(id);
  if (location.hash !== ici) return;
  const niveaux = el("div", { class: "segments", role: "group", "aria-label": "Niveau" });
  const aide = el("p", { class: "note" });
  const jeux = el("ul", { class: "liste modes" });
  function rafraichir() {
    const niveau = NIVEAUX.find((n) => n.id === memoire.niveau) ?? NIVEAUX[0];
    aide.textContent = niveau.aide;
    niveaux.replaceChildren(...NIVEAUX.map((n) =>
      el("button", { type: "button", "aria-pressed": String(n === niveau), clic: () => { garder({ niveau: n.id }); rafraichir(); } }, n.nom)));
    jeux.replaceChildren(...niveau.modes.map((m) => {
      const b = bilan(m.id, r);
      return el("li", {}, el("a", { href: `#/g/${id}/${m.id}` },
        el("span", {}, m.nom, b.rates ? el("small", {}, `${b.rates} à revoir`) : null),
        el("small", {}, `${b.sus} sur ${b.total}`), jauge(b.sus, b.total)));
    }));
  }
  rafraichir();
  afficher([lien("‹ Géographie", "#/c/geographie"), el("h1", {}, r.nom), carte(k), niveaux, aide, jeux], { style: couleurs(teinte()) });
}

/* ---------- Le jeu ---------- */

const melanger = (t) => {
  for (let i = t.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [t[i], t[j]] = [t[j], t[i]];
  }
  return t;
};

// D'abord les ratés, puis quelques nouveaux, puis ceux à consolider.
export function choisirSerie(r, mode) {
  const tous = jouables(r, mode);
  const avec = (n) => melanger(tous.filter((p) => note(mode, p) === n));
  const nouveaux = tous.filter((p) => note(mode, p) === undefined);
  const serie = avec(0).slice(0, 5);
  serie.push(...avec(1).slice(0, 2));
  serie.push(...nouveaux.slice(0, SERIE - serie.length));
  for (const p of [...avec(0), ...avec(1), ...avec(2)]) if (serie.length < SERIE && !serie.includes(p)) serie.push(p);
  return melanger(serie);
}

function propositions(r, mode, p) {
  const tous = jouables(r, mode);
  const i = tous.indexOf(p);
  const debut = Math.max(0, Math.min(i - 8, tous.length - 17));
  const voisins = tous.slice(debut, debut + 17).filter((x) => x !== p);
  return melanger([p, ...melanger(voisins).slice(0, 3)]);
}

export async function jeu(id, mode) {
  const r = REGIONS.find((x) => x.id === id);
  if (!r || !TOUS.some((m) => m.id === mode)) { location.hash = "#/c/geographie"; return; }
  const ici = location.hash;
  const k = await chargerCarte(id);
  if (location.hash !== ici) return;

  const serie = choisirSerie(r, mode);
  const reussis = new Set(), rates = new Set();
  const etapes = serie.map((p) => () => question(p));
  let faites = 0;
  const barres = el("div", { class: "barres", role: "img" });
  const haut = el("header", { class: "haut" }, barres, el("div", { class: "outils" },
    el("a", { class: "icone", href: `#/g/${id}`, "aria-label": "Fermer le jeu" }, croix())));
  const piste = el("div", { class: "piste" });

  function question(p) {
    // Une série mélangée tire au hasard ce qu'elle demande.
    const type = mode === "e-melange"
      ? melanger(p.capitale ? ["drapeau", "carte", "capitale", "inverse"] : ["drapeau", "carte"])[0]
      : mode.replace(/^[el]-/, "");
    const attendu = type === "capitale" ? "capitale" : "nom";
    const suite = el("div", { class: "suite", role: "status" });
    const reponses = el("div", { class: "reponses" });
    const enonce = {
      drapeau: () => [el("p", { class: "lecture" }, "À quel pays est ce drapeau ?"), drapeau(p)],
      carte: () => [el("p", { class: "lecture" }, "Quel est ce pays ?"), carte(k, p.id)],
      capitale: () => [el("div", { class: "nom-pays" }, drapeau(p, "mini"), el("h1", {}, p.nom)), el("p", { class: "lecture" }, "Quelle est la capitale ?")],
      inverse: () => [el("div", { class: "nom-pays" }, el("h1", {}, p.capitale)), el("p", { class: "lecture" }, "De quel pays est-ce la capitale ?")],
    }[type]();
    const ligne = (t, c) => el("p", { class: `choix ${c}` }, t);
    const section = el("section", { class: "ecran jeu", "data-attend": "oui" }, ...enonce, reponses, suite);
    if (mode.startsWith("e-")) champLibre();
    else if (mode.startsWith("l-")) listeDeroulante();
    else choixMultiple();
    return section;

    function choixMultiple() {
      const options = propositions(r, mode, p);
      const boutons = options.map((x) => el("button", { type: "button", class: "choix", clic: () => {
        boutons.forEach((b, i) => {
          b.disabled = true;
          if (options[i] === p) b.classList.add("bonne");
          else if (options[i] === x) b.classList.add("ratee");
          else b.hidden = true;
        });
        conclure(x === p);
      } }, x[attendu]));
      reponses.append(...boutons);
    }

    // Toute la région, en ordre alphabétique.
    function listeDeroulante() {
      const noms = jouables(r, mode).map((x) => x[attendu]).sort((a, b) => a.localeCompare(b, "fr"));
      const liste = el("select", { "aria-label": "Ta réponse" },
        el("option", { value: "" }, attendu === "capitale" ? "Choisis la capitale" : "Choisis le pays"), ...noms.map((n) => el("option", { value: n }, n)));
      const valider = el("button", { type: "button", class: "ajouter", disabled: true, clic: () => {
        const juste = liste.value === p[attendu];
        reponses.replaceChildren(...(juste ? [] : [ligne(liste.value, "ratee")]), ligne(p[attendu], "bonne"));
        conclure(juste);
      } }, "OK");
      liste.addEventListener("change", () => { valider.disabled = !liste.value; });
      reponses.append(el("div", { class: "ecrire derouler" }, liste, valider));
    }

    function champLibre() {
      const champ = el("input", { type: "text", autocomplete: "off", autocorrect: "off", autocapitalize: "words", spellcheck: "false", enterkeyhint: "done",
        "aria-label": "Ta réponse", placeholder: attendu === "capitale" ? "Écris la capitale" : "Écris le pays" });
      const formulaire = el("form", { class: "ecrire" }, champ, el("button", { type: "submit", class: "ajouter" }, "OK"));
      const passer = el("button", { type: "button", class: "passer", clic: () => finir("") }, "Je ne sais pas");
      formulaire.addEventListener("submit", (e) => {
        e.preventDefault();
        if (champ.value.trim()) finir(champ.value.trim());
        else champ.focus();
      });
      function finir(texte) {
        champ.blur();
        const resultat = texte ? corriger(texte, p, attendu) : "non";
        reponses.replaceChildren(...[texte && resultat === "non" ? ligne(texte, "ratee") : null, ligne(p[attendu], "bonne")].filter(Boolean));
        conclure(resultat !== "non", resultat === "presque" ? "Presque la bonne orthographe. " : "");
      }
      reponses.append(formulaire, passer);
    }

    function conclure(juste, remarque = "") {
      sonQuiz(juste);
      // Raté : la question revient à la fin de la série, et dans une prochaine partie.
      if (juste) {
        if (!rates.has(p)) {
          reussis.add(p);
          garder({ geo: { ...memoire.geo, [cle(mode, p)]: Math.min(2, (note(mode, p) ?? 0) + 1) } });
        }
      } else {
        rates.add(p);
        garder({ geo: { ...memoire.geo, [cle(mode, p)]: 0 } });
        etapes.push(() => question(p));
      }
      if (++faites === etapes.length) etapes.push(fin);
      dessinerBarres();
      delete section.dataset.attend;
      section.scrollTop = 0;
      const capitale = p.capitale && type !== "capitale" ? ` Capitale : ${p.capitale}.` : "";
      suite.replaceChildren(el("p", {}, el("strong", {}, juste ? "Oui. " : "Pas tout à fait. "), remarque,
        type === "capitale" ? `${p.nom} : ${p.capitale}.` : `${p.nom}.${capitale}`, p.note ? ` ${p.note}` : ""),
        type === "carte" ? drapeau(p, "mini") : carte(k, p.id));
    }
  }

  function fin() {
    navigator.storage?.persist?.();
    const b = bilan(mode, r);
    garder({ regions: { ...memoire.regions, [id]: jourDe(new Date()) } });
    const points = gagnerSerie();
    return el("section", { class: "ecran" }, points ? el("p", { class: "gain" }, `+${points} points`) : null, el("h1", { class: "titre" }, rates.size ? `${reussis.size} sur ${serie.length} du premier coup` : "Tout bon du premier coup"),
      el("p", { class: "note" }, `Tu connais ${b.sus} sur ${b.total} dans cette région.`), jauge(b.sus, b.total),
      rates.size ? el("h2", { class: "intertitre" }, "À revoir") : null,
      rates.size ? el("ul", { class: "recap" }, ...[...rates].map((p) => el("li", {}, drapeau(p, "mini"), el("span", {}, p.nom, el("small", {}, p.capitale ?? ""))))) : null,
      el("button", { type: "button", class: "bouton pousse", clic: () => jeu(id, mode) }, "Encore une série"),
      el("a", { class: "bouton second", href: `#/g/${id}` }, "Terminer"));
  }

  let ou = 0;
  function dessinerBarres() {
    const n = etapes.at(-1) === fin ? etapes.length - 1 : etapes.length;
    barres.replaceChildren(...Array.from({ length: n }, (_, i) => el("i", { class: i <= ou ? "fait" : "" })));
    barres.setAttribute("aria-label", `Question ${Math.min(ou + 1, n)} sur ${n}`);
  }
  const aller = glisser(piste, etapes, (n) => { ou = n; dessinerBarres(); });
  const cachees = el("div", { class: "cachees" },
    el("button", { type: "button", clic: () => aller(-1) }, "Écran précédent"),
    el("button", { type: "button", clic: () => aller(1) }, "Écran suivant"));
  afficher([haut, piste, cachees], { classe: "lecon", tons: couleurs(teinte()) });
}
