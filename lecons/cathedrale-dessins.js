// Dessins de la leçon, en formes simples. Tous font 346 sur 320.
const FOND = "#C6ADF6", PIERRE = "#F5F5F2", ENCRE = "#161616", FLECHE = "#E2582E";
const BLEU = "#045EF2", LIME = "#D4FB74", ROSE = "#ECA3A3";

const cadre = (titre, contenu) => `
<svg viewBox="0 0 346 320" role="img" aria-label="${titre}">
  <defs><marker id="pointe" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto"><path d="M0 0L10 5L0 10z" fill="${FLECHE}"/></marker></defs>
  <rect width="346" height="320" fill="${FOND}"/>
  ${contenu}
</svg>`;

const sol = `<rect y="290" width="346" height="30" fill="${ENCRE}"/>`;
const pierre = (chemins) => `<g fill="${PIERRE}" stroke="${ENCRE}" stroke-width="2.4" stroke-linejoin="round">${chemins}</g>`;
const fleches = (...chemins) => `<g fill="none" stroke="${FLECHE}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${chemins.map((c) => `<path class="trace" pathLength="1" d="${c}" marker-end="url(#pointe)"/>`).join("")}</g>`;
const mot = (x, y, t, ancre = "middle") => `<text x="${x}" y="${y}" text-anchor="${ancre}" fill="${ENCRE}" font-size="17" font-weight="600">${t}</text>`;

// 48 m = 240 unités : l'église et l'immeuble sont à la même échelle.
export const hauteur = cadre("Une église dont la voûte est aussi haute qu’un immeuble de 16 étages", `
  <path d="M30 82L92 18L154 82z" fill="${BLEU}" stroke="${ENCRE}" stroke-width="2.4" stroke-linejoin="round"/>
  ${pierre(`<path d="M36 290V82H148V290H134V120Q128 72 92 50Q56 72 50 120V290z"/><rect x="226" y="50" width="88" height="240"/>`)}
  <g fill="${BLEU}">${Array.from({ length: 16 }, (_, i) => [236, 262, 288].map((x) => `<rect x="${x}" y="${54 + i * 15}" width="16" height="8"/>`).join("")).join("")}</g>
  <path d="M187 54V150M187 184V286M178 50H196M178 290H196" stroke="${ENCRE}" stroke-width="2.4"/>
  ${mot(187, 173, "48 m")}${sol}`);

export const poussee = cadre("Une voûte ronde qui pousse les murs vers l’extérieur", `
  ${pierre(`<path d="M92 290V160A81 81 0 0 1 254 160V290H226V160A53 53 0 0 0 120 160V290z"/>`)}
  ${fleches("M173 18V56", "M84 158H36", "M262 158H310")}${sol}`);

export const roman = cadre("Une église romane aux murs épais et aux petites fenêtres", `
  <path d="M52 118L173 42L294 118z" fill="${BLEU}" stroke="${ENCRE}" stroke-width="2.4" stroke-linejoin="round"/>
  ${pierre(`<rect x="64" y="118" width="218" height="172"/>`)}
  <g fill="${ENCRE}"><path d="M104 190V166a9 9 0 0 1 18 0V190zM164 190V166a9 9 0 0 1 18 0V190zM224 190V166a9 9 0 0 1 18 0V190zM151 290V250a22 22 0 0 1 44 0V290z"/></g>${sol}`);

export const arcs = cadre("L’arc rond pousse beaucoup sur les côtés, l’arc brisé pousse surtout vers le bas", `
  ${pierre(`<path d="M42 240V160A50 50 0 0 1 142 160V240H124V160A32 32 0 0 0 60 160V240z"/><path d="M212 240V160Q216 106 258 72Q300 106 304 160V240H286V160Q282 122 258 100Q234 122 230 160V240z"/>`)}
  ${fleches("M44 150H14", "M140 150H170", "M221 158V222", "M295 158V222")}
  ${mot(92, 278, "Arc rond")}${mot(258, 278, "Arc brisé")}`);

export const ogives = cadre("Deux arcs croisés mènent le poids vers quatre piliers", `
  <rect x="73" y="50" width="200" height="200" fill="${ROSE}" stroke="${ENCRE}" stroke-width="2.4"/>
  ${pierre(`<path d="M80 71L94 57L266 229L252 243zM252 57L266 71L94 243L80 229z"/>`)}
  ${pierre(`<rect x="56" y="33" width="40" height="40"/><rect x="250" y="33" width="40" height="40"/><rect x="56" y="227" width="40" height="40"/><rect x="250" y="227" width="40" height="40"/>`)}
  ${fleches("M160 137L104 81", "M186 137L242 81", "M160 163L104 219", "M186 163L242 219")}
  <circle cx="173" cy="150" r="17" fill="${LIME}" stroke="${ENCRE}" stroke-width="2.4"/>
  ${mot(173, 300, "La voûte vue d’en dessous")}`);

