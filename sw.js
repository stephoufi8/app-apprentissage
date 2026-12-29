// Garde l'app dans l'iPhone pour qu'elle s'ouvre sans internet.
// Changer VERSION à chaque mise à jour.
const PREFIXE = "connaissance-";
const VERSION = PREFIXE + "10";
const FICHIERS = [
  "./", "style.css", "app.js", "commun.js", "couleurs.js", "sujets.js", "memoire.js", "son.js", "glisser.js",
  "geographie.js", "reglages.js", "progression.js", "geo/pays.js", "geo/reponses.js", "geo/silhouettes.js", "manifest.webmanifest",
  "lecons/index.js", "lecons/photo.js", "lecons/expo67.js", "lecons/expo67-dessins.js", "lecons/montreal.js", "lecons/montreal-dessins.js", "lecons/vignettes.js",
];

// Les fichiers lourds restent d'une mise à jour à l'autre : seuls les nouveaux sont téléchargés.
// Si une image change sans changer de nom, changer aussi le numéro d'IMAGES.
const IMAGES = PREFIXE + "images-1";
const DRAPEAUX = "ad ae af ag al am ao ar at au az ba bb bd be bf bg bh bi bj bn bo br bs bt bw by bz ca cd cf cg ch ci cl cm cn co cr cu cv cy cz de dj dk dm do dz ec ee eg er es et fi fj fm fr ga gb gd ge gh gm gn gq gr gt gw gy hn hr ht hu id ie il in iq ir is it jm jo jp ke kg kh ki km kn kp kr kw kz la lb lc li lk lr ls lt lu lv ly ma mc md me mg mh mk ml mm mn mr mt mu mv mw mx my mz na ne ng ni nl no np nr nz om pa pe pg ph pk pl ps pt pw py qa ro rs ru rw sa sb sc sd se sg si sk sl sm sn so sr ss st sv sy sz td tg th tj tl tm tn to tr tt tv tw tz ua ug us uy uz va vc ve vn vu ws xk ye za zm zw";
const LOURDS = [
  ...["eglise", "sunlife", "udem", "pvm", "bourse", "bourse-soir", "habitat", "biosphere", "westmount", "stade"].map((n) => `photos/montreal/${n}.jpg`),
  ...["chantier", "usa", "hoteldeville", "nordest", "trous", "rue", "casino", "casino-quiz"].map((n) => `photos/expo67/${n}.jpg`),
  ...["afrique", "nord", "sud", "asie", "europe", "oceanie"].map((n) => `geo/carte-${n}.json`),
  ...DRAPEAUX.split(" ").map((n) => `geo/drapeaux/${n}.webp`),
  "polices/hanken-grotesk-latin-wght-normal.woff2",
  "polices/newsreader-latin-wght-normal.woff2",
  "icones/icone-180.png", "icones/icone-192.png", "icones/icone-512.png",
];

const neuf = (f) => new Request(f, { cache: "reload" });

async function installer() {
  const images = await caches.open(IMAGES);
  const deja = new Set((await images.keys()).map((r) => r.url));
  const manquants = LOURDS.filter((f) => !deja.has(new URL(f, self.location).href));
  // Par petits paquets, pour ne pas surcharger une connexion lente.
  for (let i = 0; i < manquants.length; i += 20) await images.addAll(manquants.slice(i, i + 20).map(neuf));
  await (await caches.open(VERSION)).addAll(FICHIERS.map(neuf));
  await self.skipWaiting();
}
self.addEventListener("install", (e) => e.waitUntil(installer()));

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((noms) => Promise.all(
        noms.filter((n) => n.startsWith(PREFIXE) && n !== VERSION && n !== IMAGES).map((n) => caches.delete(n)),
      ))
      .then(() => self.clients.claim()),
  );
});

async function repondre(requete) {
  for (const nom of [VERSION, IMAGES]) {
    const r = await (await caches.open(nom)).match(requete, { ignoreSearch: true });
    if (r) return r;
  }
  return fetch(requete);
}
self.addEventListener("fetch", (e) => {
  if (e.request.method === "GET") e.respondWith(repondre(e.request));
});
