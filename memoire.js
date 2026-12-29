// Tout reste dans l'iPhone : leçons terminées, sujets choisis, demandes, réglages, jeu.
// Pour ne jamais perdre la progression d'une mise à jour à l'autre : ne pas renommer CLE,
// ni l'id d'une leçon, d'une catégorie ou d'un pays. Les nouveautés s'ajoutent à côté.
const CLE = "connaissance";
const VIDE = { terminees: [], choix: [], demandes: [], sansSon: false, sonJuste: "clochette", sonFaux: "grave", vert: "fonce",
  palette: "un", couleurs: {}, mode: "auto", geo: {}, niveau: "facile", journal: [] };

function lire() {
  try { return { ...structuredClone(VIDE), ...JSON.parse(localStorage.getItem(CLE)) }; }
  catch { return structuredClone(VIDE); }
}

export const memoire = lire();

export function garder(changements) {
  Object.assign(memoire, changements);
  localStorage.setItem(CLE, JSON.stringify(memoire));
}

// Remplace tout par une copie sauvegardée, en ne gardant que ce que l'app connaît.
export function restaurer(texte) {
  const copie = JSON.parse(texte);
  for (const [k, v] of Object.entries(VIDE)) {
    const bon = k in copie && typeof copie[k] === typeof v && Array.isArray(copie[k]) === Array.isArray(v) && copie[k] !== null;
    memoire[k] = bon ? copie[k] : structuredClone(v);
  }
  memoire.journal = memoire.journal.filter((e) => e && typeof e.d === "string" && typeof e.c === "string" && Number.isFinite(e.p));
  garder({});
}
