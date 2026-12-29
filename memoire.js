// Tout reste dans l'iPhone : leçons terminées, sujets choisis, demandes, réglages, jeu.
const CLE = "connaissance";
const VIDE = { terminees: [], choix: [], demandes: [], muet: false,
  palette: "un", couleurs: {}, mode: "auto", geo: {} };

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
  garder({});
}
