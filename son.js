import { memoire, garder } from "./memoire.js";

export const changerMuet = () => garder({ muet: !memoire.muet });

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
