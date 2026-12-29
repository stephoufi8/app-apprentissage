// Tout reste dans l'iPhone : leçons terminées, sujets choisis, demandes, muet.
const CLE = "connaissance";
const VIDE = { terminees: [], choix: [], demandes: [], muet: false };

function lire() {
  try { return { ...VIDE, ...JSON.parse(localStorage.getItem(CLE)) }; }
  catch { return { ...VIDE }; }
}

export const memoire = lire();

export function garder(changements) {
  Object.assign(memoire, changements);
  localStorage.setItem(CLE, JSON.stringify(memoire));
}
