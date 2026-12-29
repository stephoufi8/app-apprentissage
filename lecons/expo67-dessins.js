// Dessins de la leçon sur l'Expo 67, en tons de la couleur de la catégorie.
const F = "var(--fond)", C = "var(--clair)", M = "var(--moyen)", P = "var(--profond)", B = "#FFFFFF";

const r = (x, y, l, h, c, plus = "") => `<rect x="${x}" y="${y}" width="${l}" height="${h}" fill="${c}" ${plus}/>`;
const p = (d, c, plus = "") => `<path d="${d}" fill="${c}" ${plus}/>`;
const o = (x, y, ray, c, plus = "") => `<circle cx="${x}" cy="${y}" r="${ray}" fill="${c}" ${plus}/>`;
const t = (d, c, l, plus = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round" ${plus}/>`;
const n = (nb, f) => Array.from({ length: nb }, (_, i) => f(i)).join("");
const mot = (x, y, taille, c, texte, plus = "") => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${taille}" font-weight="600" fill="${c}" ${plus}>${texte}</text>`;
const cadre = (titre, contenu, fond = F) => `<svg viewBox="0 0 346 320" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${titre}">${r(-200, -200, 746, 720, fond)}<g>${contenu}</g></svg>`;

const sphere = (x, y, ray, c = F) => o(x, y, ray, c) + n(6, (i) => `<ellipse cx="${x}" cy="${y}" rx="${ray * (i + .5) / 6}" ry="${ray}" fill="none" stroke="${P}" stroke-width="1.8"/>`)
  + n(8, (i) => { const k = -ray + (i + 1) * 2 * ray / 9, l = Math.sqrt(ray * ray - k * k); return t(`M${x - l} ${y + k}H${x + l}`, P, 1.8); }) + o(x, y, ray, "none", `stroke="${P}" stroke-width="3"`);
const cube = (x, y, a = B, b = M, c = C, e = 1) => `<g transform="translate(${x} ${y}) scale(${e})">${p("M0 0l32 -18l32 18l-32 18z", a) + p("M0 0l32 18v36l-32 -18z", b) + p("M64 0l-32 18v36l32 -18z", c) + p("M9 13l14 8v16l-14 -8z", P) + p("M55 13l-14 8v16l14 -8z", P)}</g>`;
const minirail = (x, y) => t(`M-200 ${y + 25}H546`, P, 6) + r(x, y, 190, 24, B, 'rx="11"') + n(9, (i) => r(x + 9 + i * 20, y + 6, 14, 10, P, 'rx="2"'));

// Une silhouette simple pour les visiteurs.
const passant = (x, y, c) => o(x, y - 25, 5, c) + r(x - 5, y - 19, 10, 19, c, 'rx="4"');

export const expo = cadre("La sphère américaine, le Minirail et Habitat 67 pendant l’Expo",
  o(66, 58, 20, B) + sphere(236, 126, 82) + cube(66, 128) + cube(34, 164) + cube(98, 164) + cube(2, 200) + cube(66, 200) + cube(130, 200)
  + r(-200, 252, 746, 270, P) + minirail(130, 214) + n(9, (i) => passant(30 + i * 36, 296 + (i % 2) * 8, i % 3 ? C : B)), C);

export const moscou = cadre("Les coupoles de Moscou, puis une flèche vers Montréal",
  r(-200, 262, 746, 260, P)
  + [[54, 150, 26, M], [104, 110, 32, P], [154, 150, 26, M]].map(([x, y, l, c]) => r(x - l * .55, y, l * 1.1, 262 - y, B) + p(`M${x} ${y - l * 1.9}Q${x + l * .2} ${y - l * 1.25} ${x + l * .75} ${y - l * .9}Q${x + l * 1.05} ${y - l * .35} ${x + l * .5} ${y}H${x - l * .5}Q${x - l * 1.05} ${y - l * .35} ${x - l * .75} ${y - l * .9}Q${x - l * .2} ${y - l * 1.25} ${x} ${y - l * 1.9}z`, c) + r(x - 5, y + 22, 10, 26, P, 'rx="5"')).join("")
  + r(24, 208, 160, 54, C) + n(4, (i) => p(`M${38 + i * 37} 262v-24a10 10 0 0 1 20 0v24z`, P))
  + t("M186 96Q240 50 280 104M280 104l-20 -4M280 104l3 -20", P, 6) + `<g>${r(222, 134, 100, 112, B, 'rx="10"')}${r(222, 134, 100, 30, P, 'rx="10"')}${mot(272, 156, 19, B, "1967")}${mot(272, 207, 17, P, "Montréal")}${t("M250 226l12 10l26 -22", M, 6)}</g>`, F);

const camion = (x, y) => p(`M${x} ${y - 38}h60l8 26h-68z`, B) + p(`M${x + 70} ${y - 32}h20l12 16v10h-32z`, P) + r(x + 76, y - 27, 11, 10, C) + r(x - 2, y - 12, 104, 6, P) + [14, 34, 86].map((k) => o(x + k, y - 2, 9, "#161616") + o(x + k, y - 2, 3.5, C)).join("");
export const iles = cadre("Des camions versent de la terre dans le fleuve pour former une île",
  r(-200, 176, 746, 400, M) + n(18, (i) => t(`M${-180 + i * 42} ${212 + (i % 4) * 26}q9 -7 18 0t18 0`, F, 3)) + p("M-200 142H128Q196 146 236 178Q262 196 250 214Q150 236 40 214T-200 222z", F) + p("M-200 142H128Q166 144 196 158H-200z", C)
  + p("M150 144l26 -22q20 8 34 38q-28 2 -60 -16z", P) + n(7, (i) => o(172 + (i * 17) % 44, 128 + (i * 11) % 34, 3.4, P)) + camion(52, 142) + camion(-72, 142)
  + `<g>${o(284, 82, 26, B)}</g>` + p("M214 268Q262 240 330 258Q352 272 318 288Q250 298 214 268z", "none", `stroke="${B}" stroke-width="3" stroke-dasharray="7 8"`), C);

const etoile = (x, y, l, c) => p(`M${Array.from({ length: 10 }, (_, i) => { const k = i % 2 ? l * .4 : l, a = -Math.PI / 2 + i * Math.PI / 5; return `${(x + k * Math.cos(a)).toFixed(1)} ${(y + k * Math.sin(a)).toFixed(1)}`; }).join("L")}z`, c);
export const rivaux = cadre("Le pavillon soviétique au toit courbe, face à la sphère américaine",
  r(-200, 252, 746, 270, P) + p("M8 96Q80 116 152 58L160 74Q88 136 8 116z", B) + r(18, 114, 126, 138, C) + n(7, (i) => r(24 + i * 17.6, 122, 10, 122, M)) + etoile(80, 38, 19, P)
  + sphere(256, 162, 82, C) + r(204, 244, 104, 8, P) + t("M150 238Q176 218 204 238", B, 6) + n(4, (i) => passant(162 + i * 11, 232 + (i % 2) * 2, i % 2 ? P : B)) + n(7, (i) => passant(28 + i * 48, 300, i % 2 ? C : M)));

export const balcon = cadre("Un homme parle au micro depuis le balcon de l’hôtel de ville, devant la foule",
  r(20, 60, 306, 222, C) + p("M4 62L44 6H302L342 62z", M) + n(5, (i) => p(`M${64 + i * 48} 56v-22a13 13 0 0 1 26 0v22z`, C))
  + [44, 250].map((x) => p(`M${x} 178v-62a26 26 0 0 1 52 0v62z`, M) + r(x + 24, 92, 4, 86, C)).join("") + p("M130 190v-84a43 43 0 0 1 86 0v84z", P)
  + o(173, 110, 15, B) + p("M152 192v-42q0 -22 21 -22t21 22v42z", B) + t("M190 142L222 112M156 142L124 112", B, 10) + t("M173 190V152", F, 4) + r(168, 142, 10, 14, "#161616", 'rx="5"')
  + r(108, 188, 130, 10, P) + n(9, (i) => r(114 + i * 14, 198, 6, 22, P)) + r(104, 219, 138, 9, P)
  + n(15, (i) => o(-6 + i * 26, 276 + (i % 3) * 8, 15, i % 2 ? P : "#161616")) + r(-200, 292, 746, 230, P)
  + [42, 128, 232, 306].map((x, i) => t(`M${x} 288V240`, B, 3) + r(x, 238, 36, 23, i % 2 ? M : F) + (i % 2 ? r(x + 12, 238, 12, 23, B) : r(x + 15, 238, 6, 23, B) + r(x, 246.5, 36, 6, B))).join(""));

export const idee = cadre("Une maison avec jardin, plus une tour, égalent des maisons empilées",
  `<g>${p("M22 116L62 82L102 116z", P)}${r(32, 116, 60, 46, B)}${r(54, 134, 16, 28, P)}${o(110, 144, 15, M)}${r(107, 150, 6, 14, P)}</g>` + t("M152 126h30M167 111v30", P, 7)
  + `<g>${r(222, 40, 72, 124, M)}${n(4, (i) => n(6, (j) => r(230 + i * 15.6, 50 + j * 18, 9, 10, C)))}</g>` + r(-200, 162, 746, 6, P)
  + t("M156 190v26M173 190v26", P, 7, 'transform="rotate(90 164.5 203)"') + [[86, 254], [150, 254], [214, 254], [118, 236], [182, 236]].map(([x, y]) => cube(x, y + 20, B, M, C, .72)).join(""));

export const usine = cadre("Une grue soulève un module de béton au-dessus d’Habitat 67",
  r(-200, 270, 746, 250, P) + cube(20, 214, C, M, F) + cube(84, 214, C, M, F) + cube(148, 214, C, M, F) + cube(52, 178, C, M, F) + cube(116, 178, C, M, F)
  + r(270, 44, 14, 228, P) + n(11, (i) => t(`M271 ${54 + i * 20}l12 14`, F, 2)) + r(96, 38, 236, 11, P) + p("M264 40L277 12L290 40z", P) + t("M277 14L110 40M277 14L326 40", P, 2.5) + r(306, 48, 28, 26, "#161616")
  + t("M150 48V98M150 98L122 126M150 98L178 126", "#161616", 3) + cube(118, 128, B, M, C) + r(248, 262, 58, 12, "#161616"), C);

export const prix = cadre("Une clé et un cube d’Habitat 67 posés sur des pièces de monnaie",
  r(-200, 268, 746, 250, P) + n(6, (i) => `<ellipse cx="96" cy="${262 - i * 13}" rx="52" ry="15" fill="${i % 2 ? M : B}"/>`) + n(11, (i) => `<ellipse cx="236" cy="${262 - i * 13}" rx="52" ry="15" fill="${i % 2 ? M : B}"/>`)
  + cube(64, 146, C, M, B) + cube(204, 82, C, M, B) + mot(96, 306, 21, C, "1967") + mot(236, 306, 21, C, "2017") + t("M118 104Q146 62 184 58M184 58l-19 -4M184 58l-11 15", P, 6));

export const restes = cadre("L’ancien pavillon de la France, devenu le casino, au bord de l’eau",
  o(292, 56, 22, B) + p("M58 214L82 92H264L288 214z", C) + n(15, (i) => p(`M${70 + i * 14.4} 214L${88 + i * 12} 84l5 0L${77 + i * 14.4} 214z`, i % 3 ? B : M)) + r(76, 70, 194, 18, P, 'rx="8"') + r(120, 48, 106, 22, C) + r(66, 128, 214, 7, P) + r(60, 170, 226, 7, P)
  + r(-200, 212, 746, 300, P) + r(150, 184, 46, 30, "#161616") + n(9, (i) => t(`M${14 + i * 38} ${240 + (i % 3) * 20}q9 -7 18 0t18 0`, M, 3)) + sphere(28, 180, 30, B));

const bobine = (x, y) => o(x, y, 21, B) + o(x, y, 7, P) + n(3, (i) => o(x + 13 * Math.cos(i * 2.094 - 1.57), y + 13 * Math.sin(i * 2.094 - 1.57), 3.6, M));
export const pari = cadre("Un gros ordinateur des années 60 imprime « non », à côté d’un calendrier coché",
  r(-200, 262, 746, 260, P) + r(22, 58, 150, 206, M, 'rx="10"') + r(34, 72, 126, 62, P, 'rx="8"') + bobine(66, 103) + bobine(128, 103)
  + n(4, (i) => n(6, (j) => o(46 + j * 20, 152 + i * 14, 3.8, (i * 5 + j * 3) % 4 ? C : B))) + r(48, 212, 98, 9, P, 'rx="4"') + p("M56 216H138V292l-10 -7l-10 7l-10 -7l-11 7l-10 -7l-10 7l-11 -7l-10 7z", B) + mot(97, 260, 25, P, "NON")
  + `<g>${r(210, 116, 112, 124, B, 'rx="10"')}${r(210, 116, 112, 32, P, 'rx="10"')}${mot(266, 139, 18, B, "Avril")}${mot(266, 196, 44, P, "28")}${t("M244 217l15 13l32 -27", M, 7)}</g>` + r(222, 240, 88, 22, C));
