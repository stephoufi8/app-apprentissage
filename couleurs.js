// Une seule couleur par catégorie. Elles se suivent comme un dégradé :
// les verts, puis les couleurs chaudes, les violets, les bleus et le gris.
export const CATEGORIES = [
  { id: "histoire",     nom: "Histoire",     fond: "#414C33" },
  { id: "art",          nom: "Art",          fond: "#D4FB74" },
  { id: "cinema",       nom: "Cinéma",       fond: "#E2582E" },
  { id: "litterature",  nom: "Littérature",  fond: "#ECA3A3" },
  { id: "architecture", nom: "Architecture", fond: "#C6ADF6" },
  { id: "politique",    nom: "Politique",    fond: "#8EA0F5" },
  { id: "culture",      nom: "Culture",      fond: "#045EF2" },
  { id: "general",      nom: "Général",      fond: "#A3A4A3" },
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

// Noir ou blanc, selon ce qui se lit le mieux sur le fond.
export const texteLisible = (fond) =>
  contraste(fond, "#161616") >= contraste(fond, "#FFFFFF") ? "#161616" : "#FFFFFF";
