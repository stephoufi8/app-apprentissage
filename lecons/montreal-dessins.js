// Dessins de la leçon, tous en tons de la couleur de la catégorie :
// --fond, --clair, --moyen et --profond (voir style.css).
const F = "var(--fond)", C = "var(--clair)", M = "var(--moyen)", P = "var(--profond)", B = "#FFFFFF";

const r = (x, y, l, h, c, plus = "") => `<rect x="${x}" y="${y}" width="${l}" height="${h}" fill="${c}" ${plus}/>`;
const p = (d, c, plus = "") => `<path d="${d}" fill="${c}" ${plus}/>`;
const trait = (d, c, l) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"/>`;
const rangee = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
// Une grille de fenêtres.
const grille = (x, y, cols, rangs, l, h, ex, ey, c) => rangee(cols, (i) => rangee(rangs, (j) => r(x + i * ex, y + j * ey, l, h, c)));
const ogive = (x, y, l, h, c) => p(`M${x} ${y}V${y - h + l * .8}Q${x} ${y - h + l * .2} ${x + l / 2} ${y - h}Q${x + l} ${y - h + l * .2} ${x + l} ${y - h + l * .8}V${y}z`, c);

const cadre = (titre, contenu) => `
<svg viewBox="0 0 346 320" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${titre}">
  ${r(0, 0, 346, 320, F)}${contenu}${r(0, 290, 346, 30, P)}
</svg>`;
// Chaque bâtiment est dessiné autour de x = 0, avec le sol à y = 0.
const poser = (b, x = 173, e = 1) => `<g transform="translate(${x} 290) scale(${e})">${b}</g>`;

const creneaux = (x) => rangee(4, (i) => r(x + i * 17, -244, 9, 14, C));
const tourNotreDame = (x) => r(x, -232, 60, 232, C) + creneaux(x) + ogive(x + 20, -160, 20, 54, M) + ogive(x + 20, -96, 20, 42, M)
  + r(x, -168 + 80, 60, 4, M) + ogive(x + 13, 0, 34, 66, P);
const notreDame = r(-50, -176, 100, 176, C) + p("M-50 -176L0 -206L50 -176z", C) + r(-50, -92, 100, 4, M)
  + [-42, -12, 18].map((x) => ogive(x, 0, 24, 72, P)).join("") + [-36, -9, 18].map((x) => ogive(x, -108, 18, 44, M)).join("")
  + tourNotreDame(-110) + tourNotreDame(50);

const colonnes = (x, y, n, h, ex) => rangee(n, (i) => r(x + i * ex, y, 7, h, B));
const sunLife = r(-62, -238, 124, 60, C) + r(-90, -180, 180, 80, C) + r(-132, -102, 264, 102, C)
  + r(-66, -240, 132, 7, B) + r(-94, -184, 188, 7, B) + r(-137, -106, 274, 8, B)
  + grille(-54, -226, 7, 3, 9, 11, 16.5, 16, M) + grille(-80, -168, 10, 4, 9, 11, 16.7, 15, M)
  + r(-122, -92, 244, 68, M) + colonnes(-122, -92, 14, 68, 18.2) + r(-132, -24, 264, 24, C) + r(-14, -20, 28, 20, P);

const aile = (x) => r(x, -74, 100, 74, C) + rangee(8, (i) => r(x + 7 + i * 11.6, -64, 5, 54, M));
const udem = aile(-140) + aile(40) + r(-62, -104, 40, 104, B) + r(22, -104, 40, 104, B)
  + rangee(3, (i) => r(-55 + i * 11, -94, 5, 84, M) + r(29 + i * 11, -94, 5, 84, M))
  + r(-24, -208, 48, 208, C) + rangee(4, (i) => r(-17 + i * 10, -196, 4, 140, M)) + r(-28, -212, 56, 8, B)
  + r(-16, -228, 32, 18, C) + p("M-16 -228Q-16 -250 0 -250Q16 -250 16 -228z", P) + r(-9, -34, 18, 34, P);

const etages = (x, l, n, c, h = 5, ey = 9.6, y0 = -218) => rangee(n, (i) => r(x, y0 + i * ey, l, h, c));
const pvm = r(-84, -224, 54, 224, M) + r(30, -224, 54, 224, M) + etages(-80, 46, 21, F) + etages(34, 46, 21, F)
  + r(-34, -232, 68, 232, C) + etages(-28, 56, 22, P, 5, 9.6, -224) + r(-34, -18, 68, 18, C) + r(-16, -242, 32, 10, P);
const phare = p("M173 45L346 6V40z", B, 'opacity=".55"') + p("M173 45L0 10V42z", B, 'opacity=".55"');
const planCroix = `<g>${r(268, 206, 62, 62, C, 'rx="12"')}${p("M291 214H307V229H322V245H307V260H291V245H276V229H291z", P)}</g>`;

const bloc = (y, h, n) => r(-42, y, 84, h, P) + rangee(n, (i) => r(-36, y + 5 + i * 8.4, 72, 3.4, F)) + r(-47, y, 9, h, C) + r(38, y, 9, h, C);
const bourse = bloc(-250, 72, 8) + bloc(-168, 72, 8) + bloc(-86, 72, 8)
  + r(-34, -178, 68, 10, M) + r(-34, -96, 68, 10, M) + [-47, 38].map((x) => r(x, -250, 9, 250, C)).join("") + r(-42, -14, 84, 14, M);

