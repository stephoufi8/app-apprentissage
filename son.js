import { memoire, garder } from "./memoire.js";

const lecteur = new Audio();
let pistes = [];
let ecran = -1;

// Charge toute la voix d'avance : Safari lit mal l'audio venu du cache de l'app.
export function chargerVoix(lecon) {
  for (const p of pistes) if (p.url) URL.revokeObjectURL(p.url);
  ecran = -1;
  pistes = lecon.ecrans.map((_, i) => {
    const piste = { url: null };
    fetch(`audio/${lecon.id}/${i + 1}.mp3`)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(r.status))))
      .then((b) => {
        piste.url = URL.createObjectURL(b);
        if (ecran === i) jouer();
      })
      .catch(() => {}); // Sans voix, la leçon se lit quand même.
    return piste;
  });
}

function jouer() {
  const url = pistes[ecran]?.url;
  if (memoire.muet || !url) return;
  lecteur.src = url;
  lecteur.play().catch(() => {});
}

export function direEcran(i) {
  ecran = i;
  jouer();
}

export function arreterVoix() {
  ecran = -1;
  lecteur.pause();
}

export function changerMuet() {
  garder({ muet: !memoire.muet });
  if (memoire.muet) lecteur.pause();
  else jouer();
}

let contexte;
export function sonQuiz(juste) {
  if (memoire.muet) return;
  contexte ??= new AudioContext();
  contexte.resume();
  const notes = juste ? [523, 784] : [294, 262];
  notes.forEach((f, i) => {
    const t = contexte.currentTime + i * 0.12;
    const o = contexte.createOscillator(), g = contexte.createGain();
    o.type = "sine";
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
    o.connect(g).connect(contexte.destination);
    o.start(t);
    o.stop(t + 0.35);
  });
}
