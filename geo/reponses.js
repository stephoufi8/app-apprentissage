// Corrige une réponse écrite : accents, majuscules et petites fautes sont pardonnés,
// mais jamais au point de confondre deux pays (Niger et Nigeria, Iran et Irak).
import { REGIONS } from "./pays.js";
import { simplifier } from "../commun.js";

// Autres noms acceptés.
const AUTRES = {
  nom: {
    cd: ["RDC", "RD Congo", "Congo-Kinshasa", "Zaïre"], cg: ["Congo-Brazzaville", "République du Congo"], us: ["États-Unis d’Amérique", "USA", "US"],
    gb: ["Grande-Bretagne", "UK"], cz: ["République tchèque"], mm: ["Birmanie", "Myanmar", "Birmanie Myanmar"], sz: ["Swaziland"], cv: ["Cabo Verde"], mu: ["Île Maurice"],
    nl: ["Hollande"], va: ["Cité du Vatican", "Saint-Siège"], by: ["Bélarus"], kg: ["Kirghizstan"], tl: ["Timor-Leste", "Timor"], ae: ["Émirats", "EAU"],
    kr: ["République de Corée"], cf: ["Centrafrique"], pw: ["Palau"], sv: ["El Salvador"], mk: ["Macédoine"], sr: ["Surinam"], fm: ["États fédérés de Micronésie"],
    ba: ["Bosnie"], kn: ["Saint-Kitts-et-Nevis"], vc: ["Saint-Vincent"], st: ["Sao Tomé"], ag: ["Antigua"], tt: ["Trinidad-et-Tobago", "Trinité"], pg: ["Papouasie"], sb: ["Salomon"], mh: ["Marshall"], za: ["République sud-africaine"],
  },
  capitale: {
    us: ["Washington DC"], mx: ["Mexico City"], cn: ["Beijing"], ua: ["Kyiv"], in: ["Delhi"], bo: ["La Paz"], lk: ["Kotte", "Sri Jayawardenapura", "Colombo"], za: ["Le Cap", "Bloemfontein"],
    va: ["Vatican"], kw: ["Koweït City"], pa: ["Panama City"], gt: ["Guatemala City"], bn: ["Bandar"], ki: ["Tarawa"], gq: ["La Paz"], mn: ["Ulan Bator"], bd: ["Dhaka"], ch: ["Bern"],
    dj: ["Djibouti-ville"], sm: ["Ville de Saint-Marin"], ad: ["Andorra la Vella"], md: ["Kichinev"], mm: ["Nay Pyi Taw"], gd: ["Saint George’s"], ag: ["Saint-Jean"], om: ["Muscat"],
  },
};

const nettoyer = (t) => simplifier(t).replace(/^(le|la|les|l|the) /, "").replace(/\bst\b/g, "saint").replace(/\bste\b/g, "sainte").replace(/ (et|and) /g, " ").replace(/ /g, "");

// Nombre de lettres à changer, ajouter, enlever ou inverser.
function ecart(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}

const formes = (p, quoi) => [p[quoi].replace(/ \(.*/, ""), ...(AUTRES[quoi][p.id] ?? [])].map(nettoyer);

// "oui", "presque" (petite faute) ou "non".
export function corriger(texte, p, quoi) {
  const t = nettoyer(texte);
  if (!t) return "non";
  const distance = (x) => Math.min(...formes(x, quoi).map((f) => ecart(t, f)));
  const d = distance(p);
  if (d === 0) return "oui";
  const permis = t.length < 4 ? 0 : t.length < 8 ? 1 : 2;
  if (d > permis) return "non";
  const autre = REGIONS.flatMap((r) => r.pays).some((x) => x !== p && x[quoi] && distance(x) <= d);
  return autre ? "non" : "presque";
}
