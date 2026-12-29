// Les sons du quiz, fabriqués ici puis joués comme de petits fichiers audio :
// c'est la façon la plus sûre de les entendre dans une app de l'écran d'accueil d'un iPhone.
import { memoire } from "./memoire.js";

// [fréquence, début, durée, volume] : trois notes vives qui montent, ou deux notes sourdes qui descendent.
const JUSTE = [[784, 0, .25, .42], [1047, .09, .28, .42], [1568, .18, .62, .46]];
const FAUX = [[311, 0, .24, .4], [233, .15, .42, .4]];
const CADENCE = 44100;

function fabriquer(notes) {
  const fin = Math.max(...notes.map(([, quand, duree]) => quand + duree)) + 0.05;
  const n = Math.ceil(fin * CADENCE);
  const vue = new DataView(new ArrayBuffer(44 + 2 * n));
  const mot = (ou, texte) => [...texte].forEach((l, i) => vue.setUint8(ou + i, l.charCodeAt(0)));
  // L'en-tête d'un fichier WAV, en une seule voie de 16 bits.
  mot(0, "RIFF"); vue.setUint32(4, 36 + 2 * n, true); mot(8, "WAVEfmt "); vue.setUint32(16, 16, true);
  vue.setUint16(20, 1, true); vue.setUint16(22, 1, true); vue.setUint32(24, CADENCE, true); vue.setUint32(28, 2 * CADENCE, true);
  vue.setUint16(32, 2, true); vue.setUint16(34, 16, true); mot(36, "data"); vue.setUint32(40, 2 * n, true);
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (const [f, quand, duree, volume] of notes) {
      const t = i / CADENCE - quand;
      if (t < 0 || t > duree) continue;
      // Une attaque nette, puis une clochette qui s'éteint. L'octave du dessus donne le timbre.
      const force = volume * Math.min(1, t / .008) * Math.exp(-5 * t / duree) * Math.min(1, (duree - t) / .03);
      s += force * (Math.sin(2 * Math.PI * f * t) + .35 * Math.sin(4 * Math.PI * f * t));
    }
    vue.setInt16(44 + 2 * i, 32767 * Math.max(-1, Math.min(1, s)), true);
  }
  const audio = new Audio(URL.createObjectURL(new Blob([vue], { type: "audio/wav" })));
  audio.preload = "auto";
  return audio;
}

const sons = {};
export function sonQuiz(juste) {
  if (memoire.sansSon) return;
  const son = (sons[juste] ??= fabriquer(juste ? JUSTE : FAUX));
  son.currentTime = 0;
  son.play().catch(() => { /* Le son est un plus : le quiz continue sans lui. */ });
}
