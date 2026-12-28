// Chaque catégorie a deux couleurs : le fond de sa carte et son dessin.
export const CATEGORIES = [
  { nom: "Histoire",     fond: "#414C33", dessin: "#C6ADF6" },
  { nom: "Art",          fond: "#ECA3A3", dessin: "#045EF2" },
  { nom: "Cinéma",       fond: "#E2582E", dessin: "#ECA3A3" },
  { nom: "Littérature",  fond: "#C6ADF6", dessin: "#E2582E" },
  { nom: "Architecture", fond: "#045EF2", dessin: "#C6ADF6" },
  { nom: "Politique",    fond: "#D4FB74", dessin: "#414C33" },
  { nom: "Culture",      fond: "#8D8E8D", dessin: "#D4FB74" },
  { nom: "Général",      fond: "#ECA3A3", dessin: "#414C33" },
];

function luminance(hex) {
  const [r, v, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * v + 0.0722 * b;
}

export function contraste(a, b) {
  const [clair, sombre] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (clair + 0.05) / (sombre + 0.05);
}

// Garde la couleur voulue si elle se lit bien, sinon passe au noir ou au blanc.
export function texteLisible(fond, voulue) {
  if (contraste(fond, voulue) >= 4.5) return voulue;
  return contraste(fond, "#161616") >= contraste(fond, "#FFFFFF") ? "#161616" : "#FFFFFF";
}