export const arcBoutant = cadre("L’arc-boutant conduit la poussée de la voûte jusqu’au sol", `
  <path d="M112 116L173 28L234 116z" fill="${BLEU}" stroke="${ENCRE}" stroke-width="2.4" stroke-linejoin="round"/>
  ${pierre(`<path d="M120 290V116H226V290H210V140Q205 96 173 78Q141 96 136 140V290z"/>
    <path d="M34 290V140L47 108L60 140V290zM286 290V140L299 108L312 140V290z"/>
    <path d="M60 154Q88 128 120 124V142Q94 148 60 186zM286 154Q258 128 226 124V142Q252 148 286 186z"/>
    <path d="M60 216L120 198V214L60 232zM286 216L226 198V214L286 232z"/>`)}
  ${fleches("M162 96Q144 110 128 132Q82 140 47 172V264", "M184 96Q202 110 218 132Q264 140 299 172V264")}
  ${mot(14, 34, "Arc-boutant", "start")}<path d="M62 44Q78 80 86 128" stroke="${ENCRE}" stroke-width="2" fill="none"/>${sol}`);

const COULEURS = [BLEU, ROSE, LIME, FLECHE, PIERRE];
const lancette = (x, n) => `<clipPath id="l${n}"><path d="M${x} 270V120Q${x + 4} 70 ${x + 40} 44Q${x + 76} 70 ${x + 80} 120V270z"/></clipPath>
  <g clip-path="url(#l${n})">${Array.from({ length: 24 }, (_, i) => `<rect x="${x + (i % 3) * 27}" y="${40 + Math.floor(i / 3) * 29}" width="27" height="29" fill="${COULEURS[(i * 2 + Math.floor(i / 3) + n) % 5]}" stroke="${ENCRE}" stroke-width="3"/>`).join("")}</g>
  <path d="M${x} 270V120Q${x + 4} 70 ${x + 40} 44Q${x + 76} 70 ${x + 80} 120V270z" fill="none" stroke="${ENCRE}" stroke-width="5"/>`;
export const vitraux = cadre("Trois hautes fenêtres remplies de vitraux", `
  <rect x="18" y="18" width="310" height="272" fill="${PIERRE}" stroke="${ENCRE}" stroke-width="2.4"/>
  ${lancette(33, 0)}${lancette(133, 1)}${lancette(233, 2)}${sol}`);

export const rosace = cadre("Une rosace de vitraux colorés", `
  <circle cx="173" cy="160" r="136" fill="${PIERRE}" stroke="${ENCRE}" stroke-width="5"/>
  <g stroke="${ENCRE}" stroke-width="3.4">
  ${Array.from({ length: 12 }, (_, i) => `<g transform="rotate(${i * 30} 173 160)"><path d="M173 114L158 62A15 15 0 0 1 188 62z" fill="${[BLEU, LIME, FLECHE][i % 3]}"/></g><g transform="rotate(${i * 30 + 15} 173 160)"><circle cx="173" cy="43" r="11" fill="${ROSE}"/></g>`).join("")}
  <circle cx="173" cy="160" r="34" fill="${FLECHE}"/><circle cx="173" cy="160" r="15" fill="${LIME}"/></g>`);

export const beauvais = cadre("Une voûte brisée, dont la cause reste inconnue", `
  ${pierre(`<path d="M84 290V84H110Q124 66 142 56L150 76Q108 96 104 146V290z"/><path d="M262 290V84H236Q226 70 212 62L200 80Q238 98 242 146V290z"/>
    <path d="M150 262l26 -10l12 20l-24 18z"/><path d="M190 276l22 -14l14 18l-10 10h-24z"/><path d="M122 274l18 -6l8 22h-24z"/>`)}
  <text x="173" y="206" text-anchor="middle" font-size="110" font-weight="600" fill="${FLECHE}">?</text>${sol}`);

export const pinacle = cadre("Le pinacle, une pointe de pierre posée sur le pilier extérieur", `
  ${pierre(`<path d="M196 290V150H262V290z"/><path d="M204 150V104H254V150z"/><path d="M200 104L229 26L258 104z" fill="${LIME}"/>
    <path d="M196 170Q110 92 0 84V118Q104 126 196 222z"/>`)}
  ${fleches("M12 101Q124 110 190 178Q229 200 229 268", "M296 40V96")}
  ${mot(296, 26, "Pinacle")}${sol}`);

// 4 unités par mètre.
const nef = (x, h, nom) => pierre(`<path d="M${x} 290V${290 - h * 4 + 36}Q${x + 4} ${290 - h * 4 + 12} ${x + 44} ${290 - h * 4}Q${x + 84} ${290 - h * 4 + 12} ${x + 88} ${290 - h * 4 + 36}V290z"/>`)
  + `<text x="${x + 44}" y="190" text-anchor="middle" font-size="30" font-weight="600" fill="${ENCRE}">${h} m</text><text x="${x + 44}" y="272" text-anchor="middle" font-size="17" font-weight="600" fill="${ENCRE}">${nom}</text>`;
export const course = cadre("La voûte d’Amiens atteint 42 mètres, celle de Beauvais 48 mètres", `
  ${nef(62, 42, "Amiens")}${nef(196, 48, "Beauvais")}
  ${fleches("M106 108V78", "M240 84V54")}${sol}`);

export const fleche = cadre("La tour de Beauvais, haute de 153 mètres, dépasse de loin l’église", `
  ${pierre(`<path d="M150 214V120H196V214z"/><path d="M144 120L173 26L202 120z" fill="${BLEU}"/>
    <path d="M102 290V228L173 200L244 228V290z"/>`)}
  <path d="M272 26V138M272 172V288M263 26H281M263 288H281" stroke="${ENCRE}" stroke-width="2.4"/>
  ${mot(272, 161, "153 m")}${sol}`);
