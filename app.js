import { CATEGORIES, texteLisible } from "./couleurs.js";

const liste = document.querySelector("#categories");

for (const { nom, fond, dessin } of CATEGORIES) {
  const carte = document.createElement("li");
  carte.className = "carte";
  carte.style.setProperty("--fond", fond);
  carte.style.setProperty("--dessin", dessin);
  carte.style.setProperty("--texte-fond", texteLisible(fond, dessin));
  carte.style.setProperty("--texte-dessin", texteLisible(dessin, fond));

  for (const [classe, texte] of [["nom", nom], ["etat", "Bientôt"]]) {
    const span = document.createElement("span");
    span.className = classe;
    span.textContent = texte;
    carte.append(span);
  }
  liste.append(carte);
}

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
