// Les sons du quiz, fabriqués ici puis joués comme de petits fichiers audio :
// c'est la façon la plus sûre de les entendre dans une app de l'écran d'accueil d'un iPhone.
import { memoire } from "./memoire.js";

// Une note : [fréquence, début, durée, force, fréquence d'arrivée si elle glisse].
// Timbre : les harmoniques [multiple, force], et la vitesse à laquelle le son s'éteint.
const CLOCHE = { voix: [[1, 1], [2, .35]], chute: 5 };
const BOIS = { voix: [[1, 1], [4, .3], [9.2, .08]], chute: 8 };
const FLUTE = { voix: [[1, 1], [2, .12], [3, .06]], chute: 2 };
export const SONS = {
  sonJuste: [
    { id: "clochette", nom: "Clochette", timbre: CLOCHE, notes: [[784, 0, .25, .9], [1047, .09, .28, .9], [1568, .18, .62, 1]] },
    { id: "marimba", nom: "Marimba", timbre: BOIS, notes: [[523, 0, .35, 1], [784, .11, .55, 1]] },
    { id: "etincelle", nom: "Étincelle", timbre: CLOCHE, notes: [[1319, 0, .2, .6], [1568, .05, .2, .7], [1976, .1, .2, .8], [2637, .15, .6, .9]] },
    { id: "bravo", nom: "Bravo", timbre: FLUTE, notes: [[523, 0, .13, .8], [523, .14, .1, .7], [659, .26, .55, .6], [784, .26, .55, .6], [1047, .26, .55, .7]] },
  ],
  sonFaux: [
    { id: "grave", nom: "Grave", timbre: CLOCHE, notes: [[311, 0, .24, 1], [233, .15, .42, 1]] },
    { id: "toc", nom: "Toc toc", timbre: BOIS, notes: [[220, 0, .16, 1], [196, .12, .26, 1]] },
    { id: "glissade", nom: "Glissade", timbre: FLUTE, notes: [[440, 0, .42, 1, 220]] },
    { id: "goutte", nom: "Goutte", timbre: FLUTE, notes: [[520, 0, .13, 1, 300]] },
  ],
};
const CADENCE = 44100;

function fabriquer({ timbre, notes }) {
  const n = Math.ceil((Math.max(...notes.map(([, quand, duree]) => quand + duree)) + 0.05) * CADENCE);
  const onde = new Float32Array(n);
  for (const [f, quand, duree, force, vers = f] of notes) {
    for (let i = Math.ceil(quand * CADENCE); i < (quand + duree) * CADENCE; i++) {
      const t = i / CADENCE - quand;
      const phase = 2 * Math.PI * (f * t + ((vers - f) * t * t) / (2 * duree));
      const enveloppe = force * Math.min(1, t / .006) * Math.exp((-timbre.chute * t) / duree) * Math.min(1, (duree - t) / .03);
      for (const [m, part] of timbre.voix) onde[i] += enveloppe * part * Math.sin(m * phase);
    }
  }
  // Tous les sons arrivent au même volume.
  const gain = 0.7 / onde.reduce((max, x) => Math.max(max, Math.abs(x)), 0);

  const vue = new DataView(new ArrayBuffer(44 + 2 * n));
  const mot = (ou, texte) => [...texte].forEach((l, i) => vue.setUint8(ou + i, l.charCodeAt(0)));
  // L'en-tête d'un fichier WAV, en une seule voie de 16 bits.
  mot(0, "RIFF"); vue.setUint32(4, 36 + 2 * n, true); mot(8, "WAVEfmt "); vue.setUint32(16, 16, true);
  vue.setUint16(20, 1, true); vue.setUint16(22, 1, true); vue.setUint32(24, CADENCE, true); vue.setUint32(28, 2 * CADENCE, true);
  vue.setUint16(32, 2, true); vue.setUint16(34, 16, true); mot(36, "data"); vue.setUint32(40, 2 * n, true);
  onde.forEach((x, i) => vue.setInt16(44 + 2 * i, 32767 * gain * x, true));
  const audio = new Audio(URL.createObjectURL(new Blob([vue], { type: "audio/wav" })));
  audio.preload = "auto";
  return audio;
}

const prets = {};
let enCours;
// « cle » : sonJuste ou sonFaux. Joue le son choisi dans les réglages.
export function jouerSon(cle) {
  const son = SONS[cle].find((s) => s.id === memoire[cle]) ?? SONS[cle][0];
  enCours?.pause();
  enCours = (prets[son.id] ??= fabriquer(son));
  enCours.currentTime = 0;
  enCours.play().catch(() => { /* Le son est un plus : le quiz continue sans lui. */ });
}
export const sonQuiz = (juste) => { if (!memoire.sansSon) jouerSon(juste ? "sonJuste" : "sonFaux"); };
