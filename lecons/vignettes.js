// Une image par leçon à venir, en tons de la couleur de sa catégorie.
const F = "var(--fond)", C = "var(--clair)", M = "var(--moyen)", P = "var(--profond)", B = "#FFFFFF";

const r = (x, y, l, h, c, plus = "") => `<rect x="${x}" y="${y}" width="${l}" height="${h}" fill="${c}" ${plus}/>`;
const p = (d, c, plus = "") => `<path d="${d}" fill="${c}" ${plus}/>`;
const o = (x, y, ray, c, plus = "") => `<circle cx="${x}" cy="${y}" r="${ray}" fill="${c}" ${plus}/>`;
const t = (d, c, l, plus = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round" ${plus}/>`;
const n = (nb, f) => Array.from({ length: nb }, (_, i) => f(i)).join("");
const grille = (x, y, cols, rangs, l, h, ex, ey, c) => n(cols, (i) => n(rangs, (j) => r(x + i * ex, y + j * ey, l, h, c)));
const cadre = (fond, contenu) => `<svg viewBox="0 0 200 226" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${r(0, 0, 200, 226, fond)}${contenu}</svg>`;

const cube = (x, y, a, b, c) => p(`M${x} ${y}l20 -11l20 11l-20 11z`, a) + p(`M${x} ${y}l20 11v22l-20 -11z`, b) + p(`M${x + 40} ${y}l-20 11v22l20 -11z`, c)
  + p(`M${x + 6} ${y + 9}l8 4.4v9l-8 -4.4z`, P);

export const VIGNETTES = {
  // Des coups de peinture libres par-dessus un manifeste.
  refus: cadre(C, `<g transform="rotate(-8 100 113)">${r(44, 34, 112, 158, B)}${n(9, (i) => r(58, 54 + i * 14, i % 3 === 2 ? 52 : 84, 4, M))}</g>`
    + t("M18 176C50 60 92 210 120 96S176 40 190 66", P, 20) + t("M10 70C60 30 70 130 118 150S178 146 196 190", F, 15)
    + t("M62 206C80 160 128 200 152 122", M, 9) + o(38, 40, 9, P) + o(168, 104, 6, P) + o(150, 26, 5, F) + o(28, 128, 5, M)),
  // L'église et les maisons d'Africville, au bord de l'eau.
  africville: cadre(C, o(152, 48, 24, F) + p("M0 128Q60 96 120 116T200 104V180H0z", M)
    + r(22, 116, 40, 34, F) + p("M16 118L42 96L68 118z", P) + r(36, 130, 11, 20, P)
    + r(82, 104, 46, 50, B) + p("M76 106L105 80L134 106z", P) + r(96, 62, 18, 30, B) + p("M92 64L105 36L118 64z", P) + r(98, 128, 14, 26, P) + r(88, 114, 7, 12, M) + r(115, 114, 7, 12, M)
    + r(146, 122, 36, 32, F) + p("M140 124L164 104L188 124z", P) + r(152, 132, 9, 9, B) + r(168, 132, 9, 9, B)
    + r(0, 154, 200, 72, P) + n(4, (i) => t(`M${14 + i * 46} ${176 + (i % 2) * 20}q8 -6 16 0t16 0`, M, 3))),
  // Un marteau sur une roue de machine.
  luddites: cadre(M, `<g transform="translate(92 142)">${n(10, (i) => r(-11, -82, 22, 30, C, `transform="rotate(${i * 36})"`))}${o(0, 0, 64, C)}${o(0, 0, 44, F)}${n(5, (i) => r(-5, -46, 10, 46, C, `transform="rotate(${i * 72})"`))}${o(0, 0, 15, C)}${o(0, 0, 6, P)}</g>`
    + `<g transform="rotate(38 130 74)">${r(123, 48, 14, 150, B)}${r(92, 22, 76, 40, P, 'rx="5"')}${r(92, 22, 14, 40, "#00000040", 'rx="5"')}</g>`
    + t("M58 34l-12 -14M76 26l-4 -18M42 52l-18 -6", B, 5)),
  // Le mur du Louvre, avec un cadre vide.
  joconde: cadre(M, r(0, 178, 200, 48, P) + r(0, 172, 200, 7, B) + r(-24, 50, 50, 76, P) + r(-24, 58, 42, 60, F) + r(174, 58, 50, 62, P) + r(182, 66, 42, 46, F)
    + r(52, 28, 96, 122, P) + r(60, 36, 80, 106, B) + r(66, 42, 68, 94, C)
    + p("M100 58c-15 0 -20 13 -20 26c0 12 -2 18 -5 23c-5 5 -9 14 -9 29h68c0 -15 -4 -24 -9 -29c-3 -5 -5 -11 -5 -23c0 -13 -5 -26 -20 -26z", "none", `stroke="${P}" stroke-width="2.5" stroke-dasharray="5 6"`)
    + r(84, 156, 32, 8, B) + p("M40 226L56 192H144L160 226z", M)),
  // Le même visage, puis une image : le montage crée l'émotion.
  koulechov: cadre(P, r(34, -4, 132, 234, "#161616") + n(9, (i) => r(40, 2 + i * 26, 10, 14, C, 'rx="3"') + r(150, 2 + i * 26, 10, 14, C, 'rx="3"'))
    + r(58, 6, 84, 66, C) + r(58, 80, 84, 66, F) + r(58, 154, 84, 66, C)
    + [6, 154].map((y) => p(`M78 ${y + 66}q0 -14 22 -14t22 14z`, P) + r(84, y + 12, 32, 40, B, 'rx="15"') + p(`M82 ${y + 26}q0 -18 18 -18t18 18q-10 -8 -18 -8t-18 8z`, P) + o(93, y + 31, 2.4, P) + o(107, y + 31, 2.4, P) + t(`M94 ${y + 43}h12`, P, 2.4)).join("")
    + p("M72 114h56q-3 22 -28 22t-28 -22z", P) + r(68, 109, 64, 6, B, 'rx="3"') + t("M90 101q-5 -6 0 -12M102 101q-5 -6 0 -12M114 101q-5 -6 0 -12", B, 3)),
  // Le volcan Tambora, la nuit d'orage et la villa où naît le roman.
  frankenstein: cadre(P, o(150, 54, 25, F) + p("M-6 226L62 96H92L166 226z", M) + p("M62 96H92L104 118L90 126L78 114L66 124L52 116z", C)
    + [[76, 74, 25], [50, 54, 23], [96, 46, 27], [70, 28, 25], [118, 26, 18]].map(([x, y, l]) => o(x, y, l, C)).join("")
    + p("M154 70L128 122H144L132 166L172 108H154L168 70z", B)
    + r(126, 184, 58, 42, F) + p("M118 186L155 160L192 186z", C) + r(136, 196, 10, 14, B) + r(163, 196, 10, 14, B) + r(150, 204, 9, 22, P)),
  // Un alphabet où il manque une lettre.
  disparition: cadre(C, r(24, 22, 152, 182, B, 'rx="6"')
    + ["a", "b", "c", "d", "", "f", "g", "h", "i"].map((l, i) => { const x = 54 + (i % 3) * 46, y = 78 + Math.floor(i / 3) * 52;
      return l ? `<text x="${x}" y="${y}" text-anchor="middle" font-size="46" font-weight="600" fill="${i % 2 ? M : P}">${l}</text>` : r(x - 21, y - 37, 42, 47, F, 'rx="8"') + r(x - 21, y - 37, 42, 47, "none", `rx="8" stroke="${P}" stroke-width="3" stroke-dasharray="6 6"`); }).join("")),
  // Des masses de béton et leurs fenêtres profondes.
  brutalisme: cadre(M, o(160, 40, 18, B) + r(20, 86, 52, 140, F) + r(60, 40, 66, 186, C) + r(112, 112, 76, 114, B)
    + r(8, 76, 72, 16, P) + r(50, 30, 86, 18, P) + r(102, 102, 98, 16, P)
    + grille(70, 62, 3, 8, 12, 12, 17, 19, P) + grille(28, 104, 3, 6, 8, 12, 14, 19, P) + n(4, (i) => p(`M${120 + i * 17} 132h12v24l-12 8z`, P)) + n(4, (i) => p(`M${120 + i * 17} 176h12v24l-12 8z`, P))
    + r(0, 214, 200, 12, P)),
  // Habitat 67, la sphère américaine et le train de l'Expo.
  expo: cadre(C, `<g>${o(140, 92, 50, F)}${n(5, (i) => `<ellipse cx="140" cy="92" rx="${10 + i * 10}" ry="50" fill="none" stroke="${P}" stroke-width="1.6"/>`)}${n(7, (i) => { const y = 52 + i * 13.3, l = Math.sqrt(2500 - (y - 92) ** 2); return t(`M${140 - l} ${y}H${140 + l}`, P, 1.6); })}</g>`
    + [[30, 84], [10, 106], [50, 106], [-10, 128], [30, 128], [70, 128], [-30, 150], [10, 150], [50, 150], [90, 150]].map(([x, y]) => cube(x, y, B, M, F)).join("")
    + r(0, 192, 200, 34, P) + r(0, 188, 200, 6, M) + r(64, 170, 124, 20, B, 'rx="9"') + n(6, (i) => r(72 + i * 19, 175, 13, 8, P, 'rx="2"'))),
  // Les tours du centre-ville et la montagne.
  gratteciel: cadre(P, o(44, 44, 16, C) + p("M-10 176Q60 84 130 130T220 150V226H-10z", M)
    + r(16, 112, 40, 114, F) + r(64, 48, 40, 178, C) + r(80, 26, 8, 24, C) + p("M112 92L132 66L152 92V226H112z", B) + r(158, 104, 34, 122, F)
    + grille(22, 122, 3, 8, 7, 7, 11, 13, P) + grille(70, 60, 2, 12, 12, 7, 16, 13.5, P) + n(5, (i) => r(118 + i * 6, 96, 3, 130, M)) + grille(164, 114, 2, 8, 9, 7, 13, 13, P)
    + r(0, 216, 200, 10, "#161616")),
  // Une voiture de métro qui sort du tunnel.
  metro: cadre(F, r(0, 0, 200, 226, P) + p("M10 226V104a90 90 0 0 1 180 0V226z", M) + p("M26 226V106a74 74 0 0 1 148 0V226z", "#161616")
    + p("M44 196V92q0 -30 30 -30h52q30 0 30 30V196z", F) + r(44, 146, 112, 12, B) + r(56, 78, 38, 48, C, 'rx="6"') + r(106, 78, 38, 48, C, 'rx="6"') + r(78, 66, 44, 7, B, 'rx="3"')
    + o(62, 174, 8, B) + o(138, 174, 8, B) + r(84, 166, 32, 16, P, 'rx="4"') + r(40, 196, 120, 8, C)
    + t("M74 206L52 226M126 206L148 226", C, 5) + n(5, (i) => o(100 + 82 * Math.cos(Math.PI * (1.1 + i * .2)), 104 + 82 * Math.sin(Math.PI * (1.1 + i * .2)), 4, C))),
  // Un grand édifice dont il ne reste que le contour.
  disparus: cadre(C, r(0, 108, 40, 100, M) + grille(7, 118, 2, 6, 9, 9, 16, 14, C) + r(160, 90, 40, 118, F) + grille(167, 100, 2, 7, 9, 9, 16, 14, P)
    + `<g fill="none" stroke="${P}" stroke-width="3" stroke-dasharray="7 7">${p("M54 208V92H72V62L100 30L128 62V92H146V208", "none")}<circle cx="100" cy="80" r="12"/>${n(3, (i) => `<path d="M${64 + i * 28} 158v-26a8 8 0 0 1 16 0v26z"/>`)}<path d="M90 208v-28h20v28"/></g>`
    + p("M48 210q8 -16 22 -10q8 -14 24 -4q14 -12 26 2q18 -8 32 12z", M) + r(0, 208, 200, 18, P)),
  // Un pétrolier dans un passage étroit.
  ormuz: cadre(M, p("M0 0H200V44Q160 40 146 66Q128 92 96 74Q62 56 40 78Q18 96 0 86z", C) + p("M0 226V176Q32 168 56 146Q78 122 96 138Q104 150 122 152Q160 150 200 178V226z", F)
    + p("M96 138Q92 118 104 104Q112 122 122 152z", F) + t("M8 118Q56 108 92 90T196 92", B, 3, 'stroke-dasharray="3 9"')
    + `<g transform="translate(154 124)">${p("M-38 0H40L30 18H-30z", P)}${r(-30, -13, 13, 13, B)}${n(3, (i) => r(-8 + i * 13, -7, 9, 7, B, 'rx="2"'))}</g>`
    + `<g transform="translate(30 22)">${r(0, 0, 26, 34, P, 'rx="4"')}${r(-2, 9, 30, 3, M)}${r(-2, 22, 30, 3, M)}</g>`),
  // L'île de Taïwan au centre d'une puce.
  taiwan: cadre(P, n(6, (i) => { const k = 55 + i * 18; return t(`M${k} 0V60M${k} 166V226`, M, 5) + t(`M0 ${k + 13}H46M154 ${k + 13}H200`, M, 5); })
    + r(40, 53, 120, 120, F, 'rx="12"') + r(54, 67, 92, 92, C, 'rx="6"') + p("M112 76Q124 82 119 100Q114 124 100 148Q94 152 91 142Q82 124 86 106Q92 86 112 76z", P)
    + o(60, 73, 3.5, F) + o(140, 73, 3.5, F) + o(60, 153, 3.5, F) + o(140, 153, 3.5, F)),
  // Un vinyle qui tourne devant les immeubles du Bronx.
  hiphop: cadre(C, r(6, 34, 44, 90, F) + r(56, 14, 40, 110, M) + r(102, 44, 42, 80, F) + r(150, 24, 46, 100, M)
    + grille(13, 44, 2, 5, 11, 9, 18, 15, C) + grille(62, 24, 2, 6, 10, 9, 17, 15, C) + grille(109, 54, 2, 4, 10, 9, 17, 15, C) + grille(157, 34, 2, 5, 11, 9, 18, 15, C)
    + r(0, 110, 200, 116, P) + o(88, 168, 50, "#161616") + [42, 34, 26].map((x) => o(88, 168, x, "none", `stroke="${M}" stroke-width="1.5"`)).join("") + o(88, 168, 17, F) + o(88, 168, 4, B)
    + o(168, 130, 11, B) + t("M168 130V178L126 190", B, 6) + r(116, 183, 17, 13, C, 'rx="3" transform="rotate(-14 124 190)"') + r(158, 204, 32, 7, M, 'rx="3"') + r(170, 200, 8, 15, B, 'rx="2"')),
  // Un navire pose un câble au fond de l'océan.
  cables: cadre(C, o(158, 32, 15, F) + p("M34 62H140L126 86H48z", P) + r(56, 42, 34, 20, B) + r(64, 28, 10, 14, M) + grille(61, 48, 3, 1, 6, 7, 10, 0, P) + o(134, 58, 9, B) + o(134, 58, 4, P)
    + r(0, 80, 200, 146, M) + n(5, (i) => p(`M${i * 40} 80q10 9 20 0t20 0v-3H${i * 40}z`, C)) + r(0, 128, 200, 98, F) + p("M0 190Q46 170 92 194T200 186V226H0z", P)
    + t("M136 62C176 96 172 160 132 182S40 172 -6 186", "#161616", 9) + t("M136 62C176 96 172 160 132 182S40 172 -6 186", B, 3)
    + p("M40 118q16 -13 32 0q-16 13 -32 0zM72 118l11 -8v16z", C) + o(48, 116, 2, P) + p("M92 146q11 -9 22 0q-11 9 -22 0zM114 146l8 -6v12z", C)),
};
