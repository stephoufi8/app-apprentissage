// Le jeu de géographie : drapeaux, carte et capitales, région par région.
import { REGIONS } from "./geo/pays.js";
import { CATEGORIES } from "./couleurs.js";
import { memoire, garder } from "./memoire.js";
import { glisser } from "./glisser.js";
import { sonQuiz } from "./son.js";
import { afficher, boutonMuet, couleurs, croix, el, lien } from "./commun.js";

export const MODES = [
  { id: "drapeau", nom: "Drapeaux" },
  { id: "carte", nom: "Sur la carte" },
  { id: "capitale", nom: "Capitales" },
];
const SERIE = 10;
const teinte = () => CATEGORIES.find((c) => c.id === "geographie");

/* La mémoire du jeu : 1 ou 2 = réussi, 0 = raté, absent = jamais vu. */
const cle = (mode, p) => `${mode}:${p.id}`;
const note = (mode, p) => memoire.geo[cle(mode, p)];
const jouables = (r, mode) => (mode === "capitale" ? r.pays.filter((p) => p.capitale) : r.pays);
export function bilan(mode, regions = REGIONS) {
  const tous = regions.flatMap((r) => jouables(r, mode));
  return { total: tous.length, sus: tous.filter((p) => note(mode, p) > 0).length, rates: tous.filter((p) => note(mode, p) === 0).length };
}

export const jauge = (sus, total) => el("i", { class: "jauge", "aria-hidden": "true" }, el("i", { style: { width: `${(100 * sus) / total}%` } }));

export function listeRegions() {
  return el("ul", { class: "liste" }, ...REGIONS.map((r) => {
    const b = MODES.map((m) => bilan(m.id, [r]));
    const pct = Math.floor((100 * b.reduce((s, x) => s + x.sus, 0)) / b.reduce((s, x) => s + x.total, 0));
    return el("li", {}, el("a", { href: `#/g/${r.id}` }, el("span", {}, r.nom), el("small", {}, pct ? `${pct} %` : `${r.pays.length} pays`)));
  }));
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
  afficher([lien("‹ Géographie", "#/c/geographie"), el("h1", {}, r.nom), carte(k),
    el("ul", { class: "liste modes" }, ...MODES.map((m) => {
      const b = bilan(m.id, [r]);
      return el("li", {}, el("a", { href: `#/g/${id}/${m.id}` },
        el("span", {}, m.nom, b.rates ? el("small", {}, `${b.rates} à revoir`) : null),
        el("small", {}, `${b.sus} sur ${b.total}`), jauge(b.sus, b.total)));
    })),
  ], { style: couleurs(teinte()) });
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
  if (!r || !MODES.some((m) => m.id === mode)) { location.hash = "#/c/geographie"; return; }
  const ici = location.hash;
  const k = await chargerCarte(id);
  if (location.hash !== ici) return;

  const serie = choisirSerie(r, mode);
  const reussis = new Set(), rates = new Set();
  const etapes = serie.map((p) => () => question(p));
  let faites = 0;
  const barres = el("div", { class: "barres", role: "img" });
  const haut = el("header", { class: "haut" }, barres, el("div", { class: "outils" },
    el("a", { class: "icone", href: `#/g/${id}`, "aria-label": "Fermer le jeu" }, croix()), boutonMuet()));
  const piste = el("div", { class: "piste" });

  function question(p) {
    const suite = el("div", { class: "suite", role: "status" });
    const options = propositions(r, mode, p);
    const boutons = options.map((x) => el("button", { type: "button", class: "choix", clic: () => repondre(x) }, mode === "capitale" ? x.capitale : x.nom));
    const section = el("section", { class: "ecran jeu", "data-attend": "oui" },
      ...(mode === "capitale"
        ? [el("div", { class: "nom-pays" }, drapeau(p, "mini"), el("h1", {}, p.nom)), el("p", { class: "lecture" }, "Quelle est la capitale ?")]
        : [el("p", { class: "lecture" }, mode === "carte" ? "Quel est ce pays ?" : "À quel pays est ce drapeau ?"), mode === "carte" ? carte(k, p.id) : drapeau(p)]),
      el("div", { class: "reponses" }, ...boutons), suite);

    function repondre(x) {
      const juste = x === p;
      sonQuiz(juste);
      boutons.forEach((b, i) => {
        b.disabled = true;
        if (options[i] === p) b.classList.add("bonne");
        else if (options[i] === x) b.classList.add("ratee");
        else b.hidden = true;
      });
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
      const capitale = p.capitale && mode !== "capitale" ? ` Capitale : ${p.capitale}.` : "";
      suite.replaceChildren(el("p", {}, el("strong", {}, juste ? "Oui. " : "Pas tout à fait. "),
        mode === "capitale" ? `${p.nom} : ${p.capitale}.` : `${p.nom}.${capitale}`, p.note ? ` ${p.note}` : ""),
        mode === "carte" ? drapeau(p, "mini") : carte(k, p.id));
    }
    return section;
  }

  function fin() {
    navigator.storage?.persist?.();
    const b = bilan(mode, [r]);
    return el("section", { class: "ecran" }, el("h1", { class: "titre" }, rates.size ? `${reussis.size} sur ${serie.length} du premier coup` : "Tout bon du premier coup"),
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