const cube = (x, y, c, cote = 1) => {
  const l = 46, h = 26, q = 11 * cote;
  const x2 = cote > 0 ? x + l : x;
  return r(x, y, l, h, c) + p(`M${x2} ${y}L${x2 + q} ${y - 8}V${y + h - 8}L${x2} ${y + h}z`, P)
    + p(`M${x} ${y}L${x + q} ${y - 8}H${x + l + q}L${x + l} ${y}z`, B) + r(x + 7, y + 7, 13, 12, P) + r(x + 26, y + 7, 13, 19, M);
};
const HABITAT = [
  [-138, -26, C], [-84, -26, B], [-26, -26, C], [30, -26, B], [84, -26, C],
  [-116, -60, B], [-60, -60, C], [2, -60, C], [62, -60, B],
  [-92, -94, C], [-34, -94, B], [30, -94, C],
  [-70, -128, B], [-10, -128, C], [48, -128, B],
  [-46, -162, C], [12, -162, B], [-24, -196, C],
];
const habitat = HABITAT.map(([x, y, c]) => cube(x, y, c)).join("");

// La sphère : trois familles de lignes, découpées par un cercle.
const biosphere = (id) => {
  const lignes = rangee(17, (i) => {
    const t = -168 + i * 21;
    return `M-120 ${-104 + t * .866}H120M${t - 80} -243L${t + 80} 34M${t + 80} -243L${t - 80} 34`;
  });
  return `<defs><clipPath id="${id}"><path d="M-68 0A118 118 0 1 1 68 0z"/></clipPath></defs>
  <g clip-path="url(#${id})">${r(-130, -240, 260, 240, C)}${p("M20 -240H130V0H60Q110 -110 20 -240z", M, 'opacity=".35"')}
  ${r(-46, -62, 92, 8, M)}${r(-30, -96, 66, 8, M)}${r(-46, -62, 8, 62, M)}${r(28, -96, 8, 96, M)}
  <path d="${lignes}" stroke="${P}" stroke-width="2.2" fill="none"/></g>
  ${trait("M-68 0A118 118 0 1 1 68 0", P, 5)}`;
};

const tourNoire = (x, l, h) => r(x, -h, l, h, P) + rangee(Math.floor(h / 12) - 1, (i) => r(x + 4, -h + 7 + i * 12, l - 8, 6, M))
  + rangee(Math.floor(l / 11), (i) => r(x + 3 + i * 11, -h, 2.4, h, P));
const westmount = tourNoire(-130, 62, 196) + tourNoire(-44, 72, 236) + tourNoire(52, 62, 196)
  + r(-146, -34, 292, 7, P) + r(-140, -27, 280, 27, C) + rangee(15, (i) => r(-140 + i * 19.8, -27, 3, 27, P));

const stade = p("M34 -20C56 -120 0 -196 -72 -246L-98 -238C-50 -170 -34 -90 -52 -20z", C) + p("M34 -20C56 -120 0 -196 -72 -246L-80 -243C-14 -180 14 -100 -8 -20z", M)
  + rangee(7, (i) => trait(`M${-92 + i * 3} ${-236 + i * 5}L${-146 + i * 19} -66`, P, 1.8))
  + p("M-160 -22Q-156 -74 -80 -78Q-4 -74 6 -22L-6 0H-148z", B) + `<ellipse cx="-78" cy="-60" rx="62" ry="13" fill="${M}"/>`
  + rangee(9, (i) => p(`M${-150 + i * 17.6} 0L${-155 + i * 18.8} -34L${-146 + i * 17.6} -46L${-141 + i * 17.6} 0z`, C)) + r(-20, -22, 160, 22, C) + r(-20, -22, 160, 6, B);

export const montreal = cadre("Quatre silhouettes de Montréal : Habitat 67, Place Ville Marie, la Biosphère et le Stade olympique",
  poser(pvm, 142, .98) + poser(bourse, 226, .74) + poser(stade, 292, .6) + poser(biosphere("s1"), 262, .4) + poser(habitat, 78, .55));
export const eglise = cadre("La façade de la basilique Notre-Dame et ses deux tours carrées", poser(notreDame));
export const assureur = cadre("L’édifice Sun Life, en trois étages de plus en plus étroits, avec ses colonnes", poser(sunLife));
export const universite = cadre("Le pavillon principal de l’Université de Montréal et sa tour centrale", poser(udem));
export const croix = cadre("La tour de Place Ville Marie avec son phare, et sa forme de croix vue du ciel", phare + poser(pvm) + planCroix);
export const tour = cadre("La Tour de la Bourse, faite de trois blocs séparés par des bandes, à côté de deux tours absentes",
  [62, 284].map((x) => `<path d="M${x - 36} 290V72H${x + 36}V290" fill="none" stroke="${P}" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/>`).join("") + poser(bourse));
export const cubes = cadre("Les cubes empilés d’Habitat 67", poser(habitat, 170, 1.08));
export const sphere = cadre("La grande sphère en triangles d’acier de la Biosphère", poser(biosphere("s2"), 173, 1.12));
export const tours = cadre("Les tours noires de Westmount Square", poser(westmount));
export const olympique = cadre("Le Stade olympique et sa tour inclinée", poser(stade, 196, 1.08));
